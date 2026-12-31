import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { OFFICIAL_PRODUCT_AUTH_TARGET_PATH, OFFICIAL_PRODUCT_AUTH_URL } from '@/lib/site/official-site'
import { IconArrow } from '../free-library/icons'
import { ReadingContents, type ReadingSection } from './ReadingContents'
import styles from './detail-reading.module.css'

type RelatedCase = { title: string; description: string; href: string; image: string }

export function DetailReadingLayout({ sections, related, kind, children }: {
  sections: readonly ReadingSection[]
  related: RelatedCase
  kind: 'usecase' | 'resource'
  children: ReactNode
}) {
  return (
    <div className={styles.layout} data-detail-reading-layout={kind}>
      <ReadingContents sections={sections} />
      <div className={styles.body}>{children}</div>
      <aside className={styles.rail} aria-label="Try Noumi and view a related use case">
        <section className={styles.card} aria-label="Try Noumi">
          <h2>Try Noumi</h2>
          <p>Use your own files to draft proposals, build spreadsheets, and prepare for customer meetings.</p>
          <a
            className={styles.try}
            href={OFFICIAL_PRODUCT_AUTH_URL}
            data-analytics-event="official_cta_clicked"
            data-analytics-action="try_in_noumi"
            data-analytics-placement="reading_sidebar"
            data-analytics-cta-id={kind + '_try_in_noumi_reading_sidebar'}
            data-analytics-target-path={OFFICIAL_PRODUCT_AUTH_TARGET_PATH}
          >
            Try Noumi Free <IconArrow size={15} />
          </a>
        </section>
        <section className={styles.card} aria-label="Related use case">
          <p className={styles.label}>Related use case</p>
          <h2>{related.title}</h2>
          <Link href={related.href} className={styles.example} prefetch={false}>
            <Image src={related.image} alt="" width={360} height={223} unoptimized />
            <p>{related.description}</p>
            <span>View example <IconArrow size={15} /></span>
          </Link>
        </section>
      </aside>
    </div>
  )
}
