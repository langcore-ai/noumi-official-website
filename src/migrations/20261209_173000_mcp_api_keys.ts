import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

/**
 * 新增 MCP API Key 集合。
 *
 * 该集合禁用本地登录策略，只保存 Payload 内置 API Key 字段；
 * scopes 是 hasMany select，单独落在子表。
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`mcp_api_keys\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`label\` text NOT NULL,
  	\`user_id\` integer NOT NULL,
  	\`enabled\` integer DEFAULT true,
  	\`expires_at\` text,
  	\`last_used_at\` text,
  	\`notes\` text,
  	\`enable_a_p_i_key\` integer,
  	\`api_key\` text,
  	\`api_key_index\` text,
  	FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`CREATE INDEX \`mcp_api_keys_updated_at_idx\` ON \`mcp_api_keys\` (\`updated_at\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`mcp_api_keys_created_at_idx\` ON \`mcp_api_keys\` (\`created_at\`);`,
  )
  await db.run(sql`CREATE INDEX \`mcp_api_keys_label_idx\` ON \`mcp_api_keys\` (\`label\`);`)
  await db.run(sql`CREATE INDEX \`mcp_api_keys_user_id_idx\` ON \`mcp_api_keys\` (\`user_id\`);`)
  await db.run(sql`CREATE INDEX \`mcp_api_keys_enabled_idx\` ON \`mcp_api_keys\` (\`enabled\`);`)
  await db.run(sql`CREATE TABLE \`mcp_api_keys_scopes\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`mcp_api_keys\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`CREATE INDEX \`mcp_api_keys_scopes_order_idx\` ON \`mcp_api_keys_scopes\` (\`order\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`mcp_api_keys_scopes_parent_idx\` ON \`mcp_api_keys_scopes\` (\`parent_id\`);`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`mcp_api_keys_scopes\`;`)
  await db.run(sql`DROP TABLE \`mcp_api_keys\`;`)
}
