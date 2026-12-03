import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

/**
 * Regenerates content-addressed AVIF/WebP variants for large public images.
 * Run with `bun tooling/media/generate-responsive.ts`; ffmpeg is not required.
 */
type Group = { dir: string; widths: number[]; files: string[] }

const GROUPS: Group[] = [
  {
    dir: 'public/assets/about/life',
    widths: [240, 480, 720, 1200],
    files: [
      'team.webp',
      'textures.webp',
      'office.webp',
      'birthday.webp',
      'selfie.webp',
      'office-group-selfie.webp',
      'dinner.webp',
      'work.webp',
      'dog.webp',
      'grey-cat.webp',
      'orange-cat.webp',
    ],
  },
  {
    dir: 'public/assets/about/features',
    widths: [480, 800, 1200],
    files: ['accuracy.webp', 'knowledge-base.webp', 'deliverables.webp', 'skills.webp'],
  },
  {
    dir: 'public/assets/about/crew',
    widths: [120, 240, 360],
    files: [
      'abel-zhai.webp',
      'arnold-hu.webp',
      'billy-chi.webp',
      'chunk-liao.webp',
      'grit-zhao.webp',
      'huiling-pan.webp',
      'kun-jiang.webp',
      'ruini-zhang.webp',
      'tao-yang.webp',
    ],
  },
  {
    dir: 'public/assets/usecases-gallery/assets/cases',
    widths: [480, 800, 1200],
    files: ['BApackage-BRD.jpg', 'BApackage-Requirements-Clarification.jpg', 'BApackage-FRD.jpg'],
  },
  {
    dir: 'public/assets/usecases-gallery/assets/files',
    widths: [240, 480, 800],
    files: ['current-process.jpg'],
  },
  {
    dir: 'public/assets/se-use-cases/assets/previews/case01-case06-versions',
    widths: [480, 960, 1440],
    files: ['initial-questions.png'],
  },
  {
    dir: 'public/assets/intro-video',
    widths: [480, 960, 1440, 1920],
    files: ['noumi-se-film-poster-requirements.webp'],
  },
]

const OUT_DIR = 'public/assets/responsive'
const MANIFEST = 'src/lib/site/responsive-images.json'

type Entry = {
  width: number
  height: number
  avif: string
  webp: string
  fallback: string
}

async function main() {
  const manifest: Record<string, Entry> = {}
  await mkdir(OUT_DIR, { recursive: true })

  for (const group of GROUPS) {
    for (const file of group.files) {
      const source = path.join(group.dir, file)
      const publicPath = '/' + source.replace(/^public\//, '')
      const image = sharp(source)
      const meta = await image.metadata()
      const originalWidth = meta.width ?? 0
      const originalHeight = meta.height ?? 0
      if (!originalWidth || !originalHeight) throw new Error(`No dimensions: ${source}`)

      const widths = [...new Set(group.widths.filter((w) => w <= originalWidth))].sort(
        (a, b) => a - b,
      )
      if (!widths.length) widths.push(originalWidth)

      const variants: { width: number; avif: string; webp: string }[] = []
      for (const width of widths) {
        const hash = createHash('sha1')
          .update(`${publicPath}:${width}:${width === originalWidth ? 'source' : 'resize'}`)
          .digest('hex')
          .slice(0, 10)
        const base = `${hash}-${width}`
        const avifPath = path.join(OUT_DIR, `${base}.avif`)
        const webpPath = path.join(OUT_DIR, `${base}.webp`)

        if (width === originalWidth && meta.format === 'webp') {
          // Keep the already-optimized original instead of re-encoding.
          await writeFile(webpPath, await readFile(source))
        } else {
          await sharp(source)
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: 78, effort: 5 })
            .toFile(webpPath)
        }
        await sharp(source)
          .resize({ width, withoutEnlargement: true })
          .avif({ quality: 50, effort: 4 })
          .toFile(avifPath)

        variants.push({
          width,
          avif: `/assets/responsive/${base}.avif`,
          webp: `/assets/responsive/${base}.webp`,
        })
      }

      const largest = variants[variants.length - 1]
      manifest[publicPath] = {
        width: originalWidth,
        height: originalHeight,
        avif: variants.map((v) => `${v.avif} ${v.width}w`).join(', '),
        webp: variants.map((v) => `${v.webp} ${v.width}w`).join(', '),
        fallback: largest.webp,
      }
      console.log(publicPath, variants.map((v) => v.width).join(','))
    }
  }

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
  console.log(`Wrote ${Object.keys(manifest).length} entries to ${MANIFEST}`)
}

await main()
