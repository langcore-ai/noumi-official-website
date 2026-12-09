/** 永远不应返回给 MCP 客户端的字段名。 */
export const MCP_SENSITIVE_FIELD_NAMES: Record<string, true> = {
  apiKey: true,
  apiKeyIndex: true,
  enableAPIKey: true,
  hash: true,
  loginAttempts: true,
  lockUntil: true,
  password: true,
  passwordConfirm: true,
  resetPasswordExpiration: true,
  resetPasswordToken: true,
  salt: true,
  sessions: true,
}

/** 允许递归的最大深度，避免异常对象导致栈溢出。 */
const MAX_SANITIZE_DEPTH = 12

/**
 * 递归移除 Payload 文档中的凭据/认证字段。
 * 不修改原对象，避免影响 Local API 后续 hooks。
 * @param value 原始值
 * @param depth 当前深度
 * @returns 脱敏后的值
 */
export function sanitizeMcpValue(value: unknown, depth = 0): unknown {
  if (depth > MAX_SANITIZE_DEPTH) {
    return '[max-depth]'
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeMcpValue(item, depth + 1))
  }

  if (!value || typeof value !== 'object') {
    return value
  }

  const output: Record<string, unknown> = {}

  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (MCP_SENSITIVE_FIELD_NAMES[key] === true) {
      continue
    }

    output[key] = sanitizeMcpValue(item, depth + 1)
  }

  return output
}
