import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import compareSeed from '../lib/site/compare-seed.json'
import { ensureCompareFaqTables } from './20261201_190000_compare_pages'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await ensureCompareFaqTables(db)
  for (const { slug, faqs } of compareSeed) {
    const items = JSON.stringify(faqs)
    await db.run(sql`INSERT INTO compare_pages_faqs (_parent_id, _order, id, question, answer)
      SELECT p.id, item.key + 1, lower(hex(randomblob(12))),
             item.value ->> '$.question', item.value ->> '$.answer'
      FROM compare_pages p, json_each(${items}) item
      WHERE p.slug = ${slug}
        AND NOT EXISTS (SELECT 1 FROM compare_pages_faqs WHERE _parent_id = p.id)`)

    // Keep the active draft and the last published revision editable, preserving older history.
    await db.run(sql`INSERT INTO _compare_pages_v_version_faqs (_parent_id, _order, _uuid, question, answer)
      SELECT v.id, item.key + 1, coalesce(live.id, lower(hex(randomblob(12)))),
             item.value ->> '$.question', item.value ->> '$.answer'
      FROM _compare_pages_v v
      CROSS JOIN json_each(${items}) item
      LEFT JOIN compare_pages_faqs live ON live._parent_id = v.parent_id AND live._order = item.key + 1
      WHERE v.version_slug = ${slug}
        AND (v.latest = 1 OR v.id = (
          SELECT max(pub.id) FROM _compare_pages_v pub
          WHERE pub.parent_id = v.parent_id AND pub.version__status = 'published'
        ))
        AND NOT EXISTS (SELECT 1 FROM _compare_pages_v_version_faqs WHERE _parent_id = v.id)`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE IF EXISTS _compare_pages_v_version_faqs`)
  await db.run(sql`DROP TABLE IF EXISTS compare_pages_faqs`)
}
