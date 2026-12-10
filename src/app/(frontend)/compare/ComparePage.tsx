import { StructuredData } from '@/components/site/StructuredData'
import { createOfficialMetadata } from '@/lib/site/official-site'

import { CompareContent } from './CompareContent'

const compareFonts = ['/assets/fonts/font-210.woff2', '/assets/fonts/font-109.woff2']

type ComparePageData = {
  description: string
  html: string
  isDetail: boolean
  path: string
  schema: object
  styles: string[]
  title: string
}

export function compareMetadata({ title, description, path, isDetail }: ComparePageData) {
  return createOfficialMetadata({
    title,
    description,
    pathname: path,
    type: isDetail ? 'article' : 'website',
  })
}

const benchmarkComparison: Record<string, string> = {
  '/compare': ' On the same dataset, Claude scored about 50% and ChatGPT scored about 45%.',
  '/compare/noumi-vs-claude': ' On the same dataset, Claude scored about 50%.',
  '/compare/noumi-vs-chatgpt': ' On the same dataset, ChatGPT scored about 45%.',
}

function addBenchmarkSummary(html: string, path: string) {
  const overview =
    'Noumi extracts requirements and technical parameters from RFPs, specifications, and Excel workbooks. It breaks complex requirements into individual items, matches them against relevant product capabilities, and identifies gaps.'
  const comparison = benchmarkComparison[path] ?? ''
  const summary = `<p class="ed-benchmark-summary">In the RFP benchmark, <strong class="ed-benchmark-review">Noumi scored 80–95% accuracy</strong> across requirement extraction, decomposition, and capability matching. <strong class="ed-benchmark-review">Noumi flags the remaining 5–20% as uncertain and leaves those items open for human review.</strong> Each finding links back to its exact source.</p>`

  return html.replace(
    /The benchmark compares how accurately each tool captures RFP requirements in a requirements matrix and identifies gaps in a technical deviation matrix\.<\/p>(<\/div>\s*<div class="(?:ed-showcase-visual|bv-art bv-rate-art)"><figure class="bv-benchmark">)/,
    (_match, chartStart: string) => `${overview}${comparison}</p>${summary}${chartStart}`,
  )
}

export function ComparePage({ data }: { data: ComparePageData }) {
  return (
    <>
      {compareFonts.map((href) => (
        <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
      ))}
      {data.styles.map((style) => (
        <link
          key={style}
          rel="stylesheet"
          href={`/compare-pages/${style}.css`}
          precedence="default"
        />
      ))}
      <StructuredData data={data.schema} />
      <CompareContent html={addBenchmarkSummary(data.html, data.path)} isDetail={data.isDetail} />
    </>
  )
}
