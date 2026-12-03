export type VideoCover = {
  mp4: string
  poster: string
  width: number
  height: number
}

/**
 * CMS GIF covers that were transcoded to short muted MP4 loops.
 * Regenerate with tooling/media/optimize-video-covers.sh when a new GIF is uploaded.
 */
export const VIDEO_COVER_BY_URL: Record<string, VideoCover> = {
  '/api/media/file/noumi-telegram-integration-telegram-demo.gif': {
    mp4: '/assets/blog/noumi-telegram-integration-demo.a6af7fdb02.mp4',
    poster: '/assets/blog/noumi-telegram-integration-demo-poster.a6af7fdb02.webp',
    width: 960,
    height: 540,
  },
}

export function getVideoCover(url?: string | null): VideoCover | null {
  if (!url) return null
  const key = url.startsWith('http') ? new URL(url).pathname : url.split('?')[0]
  return VIDEO_COVER_BY_URL[key] ?? null
}
