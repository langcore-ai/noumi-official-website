import 'server-only'
import { cache } from 'react'
import type { Metadata } from 'next'
import { createOfficialMetadata as defaults, OFFICIAL_SITE_URL } from './official-site'
import type { MenuSetting, SeoConfig } from '@/payload-types'

export const getMenuSettings = cache(async (): Promise<MenuSetting | null> => {
  const { getSitePayloadClient } = await import('./payload-client')
  const payload = await getSitePayloadClient()
  const menu = await payload.findGlobal({
    slug: 'menu-settings',
    depth: 0,
    draft: false,
    overrideAccess: false,
  })
  return menu._status === 'published' && menu.enabled ? menu : null
})

const getSeo = cache(async (path: string): Promise<SeoConfig | undefined> => {
  const { getSitePayloadClient } = await import('./payload-client')
  const payload = await getSitePayloadClient()
  const { docs } = await payload.find({
    collection: 'seo-configs',
    locale: 'en',
    depth: 1,
    draft: false,
    overrideAccess: false,
    limit: 1,
    where: { and: [{ path: { equals: path } }, { _status: { equals: 'published' } }] },
  })
  return docs[0]
})

export async function createManagedMetadata(
  options: Parameters<typeof defaults>[0] & { supersededImage?: string },
): Promise<Metadata> {
  const seo = await getSeo(options.pathname.replace(/\/+$/, '') || '/')
  if (!seo) return defaults(options)
  const mediaUrl = typeof seo.image === 'object' ? seo.image?.url : undefined
  const image = seo.ogImageUrl?.trim() || mediaUrl
  const supersededImage = options.supersededImage
  const useReplacement =
    supersededImage &&
    (image === supersededImage || image === new URL(supersededImage, OFFICIAL_SITE_URL).href)
  const base = defaults({
    ...options,
    title: seo.title?.trim() || options.title,
    description: seo.description?.trim() || options.description,
    image: useReplacement ? options.image : image || options.image,
  })
  const canonical = seo.canonical?.trim() || new URL(options.pathname, OFFICIAL_SITE_URL).href
  const title = seo.ogTitle?.trim() || seo.title?.trim() || options.title
  const description = seo.ogDescription?.trim() || seo.description?.trim() || options.description
  return {
    ...base,
    keywords: seo.keywords
      ?.split(',')
      .map((word) => word.trim())
      .filter(Boolean),
    alternates: { ...base.alternates, canonical },
    openGraph: { ...base.openGraph, title, description, url: canonical },
    twitter: { ...base.twitter, title, description },
    robots: { index: !seo.noIndex, follow: !seo.noFollow },
  }
}

export async function getManagedJsonLd(
  path: string,
  fallback?: object | null,
): Promise<object | null> {
  const seo = await getSeo(path)
  const jsonLd = seo?.jsonLd
  return jsonLd && typeof jsonLd === 'object' && Object.keys(jsonLd).length
    ? jsonLd
    : (fallback ?? null)
}
