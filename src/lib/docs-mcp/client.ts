/**
 * 文档 MCP 客户端。
 *
 * 官网文档 MCP 与官网 CMS MCP（/api/mcp）是两个独立端点：这里只做只读文档
 * 检索，把请求转发到 docs.noumi.uk 的 search_document，不读写 Payload。
 */

export interface DocsSearchArgs {
  query: string
  limit?: number
  section?: string
}

export interface DocsSearchResult {
  text: string
  isError: boolean
}

export const DEFAULT_DOCS_MCP_URL = 'https://docs.noumi.uk/mcp'

/** 文档 MCP 调用超时；上游已有 8 秒检索超时，这里留出网络余量。 */
const DEFAULT_TIMEOUT_MS = 12_000

/**
 * 解析 JSON-RPC 响应体。文档 MCP 在 JSON 模式下返回 JSON；遇到 SSE 时取
 * 最后一条 data 事件。
 */
function parseJsonRpcBody(body: string, contentType: string): unknown {
  const trimmed = body.trim()
  if (!trimmed) throw new Error('Empty MCP response.')

  if (contentType.includes('text/event-stream') || trimmed.startsWith('event:')) {
    const data = trimmed
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .filter(Boolean)
      .at(-1)
    if (!data) throw new Error('Empty MCP event stream.')
    return JSON.parse(data)
  }

  return JSON.parse(trimmed)
}

/** 从 JSON-RPC 响应中提取 MCP tool 结果。 */
function readToolResult(payload: unknown): DocsSearchResult {
  const record = payload as {
    error?: { message?: string }
    result?: {
      content?: Array<{ type?: string; text?: string }>
      isError?: boolean
    }
  }

  if (record.error) {
    throw new Error(record.error.message || 'Docs MCP returned an error.')
  }

  const content = record.result?.content ?? []
  const text = content
    .filter((item) => item.type === 'text' && typeof item.text === 'string')
    .map((item) => item.text)
    .join('\n')

  if (!text) throw new Error('Docs MCP returned no text content.')
  return { text, isError: record.result?.isError === true }
}

/**
 * 调用文档 MCP 的 search_document。
 *
 * @param args 检索参数
 * @param url 文档 MCP 地址
 * @returns 上游文本结果
 */
export async function callDocsSearch(
  args: DocsSearchArgs,
  url = process.env.NOUMI_DOCS_MCP_URL?.trim() || DEFAULT_DOCS_MCP_URL,
): Promise<DocsSearchResult> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'search_document', arguments: args },
    }),
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Docs MCP request failed with HTTP ${response.status}.`)
  }

  const body = await response.text()
  return readToolResult(parseJsonRpcBody(body, response.headers.get('content-type') ?? ''))
}
