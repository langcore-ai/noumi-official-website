import updates from './guide-updates.json'

type GuideUpdate = { slot: string; title: string; body: string; anchor?: string }

const byPath: Readonly<Partial<Record<string, GuideUpdate>>> = updates

export function guideUpdate(path: string) {
  return byPath[path]
}

// Apply inline additions to the published case copy without replacing its CMS body.
const consultingProposalCitations = [
  {
    after:
      'Duplicate entry, inconsistent files and slow approvals are possible causes to test during discovery.',
    path: '/resources/consulting-engagement-scoping-questionnaire',
    copy: 'Use a [consulting scoping questionnaire](/resources/consulting-engagement-scoping-questionnaire) to capture those questions before agreeing on the scope.',
  },
  {
    after: 'Willow has yet to verify the 12 hours reported in interviews.',
    path: '/blog/how-to-write-a-business-proposal-for-b2b-software',
    copy: 'See how to [write a business proposal](https://noumi.ai/blog/how-to-write-a-business-proposal-for-b2b-software) that explains the budget decision and records what still needs to be verified.',
  },
  {
    after: 'accept a prioritized roadmap that names an owner for each action.',
    path: '/resources/consulting-work-plan-template',
    copy: 'Once the scope is agreed, use a [consulting work plan](/resources/consulting-work-plan-template) to assign owners and schedule each deliverable.',
  },
]

export function updateCaseGuide(path: string, markdown: string) {
  if (path === '/use-cases-library/consulting-proposal-example') {
    return consultingProposalCitations.reduce(
      (body, citation) =>
        body.includes(citation.path)
          ? body
          : body.replace(citation.after, citation.after + ' ' + citation.copy),
      markdown,
    )
  }

  const update = guideUpdate(path)
  if (!update || !update.slot.startsWith('case:')) return markdown

  const target = update.slot.slice('case:'.length)
  if (target === 'files') return `## ${update.title}\n\n${update.body}\n\n${markdown}`

  const normalization = (value: string) =>
    value
      .toLowerCase()
      .replace(/[’‘']/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  const headings = [...markdown.matchAll(/^(#{2,4})[ \t]+([^\n]+)$/gm)]
  const heading = headings.find((entry) => normalization(entry[2]) === normalization(target))
  if (!heading) return `${markdown}\n\n## ${update.title}\n\n${update.body}`

  const start = heading.index + heading[0].length
  const end =
    headings.find((next) => next.index >= start && next[1].length <= heading[1].length)?.index ??
    markdown.length
  const replace =
    path === '/use-cases-library/rfp-compliance-matrix' ||
    path === '/use-cases-library/solution-proposal'
  const section = replace
    ? `\n\n${update.body}\n\n`
    : `\n\n${heading[1]}# ${update.title}\n\n${update.body}\n\n`
  return markdown.slice(0, replace ? start : end).trimEnd() + section + markdown.slice(end)
}
