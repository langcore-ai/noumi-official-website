import { guideUpdate } from '@/lib/site/guide-updates'
import { renderMarkdownToHtml } from '@/lib/site/markdown'
import './guide-update.css'

export function GuideUpdate({ path, slot }: { path: string; slot: string }) {
  const update = guideUpdate(path)
  if (!update || update.slot !== slot) return null

  if (update.anchor) {
    return (
      <section className="guide-update" aria-labelledby={update.anchor}>
        <h2 id={update.anchor}>{update.title}</h2>
        <div dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(update.body) }} />
      </section>
    )
  }

  return (
    <div className="guide-update">
      <h3>{update.title}</h3>
      <div dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(update.body) }} />
    </div>
  )
}
