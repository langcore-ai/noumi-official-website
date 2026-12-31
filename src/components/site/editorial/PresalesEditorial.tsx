import { presalesEditorialHtml, type PresalesEditorial as EditorialContent } from '@/lib/site/presales-page-editorial'
import { CopyDiagramSource } from './CopyDiagramSource'
import './presales-editorial.css'

export function PresalesEditorial({ entry, level }: { entry: EditorialContent; level?: 2 | 3 }) {
  return (
    <div className="presales-editorial-block">
      <div dangerouslySetInnerHTML={{ __html: presalesEditorialHtml(entry, level) }} />
      {entry.diagrams && (
        <div className="presales-editorial-diagrams">
          {entry.diagrams.map(({ title, image, code }) => (
            <figure key={title}>
              <img src={image} alt={title + ' rendered in Mermaid Live Editor'} loading="lazy" />
              <figcaption>{title}</figcaption>
              <details>
                <summary>View Mermaid source</summary>
                <CopyDiagramSource code={code} />
                <pre><code>{code}</code></pre>
              </details>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
