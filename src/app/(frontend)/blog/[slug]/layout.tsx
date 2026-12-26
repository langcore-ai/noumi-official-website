import type { ReactNode } from 'react'
import { OFFICIAL_PRODUCT_AUTH_URL } from '@/lib/site/official-site'
import { BlogReadingPrompt } from './BlogReadingPrompt'

export default async function BlogPostLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // The prompt is pasted in the product, so carry the public URL even from Ke.
  const articleUrl = new URL('/blog/' + encodeURIComponent(slug), 'https://noumi.ai').href
  return (
    <>
      {children}
      <BlogReadingPrompt key={slug} articleUrl={articleUrl} productUrl={OFFICIAL_PRODUCT_AUTH_URL} />
    </>
  )
}
