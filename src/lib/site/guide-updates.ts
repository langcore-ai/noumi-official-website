import updates from './guide-updates.json'

type GuideUpdate = { slot: string; title: string; body: string }

const byPath: Readonly<Partial<Record<string, GuideUpdate>>> = updates

export function guideUpdate(path: string) {
  return byPath[path]
}

export function updateCaseGuide(path: string, markdown: string) {
  const update = guideUpdate(path)
  if (!update || !update.slot.startsWith('case:')) return markdown

  const target = update.slot.slice('case:'.length)
  if (target === 'files') return `## ${update.title}\n\n${update.body}\n\n${markdown}`

  const normalization = (value: string) =>
    value.toLowerCase().replace(/[’‘']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  const headings = [...markdown.matchAll(/^(#{2,4})[ \t]+([^\n]+)$/gm)]
  const heading = headings.find((entry) => normalization(entry[2]) === normalization(target))
  if (!heading) return `${markdown}\n\n## ${update.title}\n\n${update.body}`

  const start = heading.index + heading[0].length
  const end = headings.find((next) => next.index >= start && next[1].length <= heading[1].length)
    ?.index ?? markdown.length
  const replace = path === '/use-cases-library/rfp-compliance-matrix' ||
    path === '/use-cases-library/solution-proposal'
  const section = replace
    ? `\n\n${update.body}\n\n`
    : `\n\n${heading[1]}# ${update.title}\n\n${update.body}\n\n`
  return markdown.slice(0, replace ? start : end).trimEnd() + section + markdown.slice(end)
}
