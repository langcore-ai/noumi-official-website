import { guideUpdate } from '@/lib/site/guide-updates'
import { renderMarkdownToHtml } from '@/lib/site/markdown'
import './guide-update.css'

export function GuideUpdate({ path, slot }: { path: string; slot: string }) {
  const update = guideUpdate(path)
  if (!update || update.slot !== slot) return null

  return (
    <div className="guide-update">
      <h3>{update.title}</h3>
      <div dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(update.body) }} />
    </div>
  )
}
