import { cache } from 'react'
import { draftMode } from 'next/headers'

import { getSitePayloadClient } from './payload-client'
import { renderComparePage, type ComparePageContent } from './compare-content'

/** The database is authoritative: unpublished or removed pages must not fall back to seed copy. */
export const getOfficialComparePage = cache(async (slug: string) => {
  let preview = false
  try {
    preview = (await draftMode()).isEnabled
  } catch {
    // Build and script callers have no request-scoped draft cookie.
  }
  const payload = await getSitePayloadClient()
  const result = await payload.find({
    collection: 'compare-pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    ...(preview ? { draft: true } : { overrideAccess: false }),
  })
  const page = result.docs[0]
  if (!page) return null
  const content: ComparePageContent = {
    slug: page.slug,
    competitor: page.competitor,
    lead: page.lead,
    sectionTitle: page.sectionTitle,
    sectionDescription: page.sectionDescription,
    faqs: page.faqs ?? [],
    rows: (page.rows ?? []).map((row) => ({
      dimension: row.dimension,
      noumi: row.noumi,
      competitor: row.competitor,
    })),
    title: page.title || undefined,
    description: page.description || undefined,
    logo: page.logo || undefined,
    updatedAt: page.updatedAt,
  }
  return renderComparePage(content, await getPublishedComparisons())
})

const getPublishedComparisons = cache(async () => {
  const payload = await getSitePayloadClient()
  const result = await payload.find({
    collection: 'compare-pages',
    overrideAccess: false,
    pagination: false,
    depth: 0,
    select: { slug: true, competitor: true, logo: true },
  })
  return result.docs.sort((left, right) => left.slug.localeCompare(right.slug))
})

export async function getPublishedComparisonPaths(): Promise<string[]> {
  return (await getPublishedComparisons()).map((page) => `/compare/${page.slug}`)
}
