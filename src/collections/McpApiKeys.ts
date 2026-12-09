import type { CollectionConfig } from 'payload'

import { adminOnlyAccess } from '@/access/cms'

/** MCP 客户端可申请的能力范围；实际结果仍受用户 Payload 角色限制。 */
export const MCP_SCOPES = ['read', 'write', 'publish', 'delete', 'media', 'ops'] as const

/** MCP 能力范围 */
export type McpScope = (typeof MCP_SCOPES)[number]

/** MCP 能力范围的中文说明，后台和错误信息共用。 */
export const MCP_SCOPE_LABELS: Record<McpScope, string> = {
  read: '读取内容、字段与版本',
  write: '创建或更新草稿',
  publish: '发布或下线内容',
  delete: '删除内容',
  media: '上传媒体文件',
  ops: '查看或刷新官网快照',
}

/** 默认只给读权限，避免新 Key 意外获得写入能力。 */
const DEFAULT_MCP_SCOPES: McpScope[] = ['read']

/**
 * 判断字段值是否为合法的 MCP scope。
 * @param value 原始值
 * @returns 是否为受支持的能力
 */
export function isMcpScope(value: unknown): value is McpScope {
  return typeof value === 'string' && (MCP_SCOPES as readonly string[]).includes(value)
}

/**
 * 归一化 API Key 上的 scope 列表。
 * 脏数据、重复值和未知值都会在这里被丢弃。
 * @param value 原始 scope 列表
 * @returns 去重后的合法 scope
 */
export function normalizeMcpScopes(value: unknown): McpScope[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter((scope, index, scopes): scope is McpScope => {
    return isMcpScope(scope) && scopes.indexOf(scope) === index
  })
}

/**
 * 后台签发的 MCP API Key。
 *
 * 这是一个禁用本地登录策略的 auth collection，只使用 Payload 内置 API Key：
 * - 管理员在后台创建、禁用、删除 Key；
 * - Key 绑定一个真实用户，最终权限 = Key scope ∩ 用户 Payload access；
 * - MCP 端点只接受 Bearer Key，不接受后台 Cookie。
 */
export const McpApiKeys: CollectionConfig = {
  slug: 'mcp-api-keys',
  labels: {
    singular: 'MCP API Key',
    plural: 'MCP API Keys',
  },
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'user', 'scopes', 'enabled', 'expiresAt', 'lastUsedAt'],
    group: 'MCP',
    description:
      'MCP 客户端凭据。创建后启用 API Key 并复制一次；Key 的能力不能超过绑定用户的 Payload 角色。',
  },
  auth: {
    disableLocalStrategy: true,
    useAPIKey: true,
    useSessions: false,
    depth: 2,
  },
  lockDocuments: false,
  access: {
    create: adminOnlyAccess,
    read: adminOnlyAccess,
    update: adminOnlyAccess,
    delete: adminOnlyAccess,
    unlock: adminOnlyAccess,
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
      index: true,
      admin: {
        description: '例如：Claude Code、内容运营自动化。',
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      admin: {
        description: 'Key 以该用户的身份执行，并继续受其角色和字段权限限制。',
      },
    },
    {
      name: 'scopes',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: DEFAULT_MCP_SCOPES,
      options: MCP_SCOPES.map((value) => ({
        label: `${value} · ${MCP_SCOPE_LABELS[value]}`,
        value,
      })),
      admin: {
        description: '只授予客户端实际需要的能力；发布、删除、运维建议单独签发 Key，不要默认全开。',
      },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        description: '关闭后现有 Key 立即失效。',
      },
    },
    {
      name: 'expiresAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        description: '留空表示长期有效；到期后请求直接返回 401。',
      },
    },
    {
      name: 'lastUsedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        readOnly: true,
        description: '最近一次成功认证时间，最多每 5 分钟刷新一次。',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: '可选备注，不要填写 token 本身。',
      },
    },
  ],
}
