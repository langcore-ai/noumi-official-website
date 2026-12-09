import type { CollectionConfig, Field, GlobalConfig, Payload } from 'payload'

/** 不允许通过 MCP 暴露的集合；Key 管理只能走后台。 */
export const MCP_HIDDEN_COLLECTIONS: Record<string, true> = {
  'mcp-api-keys': true,
}

/** 只读或禁止写入的集合。用户与 MCP Key 都留在后台管理。 */
export const MCP_WRITE_BLOCKED_COLLECTIONS: Record<string, true> = {
  users: true,
  'mcp-api-keys': true,
}

/** 字段描述的最大递归层级，避免把大型 blocks 结构完整展开。 */
const MAX_FIELD_DEPTH = 3

/** 可序列化的字段摘要。 */
type FieldSummary = {
  name?: string
  type: string
  required?: boolean
  localized?: boolean
  hasMany?: boolean
  unique?: boolean
  relationTo?: unknown
  options?: Array<{ label?: string; value: unknown }>
  description?: string
  readOnly?: boolean
  fields?: FieldSummary[]
  blocks?: Array<{ slug: string; fields: FieldSummary[]; labels?: unknown }>
}

/**
 * 判断集合是否应出现在 MCP 工具面中。
 * @param slug 集合 slug
 * @returns 是否暴露
 */
export function isMcpCollectionExposed(slug: string): boolean {
  return MCP_HIDDEN_COLLECTIONS[slug] !== true && !slug.startsWith('payload-')
}

/**
 * 判断集合是否允许通过 MCP 写入。
 * @param slug 集合 slug
 * @returns 是否允许 create/update/delete
 */
export function isMcpCollectionWritable(slug: string): boolean {
  return MCP_WRITE_BLOCKED_COLLECTIONS[slug] !== true
}

/**
 * 读取集合配置；不存在或隐藏时抛出可读错误。
 * @param payload Payload 实例
 * @param slug 集合 slug
 * @returns 集合配置
 */
export function getMcpCollection(payload: Payload, slug: string): CollectionConfig {
  const collection = payload.config.collections.find((item) => item.slug === slug)

  if (!collection || !isMcpCollectionExposed(collection.slug)) {
    throw new Error(`未知或不可用的集合：${slug}`)
  }

  return collection
}

/**
 * 读取全局配置。
 * @param payload Payload 实例
 * @param slug 全局 slug
 * @returns 全局配置
 */
export function getMcpGlobal(payload: Payload, slug: string): GlobalConfig {
  const global = payload.config.globals.find((item) => item.slug === slug)

  if (!global) {
    throw new Error(`未知的全局配置：${slug}`)
  }

  return global
}

/**
 * 把 Payload label 转成可展示文本。
 * @param label 原始 label
 * @returns 文本或 undefined
 */
function readLabel(label: unknown): string | undefined {
  if (typeof label === 'string') {
    return label
  }

  if (label && typeof label === 'object') {
    const values = Object.values(label as Record<string, unknown>)
    const first = values.find((value) => typeof value === 'string')

    return typeof first === 'string' ? first : undefined
  }

  return undefined
}

/**
 * 提取字段选项。
 * @param options 原始 options
 * @returns 精简选项
 */
function summarizeOptions(options: unknown): Array<{ label?: string; value: unknown }> | undefined {
  if (!Array.isArray(options)) {
    return undefined
  }

  return options.map((option) => {
    if (typeof option === 'string') {
      return { value: option }
    }

    if (option && typeof option === 'object') {
      const record = option as Record<string, unknown>

      return {
        label: readLabel(record.label),
        value: record.value,
      }
    }

    return { value: option }
  })
}

/**
 * 递归提取字段结构；只保留工具调用和建模需要的信息。
 * @param field Payload 字段
 * @param depth 当前深度
 * @returns 字段摘要
 */
