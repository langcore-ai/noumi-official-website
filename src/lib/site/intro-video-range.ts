import { INTRO_VIDEO_DESKTOP_PATH, INTRO_VIDEO_MOBILE_PATH } from './intro-video'

export const INTRO_VIDEO_PATHS = new Set([INTRO_VIDEO_DESKTOP_PATH, INTRO_VIDEO_MOBILE_PATH])

/** Cloudflare static assets currently return the full file for byte-range requests. */
export async function serveIntroVideo(request: Request, asset: Response): Promise<Response> {
  if (asset.status !== 200) return asset

  const headers = new Headers(asset.headers)
  headers.set('Accept-Ranges', 'bytes')
  if (/[.-][0-9a-f]{8,}\./i.test(new URL(request.url).pathname)) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  }

  const totalHeader = Number(headers.get('Content-Length') ?? '')
  const total = Number.isFinite(totalHeader) && totalHeader > 0 ? totalHeader : null

  if (request.method === 'HEAD') {
    if (total) headers.set('Content-Length', String(total))
    return new Response(null, { status: 200, headers })
  }

  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') ?? '')
  const ifRange = request.headers.get('If-Range')
  const matchesValidator =
    !ifRange ||
    (!ifRange.startsWith('W/') && ifRange === headers.get('ETag')) ||
    ifRange === headers.get('Last-Modified')
  if (request.method !== 'GET' || !range || (!range[1] && !range[2]) || !matchesValidator) {
    return new Response(asset.body, { status: 200, headers })
  }

  if (!total) {
    // Last resort: assets normally expose Content-Length; buffering keeps ranges correct.
    return bufferedRange(asset, headers, range)
  }

  const start = range[1] ? Number(range[1]) : Math.max(0, total - Number(range[2]))
  const end = range[1] && range[2] ? Math.min(Number(range[2]), total - 1) : total - 1

  if (start >= total || end < start) {
    headers.set('Content-Range', `bytes */${total}`)
    headers.set('Content-Length', '0')
    return new Response(null, { status: 416, headers })
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${total}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(sliceStream(asset.body, start, end), { status: 206, headers })
}

function sliceStream(
  body: ReadableStream<Uint8Array> | null,
  start: number,
  end: number,
): ReadableStream<Uint8Array> {
  if (!body) return new ReadableStream({ start: (controller) => controller.close() })
  const reader = body.getReader()
  let offset = 0

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (offset <= end) {
          const { done, value } = await reader.read()
          if (done) {
            controller.close()
            return
          }
          const chunkStart = offset
          const chunkEnd = offset + value.byteLength - 1
          offset += value.byteLength

          if (chunkEnd < start) continue

          const from = Math.max(0, start - chunkStart)
          const to = Math.min(value.byteLength, end - chunkStart + 1)
          if (to > from) controller.enqueue(value.subarray(from, to))

          if (chunkEnd >= end) {
            await reader.cancel()
            controller.close()
            return
          }
          return
        }
        controller.close()
      } catch (error) {
        controller.error(error)
      }
    },
    cancel(reason) {
      return reader.cancel(reason)
    },
  })
}

async function bufferedRange(
  asset: Response,
  headers: Headers,
  range: RegExpExecArray,
): Promise<Response> {
  const video = new Uint8Array(await asset.arrayBuffer())
  const total = video.byteLength
  const start = range[1] ? Number(range[1]) : Math.max(0, total - Number(range[2]))
  const end = range[1] && range[2] ? Math.min(Number(range[2]), total - 1) : total - 1

  if (start >= total || end < start) {
    headers.set('Content-Range', `bytes */${total}`)
    headers.set('Content-Length', '0')
    return new Response(null, { status: 416, headers })
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${total}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(video.subarray(start, end + 1), { status: 206, headers })
}
