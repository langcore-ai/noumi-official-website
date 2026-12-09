import { sql, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import { SWEATER_DOG_PHOTO, WHITE_DOG_PHOTO } from '../lib/site/about-album-photos'

const previousDogSrc = '/assets/about/life/dog.webp'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const versions = sql`SELECT id FROM _about_page_v WHERE latest = 1 OR id = (
    SELECT max(id) FROM _about_page_v WHERE version__status = 'published'
  )`

  await db.run(sql`UPDATE about_page_photos
    SET src = ${WHITE_DOG_PHOTO.src}, alt = ${WHITE_DOG_PHOTO.alt}, focus = ${WHITE_DOG_PHOTO.focus}
    WHERE src = ${previousDogSrc}`)
  await db.run(sql`UPDATE _about_page_v_version_photos
    SET src = ${WHITE_DOG_PHOTO.src}, alt = ${WHITE_DOG_PHOTO.alt}, focus = ${WHITE_DOG_PHOTO.focus}
    WHERE src = ${previousDogSrc} AND _parent_id IN (${versions})`)

  await db.run(sql`INSERT INTO about_page_photos (_order, _parent_id, id, src, alt, placement, focus)
    SELECT max(_order) + 1, _parent_id, lower(hex(randomblob(12))),
      ${SWEATER_DOG_PHOTO.src}, ${SWEATER_DOG_PHOTO.alt}, ${SWEATER_DOG_PHOTO.placement}, ${SWEATER_DOG_PHOTO.focus}
    FROM about_page_photos
    GROUP BY _parent_id
    HAVING count(CASE WHEN src = ${WHITE_DOG_PHOTO.src} THEN 1 END) > 0
      AND count(CASE WHEN src = ${SWEATER_DOG_PHOTO.src} THEN 1 END) = 0`)
  await db.run(sql`INSERT INTO _about_page_v_version_photos
      (_order, _parent_id, _uuid, src, alt, placement, focus)
    SELECT max(_order) + 1, _parent_id, lower(hex(randomblob(12))),
      ${SWEATER_DOG_PHOTO.src}, ${SWEATER_DOG_PHOTO.alt}, ${SWEATER_DOG_PHOTO.placement}, ${SWEATER_DOG_PHOTO.focus}
    FROM _about_page_v_version_photos
    WHERE _parent_id IN (${versions})
    GROUP BY _parent_id
    HAVING count(CASE WHEN src = ${WHITE_DOG_PHOTO.src} THEN 1 END) > 0
      AND count(CASE WHEN src = ${SWEATER_DOG_PHOTO.src} THEN 1 END) = 0`)
}

// The migrated photographs remain editable editorial content.
export async function down(): Promise<void> {}
