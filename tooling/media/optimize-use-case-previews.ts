import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

/**
 * Writes WebP siblings for the reviewed /use-cases preview images.
 * The runtime requests `.webp` first and falls back to the original PNG/JPG.
 */
const CONTENT = 'src/components/site/official/use-cases/content.json'

type Node = Record<string, unknown>

function collect(node: unknown, out: Set<string>) {
  if (Array.isArray(node)) {
    for (const item of node) collect(item, out)
    return
  }
  if (!node || typeof node !== 'object') return
  for (const [key, value] of Object.entries(node as Node)) {
    if (
      typeof value === 'string' &&
      ['src', 'full_src', 'preview_url', 'full_preview_url'].includes(key) &&
      /^\/assets\/.+\.(png|jpe?g)$/i.test(value)
    ) {
      out.add(value)
    } else {
      collect(value, out)
    }
  }
}

const content = JSON.parse(await readFile(CONTENT, 'utf8')) as unknown
const sources = new Set<string>()
collect(content, sources)

let before = 0
let after = 0
for (const publicPath of [...sources].sort()) {
  const source = path.join('public', publicPath)
  const target = source.replace(/\.(png|jpe?g)$/i, '.webp')
  const info = await sharp(source).webp({ quality: 82, effort: 5 }).toFile(target)
  const original = (await readFile(source)).byteLength
  before += original
  after += info.size
  console.log(
    `${(original / 1000).toFixed(0)}k -> ${(info.size / 1000).toFixed(0)}k  ${publicPath}`,
  )
}

console.log(
  `\n${sources.size} images: ${(before / 1e6).toFixed(1)}MB -> ${(after / 1e6).toFixed(1)}MB`,
)
