import { sql, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

const FAQ_ANSWERS = [
  [
    'Who is Noumi built for?',
    'Noumi is built for presales and solutions engineers, solution consultants, business analysts, and bid or proposal teams. These are the people who turn customer requirements and project material into technical proposals, compliance matrices and presentations for a customer. The role list is a set of examples, not a closed list. Teams in adjacent roles who produce the same kind of deliverables are welcome to try it.',
  ],
  [
    'What is Noumi?',
    'Noumi is an AI workspace for presales teams and solution consultants. It works on customer deals: reading the project files, meeting recordings, emails and CRM context you add, breaking customer requirements into individual items, matching them against product evidence, and producing technical proposals, compliance matrices and editable presentations that keep a link back to the source of each claim.',
  ],
  [
    'Where is my data stored?',
    'Your workspace data is hosted on Google Cloud and stays in the region assigned to your account: Singapore for Asia Pacific, Frankfurt for the European Union, and Los Angeles for all other locations. Encryption, isolation and retention details are on the Security page.',
  ],
] as const

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function updateFaqAnswers(node: unknown): void {
  if (Array.isArray(node)) {
    node.forEach(updateFaqAnswers)
    return
  }
  if (!isObject(node)) return
  updateFaqAnswers(node['@graph'])

  const questions: unknown = node.mainEntity
  if (node['@type'] !== 'FAQPage' || !Array.isArray(questions)) return

  for (const [name, text] of FAQ_ANSWERS) {
    const question = questions.find(
      (entry): entry is Record<string, unknown> => isObject(entry) && entry.name === name,
    )
    if (question) {
      const answer = isObject(question.acceptedAnswer) ? question.acceptedAnswer : {}
      question.acceptedAnswer = { '@type': 'Answer', ...answer, text }
    } else {
      questions.push({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })
    }
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const route = '/faqs'
  const current = sql`path = ${route}`
  const editableVersions = sql`version_path = ${route}
    AND (latest = 1 OR id = (SELECT max(id) FROM _seo_configs_v
      WHERE version_path = ${route} AND version__status = 'published'))`

  // Align the existing FAQ markup while retaining unrelated CMS fields and older versions.
  for (const [tableName, columnName, where] of [
    ['seo_configs', 'json_ld', current],
    ['_seo_configs_v', 'version_json_ld', editableVersions],
  ] as const) {
    const table = sql.identifier(tableName)
    const column = sql.identifier(columnName)
    const rows = await db.all<{ id: number; value: string }>(
      sql`SELECT id, ${column} AS value FROM ${table} WHERE ${where} AND json_valid(${column})`,
    )
    for (const { id, value } of rows) {
      const graph: unknown = JSON.parse(value)
      const previous = JSON.stringify(graph)
      updateFaqAnswers(graph)
      const next = JSON.stringify(graph)
      if (next === previous) continue
      await db.run(
        sql`UPDATE ${table} SET ${column} = ${next} WHERE id = ${id} AND ${column} = ${value}`,
      )
    }
  }
}

export async function down(): Promise<void> {
  // Preserve current public copy when rolling back the application.
}
