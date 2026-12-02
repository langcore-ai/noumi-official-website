import { sql, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import type { AboutPage } from '../payload-types'
import seed from '../lib/site/about-story-seed.json'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const rows = await db.all(sql`SELECT id FROM about_page LIMIT 1`)
  if (!rows.length) {
    await payload.updateGlobal({
      slug: 'about-page',
      data: {
        story: seed.story,
        people: seed.people,
        photos: seed.photos.map<NonNullable<AboutPage['photos']>[number]>((photo) => ({
          ...photo,
          placement: photo.placement === 'hero' ? 'hero' : 'life',
        })),
        _status: 'published',
      },
      context: { skipOfficialSnapshot: true },
      req,
    })
    return
  }

  for (const person of seed.people) {
    if (!person.portraitSrc) continue
    await db.run(sql`UPDATE about_page_people SET portrait_src = ${person.portraitSrc}
      WHERE name = ${person.name} AND nullif(trim(portrait_src), '') IS NULL`)
    await db.run(sql`UPDATE _about_page_v_version_people SET portrait_src = ${person.portraitSrc}
      WHERE name = ${person.name} AND nullif(trim(portrait_src), '') IS NULL
      AND _parent_id IN (SELECT id FROM _about_page_v WHERE latest = 1 OR id =
        (SELECT max(id) FROM _about_page_v WHERE version__status = 'published'))`)
  }

  // Versions created before the story fields existed have no album or people.
  const versions = await db.all<{ id: number }>(sql`SELECT id FROM _about_page_v
    WHERE version_story_title IS NULL AND (latest = 1 OR id =
      (SELECT max(id) FROM _about_page_v WHERE version__status = 'published'))`)
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(about_page)`)
  for (const { id } of versions) {
    for (const { name } of columns.filter(({ name }) => /^story_[a-z_]+$/.test(name))) {
      await db.run(sql`UPDATE _about_page_v SET ${sql.identifier('version_' + name)} =
        coalesce(${sql.identifier('version_' + name)}, (SELECT ${sql.identifier(name)} FROM about_page LIMIT 1))
        WHERE id = ${id}`)
    }
    await db.run(sql`INSERT INTO _about_page_v_version_photos (_order, _parent_id, _uuid, src, alt, placement, focus)
      SELECT _order, ${id}, id, src, alt, placement, focus FROM about_page_photos
      WHERE NOT EXISTS (SELECT 1 FROM _about_page_v_version_photos WHERE _parent_id = ${id})`)
    await db.run(sql`INSERT INTO _about_page_v_version_people (_order, _parent_id, _uuid, name, role, href, portrait_src)
      SELECT _order, ${id}, id, name, role, href, portrait_src FROM about_page_people
      WHERE NOT EXISTS (SELECT 1 FROM _about_page_v_version_people WHERE _parent_id = ${id})`)
  }
}

// Keep editorial content intact when rolling back the backfill.
export async function down(): Promise<void> {}
