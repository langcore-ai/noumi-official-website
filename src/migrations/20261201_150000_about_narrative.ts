import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'
import seed from '../lib/site/about-story-seed.json'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE about_page ADD COLUMN story_people_label text`)
  await db.run(sql`ALTER TABLE about_page ADD COLUMN story_trust_title text`)
  await db.run(sql`ALTER TABLE about_page ADD COLUMN story_audience text`)
  await db.run(sql`ALTER TABLE _about_page_v ADD COLUMN version_story_people_label text`)
  await db.run(sql`ALTER TABLE _about_page_v ADD COLUMN version_story_trust_title text`)
  await db.run(sql`ALTER TABLE _about_page_v ADD COLUMN version_story_audience text`)
  await db.run(
    sql`UPDATE about_page SET story_people_label = ${seed.story.peopleLabel}, story_trust_title = ${seed.story.trustTitle}, story_audience = ${seed.story.audience}`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE about_page DROP COLUMN story_people_label`)
  await db.run(sql`ALTER TABLE about_page DROP COLUMN story_trust_title`)
  await db.run(sql`ALTER TABLE about_page DROP COLUMN story_audience`)
  await db.run(sql`ALTER TABLE _about_page_v DROP COLUMN version_story_people_label`)
  await db.run(sql`ALTER TABLE _about_page_v DROP COLUMN version_story_trust_title`)
  await db.run(sql`ALTER TABLE _about_page_v DROP COLUMN version_story_audience`)
}
