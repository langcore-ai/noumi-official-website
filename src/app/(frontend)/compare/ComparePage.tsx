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
      <CompareContent html={data.html} isDetail={data.isDetail} />
    </>
  )
}
