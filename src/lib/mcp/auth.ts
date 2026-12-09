import type { Payload } from 'payload'

import { getUserRoles, hasAnyCmsRole, type CmsUserRole } from '@/access/cms'
import { getSitePayloadClient } from '@/lib/site/payload-client'
import type { User } from '@/payload-types'

import { normalizeMcpScopes, type McpScope } from '@/collections/McpApiKeys'

/** MCP API Key 集合 slug，与 payload.config.ts 中的配置保持一致。 */
export const MCP_API_KEY_COLLECTION = 'mcp-api-keys'

/** 认证成功后传给工具层的上下文。 */
export type McpAuthContext = {
  /** Payload 实例，工具直接走 Local API。 */
  payload: Payload
  /** Key 绑定的真实后台用户；不是 Key 文档本身。 */
  user: User & { collection: 'users'; _strategy?: string }
  /** Key 元数据；不包含 token。 */
  key: {
    id: number | string
    label: null | string
    scopes: McpScope[]
    expiresAt: null | string
  }
}

/** 认证或授权失败；route 会把它映射为 HTTP 401/403。 */
export class McpAuthError extends Error {
  readonly code: string
  readonly status: 401 | 403

  constructor(status: 401 | 403, code: string, message: string) {
    super(message)
    this.name = 'McpAuthError'
    this.status = status
    this.code = code
  }
}

/** API Key 文档在认证后的最小结构。 */
type McpApiKeyDocument = {
  id: number | string
  collection?: string
  label?: null | string
  scopes?: unknown
  enabled?: boolean | null
  expiresAt?: null | string
  lastUsedAt?: null | string
  user?: unknown
}

/** 最近使用时间的刷新间隔，避免每个工具调用都写 D1。 */
const LAST_USED_REFRESH_INTERVAL_MS = 5 * 60 * 1000

/**
 * 从 Authorization 头读取 Bearer token。
 * @param request 当前请求
 * @returns token；格式不合法时返回 null
 */
function readBearerToken(request: Request): null | string {
  const authorization = request.headers.get('authorization')?.trim() || ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  const token = match?.[1]?.trim() || ''

  // Payload API Key 是短随机串；过长的值直接拒绝，避免无意义的 HMAC 查询。
  return token && token.length <= 2048 ? token : null
}

/**
 * 判断值是否是已填充的用户对象。
 * @param value Payload 关系值
 * @returns 是否为用户对象
 */
function isUserDocument(value: unknown): value is User {
  return Boolean(value && typeof value === 'object' && 'id' in value)
}

/**
 * 解析 Key 绑定的用户。
 * @param payload Payload 实例
 * @param related Key.user 关系值
 * @returns 用户文档
 */
async function resolveKeyUser(payload: Payload, related: unknown): Promise<User> {
  if (isUserDocument(related)) {
    return related
  }

  const userID = typeof related === 'number' || typeof related === 'string' ? related : null

  if (userID == null) {
    throw new McpAuthError(401, 'invalid_key_user', 'MCP API Key 未绑定有效用户。')
  }

  try {
    return await payload.findByID({
      collection: 'users',
      id: userID,
      depth: 1,
      overrideAccess: true,
    })
  } catch {
    throw new McpAuthError(401, 'invalid_key_user', 'MCP API Key 绑定的用户不存在。')
  }
}

/**
 * 节流刷新 Key 的 lastUsedAt。
 * 失败不影响本次请求，避免日志写入问题阻断正常工具调用。
 * @param payload Payload 实例
 * @param key Key 文档
 */
async function touchMcpApiKey(payload: Payload, key: McpApiKeyDocument): Promise<void> {
  const lastUsedAt = key.lastUsedAt ? Date.parse(key.lastUsedAt) : Number.NaN
  const now = Date.now()

  if (Number.isFinite(lastUsedAt) && now - lastUsedAt < LAST_USED_REFRESH_INTERVAL_MS) {
    return
  }

  try {
    await payload.update({
      collection: MCP_API_KEY_COLLECTION,
      id: key.id,
      data: { lastUsedAt: new Date(now).toISOString() },
      depth: 0,
      overrideAccess: true,
    })
  } catch (error) {
    payload.logger.warn({
      err: error,
      msg: '[mcp] failed to update API key lastUsedAt',
    })
  }
}

