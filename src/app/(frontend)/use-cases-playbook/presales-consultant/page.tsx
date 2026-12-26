import { PrototypePage } from '@/components/site/prototype/PrototypePage'
import { StructuredData } from '@/components/site/StructuredData'
import { SITE_ENTITIES } from '@/lib/site/json-ld'
import { OFFICIAL_SITE_URL } from '@/lib/site/official-site'
import { PRESALES_PLAYBOOK_PATH } from '@/lib/site/usecase-library-routes'
import content from '@/components/site/official/use-cases/content.json'
import { createManagedMetadata } from '@/lib/site/managed-settings'
import playbook from '@/components/site/official/use-cases/playbook-copy.json'
import '../../prototype-pages.css'
import '@/components/site/library-chrome.css'
import '../../use-cases/playbook.css'

export async function generateMetadata() {
  const { title, description } = playbook
  const metadata = await createManagedMetadata({
    pathname: PRESALES_PLAYBOOK_PATH,
    title,
    description,
    image: '/assets/social/og-use-cases-v2.png',
    supersededImage: '/api/media/file/Noumi-OG-UseCases-1200x630.png',
  })
  return {
    ...metadata,
    title,
    description,
    openGraph: { ...metadata.openGraph, title, description },
    twitter: { ...metadata.twitter, title, description },
  }
}
export default function Page() {
  const url = new URL(PRESALES_PLAYBOOK_PATH, OFFICIAL_SITE_URL).href
  return (
    <>
      <StructuredData data={{
        '@context': 'https://schema.org',
        '@graph': [
          ...SITE_ENTITIES,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: OFFICIAL_SITE_URL + '/' },
              { '@type': 'ListItem', position: 2, name: 'Presales Playbook', item: url },
            ],
          },
          {
            '@type': 'CollectionPage',
            '@id': url + '#webpage',
            url,
            inLanguage: 'en',
            name: playbook.heading,
            description: playbook.description,
            isPartOf: { '@id': new URL('/#website', url).href },
            publisher: { '@id': new URL('/#organization', url).href },
            mainEntity: { '@id': url + '#deliverables' },
          },
          {
            '@type': 'ItemList',
            '@id': url + '#deliverables',
            name: 'Presales Deliverables',
            numberOfItems: content.cases.length,
            itemListElement: content.cases.map(({ title }, i) => ({
              '@type': 'ListItem', position: i + 1, name: title,
            })),
          },
        ],
      }} />
      {/* This is the existing local template key, separate from the public Playbook URL. */}
      <PrototypePage route="/use-cases" />
    </>
  )
}
