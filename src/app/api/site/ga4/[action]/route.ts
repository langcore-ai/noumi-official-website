import { getPayload } from 'payload'
import config from '@payload-config'
import { handleGa4 } from '@/lib/ga4/handler'
export const dynamic = 'force-dynamic'
async function handle(request: Request, context: { params: Promise<{ action: string }> }) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  // MCP API Key 也是 auth collection；GA4 只允许真实后台用户。
  const cmsUser = user && 'roles' in user ? user : null
  return handleGa4(request, (await context.params).action, cmsUser)
}
export { handle as GET, handle as POST }
