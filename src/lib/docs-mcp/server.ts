import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { callDocsSearch } from './client'

/** 客户端在 initialize 中看到的服务名。 */
export const DOCS_MCP_SERVER_NAME = 'noumi-docs'

const DOCS_MCP_INSTRUCTIONS = [
  'Noumi 帮助文档检索端点（只读）。',
  '使用 search_document 查询当前已发布的 Noumi 产品文档。',
  '该端点与官网 CMS 管理 MCP（/api/mcp）无关，不提供任何内容修改能力。',
].join('\n')

const searchInput = {
  query: z
    .string()
    .min(1)
    .max(2_000)
    .describe('Natural-language question or keywords to search the Noumi documentation for.'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .describe('Maximum number of passages to return. Defaults to 5.'),
  section: z
    .string()
    .optional()
    .describe('Optional section filter, for example getting-started, faq, or integrations.'),
}

/** 每个请求创建独立 server，保持无状态。 */
export function createNoumiDocsMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: DOCS_MCP_SERVER_NAME,
      version: process.env.NEXT_PUBLIC_BUILD_REVISION || 'dev',
    },
    {
      capabilities: { tools: {} },
      instructions: DOCS_MCP_INSTRUCTIONS,
    },
  )

  server.registerTool(
    'search_document',
    {
      title: 'Search Noumi documentation',
      description:
        'Search the current Noumi help documentation. Returns the most relevant published passages with absolute links.',
      inputSchema: searchInput,
    },
    async (args) => {
      try {
        const result = await callDocsSearch(args)
        return {
          content: [{ type: 'text', text: result.text }],
          isError: result.isError,
        }
      } catch (error) {
        console.error('[docs-mcp] search failed', error)
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                error: 'search_failed',
                message: 'The documentation search is temporarily unavailable.',
              }),
            },
          ],
          isError: true,
        }
      }
    },
  )

  return server
}