function summarizeField(field: Field, depth = 0): FieldSummary {
  const record = field as Field & Record<string, unknown>
  const summary: FieldSummary = {
    type: field.type,
  }

  if (typeof record.name === 'string') {
    summary.name = record.name
  }

  if (typeof record.required === 'boolean') {
    summary.required = record.required
  }

  if (typeof record.localized === 'boolean') {
    summary.localized = record.localized
  }

  if (typeof record.hasMany === 'boolean') {
    summary.hasMany = record.hasMany
  }

  if (typeof record.unique === 'boolean') {
    summary.unique = record.unique
  }

  if (record.relationTo != null) {
    summary.relationTo = record.relationTo
  }

  const options = summarizeOptions(record.options)

  if (options) {
    summary.options = options
  }

  if (record.admin && typeof record.admin === 'object') {
    const admin = record.admin as Record<string, unknown>

    if (typeof admin.description === 'string') {
      summary.description = admin.description
    }

    if (admin.readOnly === true) {
      summary.readOnly = true
    }
  }

  if (depth >= MAX_FIELD_DEPTH) {
    return summary
  }

  if (Array.isArray(record.fields)) {
    summary.fields = (record.fields as Field[]).map((child) => summarizeField(child, depth + 1))
  }

  if (Array.isArray(record.blocks)) {
    summary.blocks = (record.blocks as Array<Record<string, unknown>>).map((block) => ({
      slug: String(block.slug ?? ''),
      labels: block.labels,
      fields: Array.isArray(block.fields)
        ? (block.fields as Field[]).map((child) => summarizeField(child, depth + 1))
        : [],
    }))
  }

  return summary
}

/**
 * 判断版本配置是否启用 drafts。
 * Payload 的 versions 可能是 false 或配置对象。
 * @param versions 版本配置
 * @returns 是否启用 drafts
 */
function hasDraftVersions(versions: unknown): boolean {
  if (!versions || typeof versions !== 'object' || !('drafts' in versions)) {
    return false
  }

  return Boolean(versions.drafts)
}

/**
 * 生成集合描述。
 * @param collection 集合配置
 * @param detailed 是否展开字段
 * @returns 可序列化描述
 */
function describeCollection(collection: CollectionConfig, detailed: boolean) {
  const writable = isMcpCollectionWritable(collection.slug)
  const description = {
    slug: collection.slug,
    label: readLabel(collection.labels?.singular) ?? collection.slug,
    operations: writable ? ['find', 'create', 'update', 'delete'] : ['find'],
    ...(hasDraftVersions(collection.versions) ? { drafts: true } : {}),
    ...(detailed
      ? { fields: collection.fields.map((field) => summarizeField(field)) }
      : { fieldCount: collection.fields.length }),
  }

  return description
}

/**
 * 生成全局描述。
 * @param global 全局配置
 * @param detailed 是否展开字段
 * @returns 可序列化描述
 */
function describeGlobal(global: GlobalConfig, detailed: boolean) {
  return {
    slug: global.slug,
    label: readLabel(global.label) ?? global.slug,
    operations: ['find', 'update'],
    ...(hasDraftVersions(global.versions) ? { drafts: true } : {}),
    ...(detailed
      ? { fields: global.fields.map((field) => summarizeField(field)) }
      : { fieldCount: global.fields.length }),
  }
}

/**
 * 生成 MCP 可读的 CMS 结构。
 * @param payload Payload 实例
 * @param target 目标类型
 * @param slug 指定集合/全局
 * @returns 结构描述
 */
export function describeCms(
  payload: Payload,
  target?: 'all' | 'collection' | 'global',
  slug?: string,
) {
  const wantCollection = target !== 'global'
  const wantGlobal = target !== 'collection'

  return {
    collections: wantCollection
      ? payload.config.collections
          .filter((collection) => isMcpCollectionExposed(collection.slug))
          .filter((collection) => !slug || collection.slug === slug)
          .map((collection) => describeCollection(collection, Boolean(slug)))
      : [],
    globals: wantGlobal
      ? payload.config.globals
          .filter((global) => !slug || global.slug === slug)
          .map((global) => describeGlobal(global, Boolean(slug)))
      : [],
  }
}