/**
 * 认证 MCP 请求。
 *
 * 客户端发 `Authorization: Bearer <key>`；服务端转换为 Payload 的
 * `mcp-api-keys API-Key <key>` 策略，拿到 Key 后再解析绑定用户。
 * Key 的 scope 是权限上限，用户角色/字段 access 仍然生效。
 *
 * @param request 当前 HTTP 请求
 * @returns 认证上下文
 */
export async function authenticateMcpRequest(request: Request): Promise<McpAuthContext> {
  const token = readBearerToken(request)

  if (!token) {
    throw new McpAuthError(401, 'missing_bearer_token', '缺少 Bearer API Key。')
  }

  const payload = await getSitePayloadClient()
  const headers = new Headers({
    authorization: `${MCP_API_KEY_COLLECTION} API-Key ${token}`,
  })

  let keyDocument: McpApiKeyDocument | null = null

  try {
    const result = await payload.auth({ headers })
    keyDocument = (result.user as unknown as McpApiKeyDocument | null) ?? null
  } catch {
    throw new McpAuthError(401, 'invalid_api_key', 'API Key 无效。')
  }

  if (!keyDocument || keyDocument.collection !== MCP_API_KEY_COLLECTION) {
    throw new McpAuthError(401, 'invalid_api_key', 'API Key 无效。')
  }

  if (keyDocument.enabled === false) {
    throw new McpAuthError(401, 'disabled_api_key', 'API Key 已被禁用。')
  }

  if (keyDocument.expiresAt) {
    const expiresAt = Date.parse(keyDocument.expiresAt)

    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      throw new McpAuthError(401, 'expired_api_key', 'API Key 已过期。')
    }
  }

  const user = await resolveKeyUser(payload, keyDocument.user)
  const roles = getUserRoles(user)

  if (roles.length === 0) {
    throw new McpAuthError(403, 'user_without_roles', 'API Key 绑定的用户没有可用后台角色。')
  }

  const scopedUser = {
    ...user,
    collection: 'users' as const,
    _strategy: 'mcp-api-key',
  }

  await touchMcpApiKey(payload, keyDocument)

  return {
    payload,
    user: scopedUser,
    key: {
      id: keyDocument.id,
      label: keyDocument.label ?? null,
      scopes: normalizeMcpScopes(keyDocument.scopes),
      expiresAt: keyDocument.expiresAt ?? null,
    },
  }
}

/**
 * 检查 Key 是否具备某一项 scope。
 * @param auth 认证上下文
 * @param scope 目标能力
 * @returns 是否具备
 */
export function hasMcpScope(auth: McpAuthContext, scope: McpScope): boolean {
  return auth.key.scopes.includes(scope)
}

/**
 * 要求 Key 至少具备一个目标 scope，否则抛出 403。
 * 这里只检查 Key 的能力上限；真正的资源权限由 Payload access 再检查一次。
 * @param auth 认证上下文
 * @param scopes 允许的能力列表
 */
export function assertMcpScopes(auth: McpAuthContext, scopes: readonly McpScope[]): void {
  if (scopes.some((scope) => hasMcpScope(auth, scope))) {
    return
  }

  throw new McpAuthError(
    403,
    'insufficient_mcp_scope',
    `当前 MCP API Key 缺少权限：${scopes.join(' 或 ')}。`,
  )
}

/**
 * 要求用户具备任一 CMS 角色，否则抛出 403。
 * @param auth 认证上下文
 * @param roles 允许的角色列表
 */
export function assertCmsRoles(auth: McpAuthContext, roles: readonly CmsUserRole[]): void {
  if (hasAnyCmsRole(auth.user, roles)) {
    return
  }

  throw new McpAuthError(403, 'insufficient_cms_role', '当前用户角色不允许执行该操作。')
}
