import type { ReactNode } from 'react'
import { ReadingPrompt } from '@/components/site/reading-prompt/ReadingPrompt'

export default async function BlogPostLayout({ children, params }: {
  children: ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return (
    <>
      {children}
      <ReadingPrompt key={slug} pathname={'/blog/' + encodeURIComponent(slug)} kind="article" />
    </>
  )
}
