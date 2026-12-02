import type { MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import { withComparisonMenuLinks } from '../lib/site/compare-menu'

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const publishedMenu = await payload.findGlobal({
    slug: 'menu-settings',
    draft: false,
    depth: 0,
    req,
  })
  const draftMenu = await payload.findGlobal({ slug: 'menu-settings', draft: true, depth: 0, req })
  await payload.updateGlobal({
    slug: 'menu-settings',
    data: { ...withComparisonMenuLinks(publishedMenu), _status: 'published' },
    context: { skipOfficialSnapshot: true },
    req,
  })
  // A pre-existing editorial draft stays a draft, including its unrelated changes.
  if (draftMenu._status === 'draft') {
    await payload.updateGlobal({
      slug: 'menu-settings',
      data: { ...draftMenu, ...withComparisonMenuLinks(draftMenu), _status: 'draft' },
      draft: true,
      context: { skipOfficialSnapshot: true },
      req,
    })
  }
}

// Navigation can be edited after release. Preserve those edits on rollback.
export async function down(): Promise<void> {}
