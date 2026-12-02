import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'
import compareSeed from '../lib/site/compare-seed.json'

export async function ensureCompareFaqTables(db: MigrateUpArgs['db']) {
  await db.run(sql`CREATE TABLE IF NOT EXISTS compare_pages_faqs (
    _order integer NOT NULL,
    _parent_id integer NOT NULL REFERENCES compare_pages(id) ON DELETE cascade,
    id text PRIMARY KEY NOT NULL,
    question text,
    answer text
  )`)
  await db.run(sql`CREATE TABLE IF NOT EXISTS _compare_pages_v_version_faqs (
    _order integer NOT NULL,
    _parent_id integer NOT NULL REFERENCES _compare_pages_v(id) ON DELETE cascade,
    id integer PRIMARY KEY NOT NULL,
    question text,
    answer text,
    _uuid text
  )`)
  for (const table of ['compare_pages_faqs', '_compare_pages_v_version_faqs']) {
    await db.run(sql.raw(`CREATE INDEX IF NOT EXISTS ${table}_order_idx ON ${table} (_order)`))
    await db.run(
      sql.raw(`CREATE INDEX IF NOT EXISTS ${table}_parent_id_idx ON ${table} (_parent_id)`),
    )
  }
}

/** Add editable comparison pages and seed missing pages without replacing editorial changes. */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE IF NOT EXISTS compare_pages (
    id integer PRIMARY KEY NOT NULL,
    slug text,
    competitor text,
    lead text,
    section_title text,
    section_description text,
    logo text,
    title text,
    description text,
    updated_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    created_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    _status text DEFAULT 'draft'
  )`)
  await db.run(
    sql`CREATE UNIQUE INDEX IF NOT EXISTS compare_pages_slug_idx ON compare_pages (slug)`,
  )
  for (const column of ['updated_at', 'created_at', '_status']) {
    await db.run(
      sql.raw(
        `CREATE INDEX IF NOT EXISTS compare_pages_${column}_idx ON compare_pages (${column})`,
      ),
    )
  }

  await db.run(sql`CREATE TABLE IF NOT EXISTS compare_pages_rows (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id text PRIMARY KEY NOT NULL,
    dimension text,
    noumi text,
    competitor text,
    FOREIGN KEY (_parent_id) REFERENCES compare_pages(id) ON UPDATE no action ON DELETE cascade
  )`)
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS compare_pages_rows_order_idx ON compare_pages_rows (_order)`,
  )
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS compare_pages_rows_parent_id_idx ON compare_pages_rows (_parent_id)`,
  )

  await db.run(sql`CREATE TABLE IF NOT EXISTS _compare_pages_v (
    id integer PRIMARY KEY NOT NULL,
    parent_id integer,
    version_slug text,
    version_competitor text,
    version_lead text,
    version_section_title text,
    version_section_description text,
    version_logo text,
    version_title text,
    version_description text,
    version_updated_at text,
    version_created_at text,
    version__status text DEFAULT 'draft',
    created_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    updated_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    snapshot integer,
    published_locale text,
    latest integer,
    autosave integer,
    FOREIGN KEY (parent_id) REFERENCES compare_pages(id) ON UPDATE no action ON DELETE set null
  )`)
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS _compare_pages_v_parent_idx ON _compare_pages_v (parent_id)`,
  )
  for (const column of ['slug', 'updated_at', 'created_at', '_status']) {
    await db.run(
      sql.raw(
        `CREATE INDEX IF NOT EXISTS _compare_pages_v_version_version_${column}_idx ON _compare_pages_v (version_${column})`,
      ),
    )
  }
  for (const column of ['created_at', 'updated_at', 'snapshot', 'published_locale', 'latest']) {
    await db.run(
      sql.raw(
        `CREATE INDEX IF NOT EXISTS _compare_pages_v_${column}_idx ON _compare_pages_v (${column})`,
      ),
    )
  }

  await db.run(sql`CREATE TABLE IF NOT EXISTS _compare_pages_v_version_rows (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer PRIMARY KEY NOT NULL,
    dimension text,
    noumi text,
    competitor text,
    _uuid text,
    FOREIGN KEY (_parent_id) REFERENCES _compare_pages_v(id) ON UPDATE no action ON DELETE cascade
  )`)
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS _compare_pages_v_version_rows_order_idx ON _compare_pages_v_version_rows (_order)`,
  )
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS _compare_pages_v_version_rows_parent_id_idx ON _compare_pages_v_version_rows (_parent_id)`,
  )

  // The Local API below queries the current collection schema even on a fresh installation.
  await ensureCompareFaqTables(db)

  const lockedColumns = await db.all<{ name: string }>(
    sql`PRAGMA table_info(payload_locked_documents_rels)`,
  )
  if (!lockedColumns.some((column) => column.name === 'compare_pages_id')) {
    await db.run(
      sql`ALTER TABLE payload_locked_documents_rels ADD compare_pages_id integer REFERENCES compare_pages(id) ON UPDATE no action ON DELETE cascade`,
    )
  }
  await db.run(
    sql`CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_compare_pages_id_idx ON payload_locked_documents_rels (compare_pages_id)`,
  )

  for (const page of compareSeed) {
    const existing = await payload.find({
      collection: 'compare-pages',
      where: { slug: { equals: page.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })
    if (existing.docs.length) continue
    await payload.create({
      collection: 'compare-pages',
      data: { ...page, _status: 'published' },
      draft: false,
      overrideAccess: true,
      context: { skipOfficialSnapshot: true },
      req,
    })
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX IF EXISTS payload_locked_documents_rels_compare_pages_id_idx`)
  await db.run(sql`ALTER TABLE payload_locked_documents_rels DROP COLUMN compare_pages_id`)
  await db.run(sql`DROP TABLE IF EXISTS _compare_pages_v_version_faqs`)
  await db.run(sql`DROP TABLE IF EXISTS compare_pages_faqs`)
  await db.run(sql`DROP TABLE IF EXISTS _compare_pages_v_version_rows`)
  await db.run(sql`DROP TABLE IF EXISTS _compare_pages_v`)
  await db.run(sql`DROP TABLE IF EXISTS compare_pages_rows`)
  await db.run(sql`DROP TABLE IF EXISTS compare_pages`)
}
