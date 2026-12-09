import { APIError } from 'payload'

import { McpAuthError } from './auth'

/** 单次工具结果的最大文本体积；超出时提示模型缩小 select。 */
export const MAX_TOOL_RESULT_BYTES = 256 * 1024

/** 业务工具错误；会被转换成 MCP 的 isError 结果，而不是 HTTP 500。 */
export class McpToolError extends Error {
  readonly code: string
  readonly details?: unknown

  constructor(code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'McpToolError'
    this.code = code
    this.details = details
  }
}

/** MCP 工具返回结构（SDK 兼容的最小子集）。 */
export type McpToolResult = {
  content: Array<{ type: 'text'; text: string }>
  isError?: boolean
  structuredContent?: Record<string, unknown>
}

/**
 * 安全序列化：处理 Date、BigInt 以及不可序列化值。
 * @param value 原始值
 * @returns JSON 文本
 */
function stringifyValue(value: unknown): string {
  return JSON.stringify(
    value,
    (_key, item) => {
      if (typeof item === 'bigint') {
        return item.toString()
      }

      if (item instanceof Date) {
        return item.toISOString()
      }

      return item
    },
    2,
  )
}

/**
 * 构建成功结果。
 * @param value 可序列化数据
 * @returns MCP 工具结果
 */
export function mcpTextResult(value: unknown): McpToolResult {
  const text = stringifyValue(value)

  if (Buffer.byteLength(text, 'utf8') <= MAX_TOOL_RESULT_BYTES) {
    return {
      content: [{ type: 'text', text }],
      ...(value && typeof value === 'object' && !Array.isArray(value)
        ? { structuredContent: value as Record<string, unknown> }
        : {}),
    }
  }

  return {
    content: [
      {
        type: 'text',
        text: stringifyValue({
          truncated: true,
          message: '结果超过 256 KiB。请使用 select 缩小字段范围，或降低 limit。',
          sample: text.slice(0, MAX_TOOL_RESULT_BYTES),
        }),
      },
    ],
    isError: true,
  }
}

/**
 * 从 Payload/API 错误中提取可展示信息。
 * @param error 原始错误
 * @returns 错误码与信息
 */
function describeToolError(error: unknown): { code: string; message: string; details?: unknown } {
  if (error instanceof McpToolError) {
    return { code: error.code, message: error.message, details: error.details }
  }

  if (error instanceof McpAuthError) {
    return { code: error.code, message: error.message }
  }

  if (error instanceof APIError) {
    return {
      code: `payload_${error.status || 500}`,
      message: error.message,
      details: error.data,
    }
  }

  if (error instanceof Error) {
    return { code: 'tool_error', message: error.message }
  }

  return { code: 'tool_error', message: '未知工具错误。' }
}

/**
 * 构建失败结果。错误信息保留给模型排障，但不返回堆栈。
 * @param error 原始错误
 * @returns MCP 工具结果
 */
export function mcpErrorResult(error: unknown): McpToolResult {
  const described = describeToolError(error)

  return {
    content: [
      {
        type: 'text',
        text: stringifyValue({
          error: described.code,
          message: described.message,
          ...(described.details == null ? {} : { details: described.details }),
        }),
      },
    ],
    isError: true,
  }
}

/**
 * 包装工具执行，统一错误格式。
 * @param handler 工具实现
 * @returns 工具回调
 */
export function runMcpTool<TArgs>(
  handler: (args: TArgs) => Promise<unknown> | unknown,
): (args: TArgs) => Promise<McpToolResult> {
  return async (args: TArgs) => {
    try {
      return mcpTextResult(await handler(args))
    } catch (error) {
      return mcpErrorResult(error)
    }
  }
}
