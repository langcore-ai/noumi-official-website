import { sql, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import seed from '../lib/site/compare-seed.json'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const page = seed.find((item) => item.slug === 'noumi-vs-notebooklm')!
  for (const { question, answer } of page.faqs) {
    const oldQuestion = question.replace('NotebookLM', 'Gemini Notebook, formerly NotebookLM')
    const oldAnswer = answer.replaceAll('NotebookLM', 'Gemini Notebook')
    if (question === oldQuestion && answer === oldAnswer) continue
    for (const [field, previous, current] of [
      ['question', oldQuestion, question], ['answer', oldAnswer, answer],
    ]) {
      if (previous === current) continue
      const column = sql.identifier(field)
      await db.run(sql`UPDATE compare_pages_faqs SET ${column} = ${current}
        WHERE ${column} = ${previous} AND _parent_id IN
        (SELECT id FROM compare_pages WHERE slug = ${page.slug})`)
      await db.run(sql`UPDATE _compare_pages_v_version_faqs SET ${column} = ${current}
        WHERE ${column} = ${previous} AND _parent_id IN
        (SELECT id FROM _compare_pages_v WHERE version_slug = ${page.slug}
          AND (latest = 1 OR id = (SELECT max(id) FROM _compare_pages_v
            WHERE version_slug = ${page.slug} AND version__status = 'published')))`)
    }
  }
}

export async function down(): Promise<void> {}
