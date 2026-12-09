import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'

import { authenticateMcpRequest, McpAuthError } from '@/lib/mcp/auth'
import {
  mcpJsonRpcError,
  mcpMethodNotAllowed,
  mcpOptionsResponse,
  mcpUnauthorized,
  resolveRequestOrigin,
  withMcpCors,
  withMcpResponseHeaders,
} from '@/lib/mcp/http'
import { createNoumiMcpServer } from '@/lib/mcp/server'

/** MCP 端点必须每次走运行时绑定，不能参与静态生成。 */
export const dynamic = 'force-dynamic'

/** 与 transport 的 4 MiB 请求上限一致。 */
const MAX_MCP_BODY_BYTES = 4 * 1024 * 1024

/**
 * MCP Streamable HTTP 端点。
 *
 * 无状态实现：每个 POST 创建独立 transport/server，不依赖 session 或长连接。
 * 认证通过 Payload 的 mcp-api-keys API Key 完成；Key scope 与用户角色双重校验。
 *
 * @param request 当前请求
 * @returns MCP JSON-RPC 响应
 */
export async function POST(request: Request): Promise<Response> {
  const origin = resolveRequestOrigin(request)

  if (!origin.allowed) {
    return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  }

  try {
    const auth = await authenticateMcpRequest(request)
    const server = createNoumiMcpServer(auth)
    const transport = new WebStandardStreamableHTTPServerTransport({
      enableJsonResponse: true,
      maxRequestBodySize: MAX_MCP_BODY_BYTES,
    })

    await server.connect(transport)

    const response = await transport.handleRequest(request)

    return withMcpCors(withMcpResponseHeaders(response), origin.origin)
  } catch (error) {
    if (error instanceof McpAuthError) {
      return error.status === 401
        ? withMcpCors(mcpUnauthorized(error.message), origin.origin)
        : withMcpCors(mcpJsonRpcError(403, -32003, error.message), origin.origin)
    }

    // 不记录请求体或 Authorization；只记录服务端异常。
    console.error('[mcp] request failed', error)

    return withMcpCors(mcpJsonRpcError(500, -32603, 'Internal error.'), origin.origin)
  }
}

/**
 * 无状态服务不提供 GET SSE。
 * @param request 当前请求
 * @returns 405
 */
export function GET(request: Request): Response {
  const origin = resolveRequestOrigin(request)

  if (!origin.allowed) {
    return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  }

  return withMcpCors(mcpMethodNotAllowed(), origin.origin)
}

/**
 * 无状态服务没有 DELETE session。
 * @param request 当前请求
 * @returns 405
 */
export function DELETE(request: Request): Response {
  const origin = resolveRequestOrigin(request)

  if (!origin.allowed) {
    return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  }

  return withMcpCors(mcpMethodNotAllowed(), origin.origin)
}

/**
 * CORS 预检。
 * @param request 当前请求
 * @returns 204 或 403
 */
export function OPTIONS(request: Request): Response {
  const origin = resolveRequestOrigin(request)

  if (!origin.allowed) {
    return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  }

  return mcpOptionsResponse(origin.origin)
}
