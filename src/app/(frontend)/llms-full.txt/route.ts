import { buildLlmsResponse } from '@/lib/site/llms'

/** 内容来自 CMS，不能在构建期静态化。 */
export const dynamic = 'force-dynamic'

/**
 * 提供 /llms-full.txt：包含完整正文的全量清单。
 * @returns 纯文本响应
 */
export async function GET(): Promise<Response> {
  return buildLlmsResponse('fullContent')
}
