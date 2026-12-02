import chatgpt from '@/app/(frontend)/compare/chatgpt.json'
import seeds from './compare-seed.json'

export type ComparePageContent = {
  slug: string
  competitor: string
  lead: string
  sectionTitle: string
  sectionDescription: string
  rows: Array<{ dimension: string; noumi: string; competitor: string }>
  faqs: Array<{ question: string; answer: string }>
  title?: string | null
  description?: string | null
  logo?: string | null
  updatedAt?: string | null
}

export const comparePageSeeds: ComparePageContent[] = seeds

export function getCompareSeed(slug: string): ComparePageContent | undefined {
  return comparePageSeeds.find((page) => page.slug === slug)
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })

/** Copy fields accept emphasis, never HTML, links, scripts or arbitrary attributes. */
function inlineCopy(value: string) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

const plainCopy = (value: string) => value.replace(/\*\*|`/g, '')

const illustration = chatgpt.html.slice(
  chatgpt.html.indexOf('<figure class="nh-hero'),
  chatgpt.html.indexOf('<section id="comparison"'),
)

// Reuse the complete demonstration markup unchanged on every detail page.
const sharedProductHtml = chatgpt.html.slice(
  chatgpt.html.indexOf('<section class="bv-accuracy'),
  chatgpt.html.indexOf('<section class="ed-reading ed-questions"'),
)

const faqLink = /\[([^\]\n]+)\]\((#[\w-]+|\/(?![\/\\])[^\s()<>"'\\]*|https:\/\/[^\s()<>"'\\]+)\)/g

function renderFaqAnswer(answer: string) {
  let html = ''
  let offset = 0
  for (const match of answer.matchAll(faqLink)) {
    const [markup, label, url] = match
    html += escapeHtml(answer.slice(offset, match.index))
    html += `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`
    offset = match.index + markup.length
  }
  return html + escapeHtml(answer.slice(offset))
}

function renderQuestions(questions: ComparePageContent['faqs']) {
  if (!questions.length) return ''
  return `<section class="ed-reading ed-questions" aria-labelledby="ed-qa"><h2 id="ed-qa">Common questions</h2><div>${questions
    .map(
      ({ question, answer }, index) =>
        `<details${index === 0 ? ' open' : ''}><summary><span>${escapeHtml(question)}</span></summary><p>${renderFaqAnswer(answer)}</p></details>`,
    )
    .join('')}</div></section>`
}

/** Render structured CMS copy in the established comparison template. */
export function renderComparePage(content: ComparePageContent) {
  const isChatGPT = content.slug === 'noumi-vs-chatgpt'
  const name = escapeHtml(content.competitor)
  const path = `/compare/${encodeURIComponent(content.slug)}`
  const title = content.title || `Noumi vs ${content.competitor} for solution consultants | Noumi`
  const description =
    content.description ||
    `Compare Noumi with ${content.competitor} for requirements review, source evidence, project knowledge and editable presales deliverables.`
  const questions = content.faqs.filter((item) => item.question?.trim() && item.answer?.trim())
  const logo =
    content.logo &&
    /^\/compare-pages\/assets\/brands\/[a-z0-9-]+\.(?:svg|png|webp|ico)$/.test(content.logo)
      ? `<img src="${escapeHtml(content.logo)}" alt="">`
      : ''
  const heading = isChatGPT
    ? `Noumi <i>vs</i><br> ${name}`
    : `Noumi <i>vs</i><span class="ed-rival-name">${name}</span>`
  const hero = `<section class="ed-detail-intro ed-wrap${isChatGPT ? '' : ' ed-detail-intro--named'}"><div class="ed-hero-copy"><a class="ed-back" href="/compare">All comparisons</a><h1>${heading}</h1><p>${inlineCopy(content.lead)}</p><a class="ed-primary" href="#comparison">See the comparison</a></div>${illustration}`
  const table = `<section id="comparison" class="ed-comparison ed-wrap"><div class="ed-comparison-heading"><h2>${inlineCopy(content.sectionTitle)}</h2><p>${inlineCopy(content.sectionDescription)}</p></div><div class="ed-table-scroll" role="region" aria-label="Noumi and ${name} feature comparison. Scroll horizontally on smaller screens." tabindex="0"><table class="ed-compare-table"><caption class="ed-sr">Noumi vs ${name} for presales and solution consultants</caption><colgroup><col class="ed-col-label"><col class="ed-col-noumi"><col class="ed-col-chatgpt"></colgroup><thead><tr><th scope="col"><span class="ed-sr">Capability</span></th><th scope="col"><div><img src="/compare-pages/assets/logo.svg" alt="">Noumi</div></th><th scope="col"><div>${logo}${name}</div></th></tr></thead><tbody>${content.rows
    .map(
      (row) =>
        `<tr><th scope="row">${inlineCopy(row.dimension)}</th><td>${inlineCopy(row.noumi)}</td><td>${inlineCopy(row.competitor)}</td></tr>`,
    )
    .join('')}</tbody></table></div></section>`
  return {
    title,
    description,
    path,
    isDetail: true,
    styles: [...chatgpt.styles, 'v5-comparisons'],
    html: hero + table + sharedProductHtml + renderQuestions(questions),
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `https://noumi.ai${path}`,
          url: `https://noumi.ai${path}`,
          name: plainCopy(title),
          headline: `Noumi vs ${content.competitor}`,
          author: { '@type': 'Organization', name: 'Noumi' },
          dateModified: content.updatedAt?.slice(0, 10) || '2026-12-01',
          description,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Noumi', item: 'https://noumi.ai' },
            { '@type': 'ListItem', position: 2, name: 'Compare', item: 'https://noumi.ai/compare' },
            {
              '@type': 'ListItem',
              position: 3,
              name: `Noumi vs ${content.competitor}`,
              item: `https://noumi.ai${path}`,
            },
          ],
        },
        ...(questions.length
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: questions.map(({ question, answer }) => ({
                  '@type': 'Question',
                  name: question,
                  acceptedAnswer: { '@type': 'Answer', text: answer.replace(faqLink, '$1') },
                })),
              },
            ]
          : []),
      ],
    },
  }
}
