import { buildLlmsResponse } from '@/lib/site/llms'

/** 内容来自 CMS，不能在构建期静态化。 */
export const dynamic = 'force-dynamic'

/**
 * 提供 /llms.txt：面向 AI 搜索的站点清单。
 * @returns 纯文本响应
 */
export async function GET(): Promise<Response> {
  return buildLlmsResponse('content')
}
