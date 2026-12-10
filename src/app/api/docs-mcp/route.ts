import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'

import {
  mcpJsonRpcError,
  mcpMethodNotAllowed,
  mcpOptionsResponse,
  resolveRequestOrigin,
  withMcpCors,
  withMcpResponseHeaders,
} from '@/lib/mcp/http'
import { createNoumiDocsMcpServer } from '@/lib/docs-mcp/server'

/** MCP 端点必须每次走运行时绑定，不能参与静态生成。 */
export const dynamic = 'force-dynamic'

/** 与 transport 的 4 MiB 请求上限一致。 */
const MAX_MCP_BODY_BYTES = 4 * 1024 * 1024

/**
 * Noumi 文档 MCP 端点（只读）。
 *
 * 与官网 CMS MCP `/api/mcp` 完全独立：不认证、不读写 Payload，只把
 * search_document 转发到 docs.noumi.uk 的文档检索端点。
 *
 * @param request 当前请求
 * @returns MCP JSON-RPC 响应
 */
export async function POST(request: Request): Promise<Response> {
  const origin = resolveRequestOrigin(request)
  if (!origin.allowed) return mcpJsonRpcError(403, -32000, 'Origin not allowed.')

  try {
    const server = createNoumiDocsMcpServer()
    const transport = new WebStandardStreamableHTTPServerTransport({
      enableJsonResponse: true,
      maxRequestBodySize: MAX_MCP_BODY_BYTES,
    })

    await server.connect(transport)
    const response = await transport.handleRequest(request)
    return withMcpCors(withMcpResponseHeaders(response), origin.origin)
  } catch (error) {
    console.error('[docs-mcp] request failed', error)
    return withMcpCors(mcpJsonRpcError(500, -32603, 'Internal error.'), origin.origin)
  }
}

/** 无状态服务不提供 GET SSE。 */
export function GET(request: Request): Response {
  const origin = resolveRequestOrigin(request)
  if (!origin.allowed) return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  return withMcpCors(mcpMethodNotAllowed(), origin.origin)
}

/** 无状态服务没有 DELETE session。 */
export function DELETE(request: Request): Response {
  const origin = resolveRequestOrigin(request)
  if (!origin.allowed) return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  return withMcpCors(mcpMethodNotAllowed(), origin.origin)
}

/** CORS 预检。 */
export function OPTIONS(request: Request): Response {
  const origin = resolveRequestOrigin(request)
  if (!origin.allowed) return mcpJsonRpcError(403, -32000, 'Origin not allowed.')
  return mcpOptionsResponse(origin.origin)
}
