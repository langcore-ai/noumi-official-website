import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

/**
 * 修复新增 mcp-api-keys auth collection 后的后台偏好关系列。
 *
 * Payload 会为每个 auth collection 在 payload_preferences_rels 中生成关系列；
 * 原 mcp 迁移遗漏了 mcp_api_keys_id，导致管理员登录后读取偏好时 SQL 失败。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`payload_preferences_rels\`
    ADD COLUMN \`mcp_api_keys_id\` integer REFERENCES \`mcp_api_keys\`(\`id\`)
    ON UPDATE no action ON DELETE cascade;
  `)
  await db.run(
    sql`CREATE INDEX \`payload_preferences_rels_mcp_api_keys_id_idx\`
      ON \`payload_preferences_rels\` (\`mcp_api_keys_id\`);
    `,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`payload_preferences_rels_mcp_api_keys_id_idx\`;`)
  // SQLite/D1 旧版本不支持稳定地删除带外键的列；保留 nullable 列不影响旧代码。
}
