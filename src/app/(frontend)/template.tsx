import type { ReactNode } from 'react'
import { headers } from 'next/headers'
import { getManagedJsonLd } from '@/lib/site/managed-settings'
import { StructuredData } from '@/components/site/StructuredData'
import {
  FEATURES_PAGE_JSON_LD,
  PRICING_PAGE_JSON_LD,
  USE_CASES_PAGE_JSON_LD,
} from '@/lib/site/json-ld'

const PAGE_JSON_LD_FALLBACKS = new Map<string, object>([
  ['/features', FEATURES_PAGE_JSON_LD],
  ['/pricing', PRICING_PAGE_JSON_LD],
  ['/use-cases', USE_CASES_PAGE_JSON_LD],
])

/** Route templates remount during client navigation; do not put per-page JSON-LD in the persistent layout. */
export default async function FrontendTemplate({ children }: { children: ReactNode }) {
  const pathname = (await headers()).get('x-noumi-pathname') || '/'
  const hasDefaultJsonLd =
    ['/', '/about', '/contact', '/blog', '/links'].includes(pathname) ||
    pathname.startsWith('/blog/')
  const jsonLd = hasDefaultJsonLd
    ? null
    : await getManagedJsonLd(pathname, PAGE_JSON_LD_FALLBACKS.get(pathname))
  return (
    <>
      {jsonLd && <StructuredData data={jsonLd} />}
      {children}
    </>
  )
}
