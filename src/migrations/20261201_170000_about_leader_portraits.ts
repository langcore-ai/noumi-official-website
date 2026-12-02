import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE about_page_people ADD COLUMN portrait_src text`)
  await db.run(sql`ALTER TABLE _about_page_v_version_people ADD COLUMN portrait_src text`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE about_page_people DROP COLUMN portrait_src`)
  await db.run(sql`ALTER TABLE _about_page_v_version_people DROP COLUMN portrait_src`)
}
