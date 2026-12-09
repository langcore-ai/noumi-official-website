import { sql, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

const title = 'Noumi.ai | Presales Use Cases'
const description =
  'Browse real presales deliverables from discovery to sign-off: proposals, compliance matrices, architecture diagrams, ROI models, and evaluation decks. No login needed.'
const oldTitle = 'Discover How Noumi Fits Any Professional Workflow'
const oldDescription =
  'Explains how the platform connects with existing tools such as CRMs, ERPs, and communication systems. Ensures smooth data flow and unified operations across platforms. Highlights flexibility and ease of implementation.'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const route = '/use-cases'
  const current = sql`SELECT id FROM seo_configs WHERE path = ${route}`
  const versions = sql`SELECT id FROM _seo_configs_v WHERE version_path = ${route}
    AND (latest = 1 OR id = (SELECT max(id) FROM _seo_configs_v
      WHERE version_path = ${route} AND version__status = 'published'))`

  // Populate the English fields in place, preserving publication status and editorial overrides.
  for (const [table, prefix, parents] of [
    ['seo_configs_locales', '', current],
    ['_seo_configs_v_locales', 'version_', versions],
  ] as const) {
    const titleColumn = sql.identifier(prefix + 'title')
    const descriptionColumn = sql.identifier(prefix + 'description')
    const ogTitle = sql.identifier(prefix + 'og_title')
    const ogDescription = sql.identifier(prefix + 'og_description')
    await db.run(sql`INSERT INTO ${sql.identifier(table)}
      (_locale, _parent_id, ${titleColumn}, ${descriptionColumn}, ${ogTitle}, ${ogDescription})
      SELECT 'en', id, ${title}, ${description}, ${title}, ${description}
      FROM (${parents}) WHERE 1
      ON CONFLICT (_locale, _parent_id) DO UPDATE SET
        ${titleColumn} = CASE WHEN trim(coalesce(${titleColumn}, '')) IN ('', ${oldTitle})
          THEN excluded.${titleColumn} ELSE ${titleColumn} END,
        ${descriptionColumn} = CASE WHEN trim(coalesce(${descriptionColumn}, '')) IN ('', ${oldDescription})
          THEN excluded.${descriptionColumn} ELSE ${descriptionColumn} END,
        ${ogTitle} = CASE WHEN trim(coalesce(${ogTitle}, '')) IN ('', ${oldTitle})
          THEN excluded.${ogTitle} ELSE ${ogTitle} END,
        ${ogDescription} = CASE WHEN trim(coalesce(${ogDescription}, '')) IN ('', ${oldDescription})
          THEN excluded.${ogDescription} ELSE ${ogDescription} END`)
  }
}

export async function down(): Promise<void> {
  // Retain editable copy on rollback.
}
