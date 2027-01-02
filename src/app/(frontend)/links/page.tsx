import { NextSteps } from '@/components/site/NextSteps'
import { pageGraph } from '@/lib/site/page-evidence'
import { createManagedMetadata, getManagedJsonLd } from '@/lib/site/managed-settings'

import { StructuredData } from '@/components/site/StructuredData'
import { getOfficialFriendlyLinks, type OfficialFriendlyLinkView } from '@/lib/site/official-cms'
import { OFFICIAL_SITE_URL } from '@/lib/site/official-site'

import { DirectoryBadge } from './DirectoryBadge'
import styles from './links.module.css'

/** links 页面 SEO 标题。 */
const LINKS_PAGE_TITLE = 'Noumi Directory Listings — Find Us Across the Web | Noumi'
/** links 页面 SEO 描述。 */
const LINKS_PAGE_DESCRIPTION =
  'Noumi is listed across leading AI tool directories and resource hubs. Find us, rate us, or share Noumi with your community.'
/** links 页面路径。 */
const LINKS_PAGE_PATH = '/links'

/**
 * links 页面 metadata
 */
export async function generateMetadata() {
  return createManagedMetadata({
    title: LINKS_PAGE_TITLE,
    description: LINKS_PAGE_DESCRIPTION,
    pathname: LINKS_PAGE_PATH,
  })
}

/**
 * 生成 links 页面结构化数据。
 * @param links 友情链接列表
 * @returns JSON-LD 数据
 */
async function createLinksJsonLd(links: OfficialFriendlyLinkView[]) {
  const pageUrl = `${OFFICIAL_SITE_URL}${LINKS_PAGE_PATH}`

  const defaults = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: 'Noumi Directory Listings — Find Us Across the Web',
        description: LINKS_PAGE_DESCRIPTION,
        isPartOf: { '@id': `${OFFICIAL_SITE_URL}/#website` },
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: OFFICIAL_SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Directory Listings',
            item: pageUrl,
          },
        ],
      },
    ],
  }
  // The CMS may contain an older ItemList. Keep its other SEO nodes intact.
  const data = pageGraph(LINKS_PAGE_PATH, await getManagedJsonLd(LINKS_PAGE_PATH, defaults))
  if (!data || !('@graph' in data) || !Array.isArray(data['@graph'])) return data
  const list = {
    '@type': 'ItemList',
    '@id': `${pageUrl}#directory-list`,
    name: 'Noumi across the web',
    numberOfItems: links.length,
    itemListElement: links.map((link, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: link.title,
      url: link.href,
    })),
  }
  return {
    ...data,
    '@graph': [...data['@graph'].filter((node) => node['@type'] !== 'ItemList'), list],
  }
}

const seller: OfficialFriendlyLinkView = {
  id: 'g2-agentwill',
  title: 'G2',
  description: 'View Noumi on G2 under AGENTWILL',
  href: 'https://www.g2.com/sellers/agentwill',
  avatar: null,
  avatarLabel: 'G2',
}

function DirectoryGlobe() {
  return (
    <svg className={styles.globe} viewBox="0 0 440 300" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="links-orb" cx="30%" cy="20%" r="86%">
          <stop stopColor="#fafaff" />
          <stop offset=".58" stopColor="#dfddff" />
          <stop offset="1" stopColor="#aaa6fb" />
        </radialGradient>
      </defs>
      <g transform="translate(220 150) rotate(-18)" stroke="#7068bb" strokeWidth="1.15">
        <ellipse rx="206" ry="57" stroke="#28243f" strokeWidth="1.6" />
        <circle r="121" fill="url(#links-orb)" />
        <ellipse rx="91" ry="121" />
        <ellipse rx="45" ry="121" />
        <path d="M-121 0h242 M-109 -52h218 M-109 52h218 M-79 -92h158 M-79 92H79" />
        <path d="M-206 0a206 57 0 0 0 412 0" stroke="#28243f" strokeWidth="1.6" />
        <circle cx="-183" cy="26" r="9" fill="#ff784d" stroke="none" />
        <circle cx="161" cy="35.5" r="6" fill="#181424" stroke="none" />
      </g>
      <g fill="#161322">
        <path d="M76 43Q79 63 96 64Q79 67 76 85Q73 67 56 64Q74 62 76 43Z" />
        <path d="M374 203Q376 217 389 219Q376 221 374 236Q372 221 359 219Q372 217 374 203Z" />
      </g>
      <rect
        x="145"
        y="117"
        width="150"
        height="66"
        rx="33"
        fill="#fff"
        stroke="#17141f"
        strokeWidth="1.5"
      />
      <text className={styles.wordmark} x="220" y="150" textAnchor="middle" dy=".34em">
        Noumi.ai
      </text>
    </svg>
  )
}

/**
 * 友情链接头像。
 * @param props 友情链接视图
 * @returns 头像节点
 */
function FriendlyLinkAvatar(props: { link: OfficialFriendlyLinkView }) {
  const { link } = props
  const avatarUrl = link.avatar?.url ?? link.avatarUrl

  return <DirectoryBadge label={link.avatarLabel} url={avatarUrl} />
}

/**
 * 友情链接页面。
 * @returns links 页面
 */
export default async function LinksPage() {
  const directory = await getOfficialFriendlyLinks()
  const links = [seller, ...directory.filter(({ href }) => href.replace(/\/$/, '') !== seller.href)]

  return (
    <div className={`page-body ${styles.linksPage}`}>
      <StructuredData data={await createLinksJsonLd(links)} />

      <main>
        <section aria-labelledby="links-h1" className={styles.hero}>
          <div>
            <h1 className={styles.heroTitle} id="links-h1">
              Noumi, across <span>the web.</span>
            </h1>
            <p className={styles.heroSub}>
              Read reviews, explore AI directories, and share Noumi with your community.
            </p>
          </div>
          <DirectoryGlobe />
        </section>

        <section aria-label="Directory listings" className={styles.directoryGrid}>
          {links.map((link) => (
            <a
              className={link === seller ? styles.seller : styles.card}
              key={link.id}
              href={link.href}
              rel="noopener noreferrer"
              target="_blank"
              aria-label={`Visit ${link.title} (opens in a new tab)`}
            >
              {link === seller ? (
                <span aria-hidden="true" className={styles.g2}>
                  G<sup>2</sup>
                </span>
              ) : (
                <FriendlyLinkAvatar link={link} />
              )}
              <div className={styles.info}>
                <h2>{link.title}</h2>
                {link.description && link.description !== link.title && <p>{link.description}</p>}
              </div>
              <span className={styles.visit}>
                Visit <span aria-hidden="true">→</span>
              </span>
            </a>
          ))}
        </section>

        <NextSteps page="links" />
      </main>
    </div>
  )
}
