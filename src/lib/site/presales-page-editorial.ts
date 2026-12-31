import copy from './presales-page-editorial.json'
import { renderMarkdownToHtml } from './markdown'

type Slot = 'hero' | 'purpose' | 'example' | 'replaceExample' | 'beforeContents' | 'inside' | 'steps' | 'compare' | 'feature' | 'case'

export type PresalesEditorial = {
  slot: Slot
  heading: string
  body: string
  figures?: { image: string; caption: string }[]
  diagrams?: { title: string; code: string; image: string }[]
}

const entries = copy as Record<string, PresalesEditorial>
export function presalesEditorial(slug: string): PresalesEditorial | undefined {
  return Object.hasOwn(entries, slug) ? entries[slug] : undefined
}

const escape = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

export function presalesEditorialHtml(entry: PresalesEditorial, level: 2 | 3 = 3) {
  const body = renderMarkdownToHtml(entry.body).replaceAll('<table>',
    '<div class="presales-editorial-table" role="region" aria-label="Worked example table" tabindex="0"><table>',
  ).replaceAll('</table>', '</table></div>')
  const figures = entry.figures?.map(({ image, caption }) =>
    `<figure><img src="${escape(image)}" alt="${escape(caption)}" loading="lazy"><figcaption>${escape(caption)}</figcaption></figure>`,
  ).join('')
  return `<div class="presales-editorial"><h${level}>${escape(entry.heading)}</h${level}>${body}${figures ? `<div class="presales-editorial-figures">${figures}</div>` : ''}</div>`
}
