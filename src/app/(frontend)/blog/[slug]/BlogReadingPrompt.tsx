'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import styles from './blog-reading-prompt.module.css'

const bodySelector = [
  '.tpText > .blog-prose',
  '.blog-article-body',
  '.blog-article-sections',
  '.blog-legacy article',
  '.blog-legacy main',
].join(', ')

const defaultQuestion = 'How can I use this in my work?'

const closingHeading = /^(conclusion|final thoughts|wrapping up|summary|takeaways)(?:\b|:)/i

export function BlogReadingPrompt({
  articleUrl,
  productUrl,
}: {
  articleUrl: string
  productUrl: string
}) {
  const [show, setShow] = useState(false)
  const [manualCopy, setManualCopy] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const content =
      document.querySelector<HTMLElement>('.blog-legacy .post-body') ??
      document.querySelector<HTMLElement>(bodySelector) ??
      document.querySelector<HTMLElement>('.blog-legacy')
    const bar = form.current
    if (!content || !bar) return

    const column =
      content.querySelector<HTMLElement>(
        ':scope.blog-article-body > :is(p, h2, h3), :scope.blog-article-sections .post-wrap--section',
      ) ?? content

    const closing = [...content.querySelectorAll('h2')].slice(-2).find((heading) =>
      closingHeading.test(heading.textContent?.trim() ?? ''),
    )
    const header = content.closest('article')?.querySelector('header')
    const readingContent = content
    const promptBar = bar
    let lastY = Math.max(0, window.scrollY)
    let downward = false
    let frame = 0

    function measure() {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const distance = y - lastY
      if (Math.abs(distance) >= 6) {
        downward = distance > 0
        lastY = y
      }
      const viewport = window.innerHeight
      const bounds = readingContent.getBoundingClientRect()
      const closingTop = closing?.getBoundingClientRect().top ?? bounds.bottom
      const inReadingZone =
        y >= viewport * 0.75 &&
        (header?.getBoundingClientRect().bottom ?? 0) <= 0 &&
        bounds.top < viewport * 0.35 &&
        Math.min(bounds.bottom, closingTop) > viewport - 72
      if (!inReadingZone || !downward) {
        setShow(false)
        return
      }

      const columnBounds = column === readingContent ? bounds : column.getBoundingClientRect()
      const viewportWidth = document.documentElement.clientWidth
      const gutter = 8
      const width = Math.min(320, Math.max(0, viewportWidth - gutter * 2))
      const right = Math.max(gutter + width, Math.min(columnBounds.right, viewportWidth - gutter))
      promptBar.style.left = `${right - width}px`
      promptBar.style.width = `${width}px`
      setShow(width > 0)
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    const layout = new ResizeObserver(schedule)
    layout.observe(column)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      layout.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = input.current
    if (!field) return

    const heading = document.querySelector('.blog-article h1, .blog-legacy h1')
    const title = heading?.textContent?.trim() || document.title
    const question = field.value.trim() || defaultQuestion
    const context = `${question}\n\nArticle: ${title}\n${articleUrl}`

    try {
      await navigator.clipboard.writeText(context)
    } catch {
      const fallback = document.createElement('textarea')
      fallback.value = context
      fallback.readOnly = true
      fallback.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none'
      document.body.appendChild(fallback)
      let copied = false
      try {
        fallback.focus({ preventScroll: true })
        fallback.select()
        copied = document.execCommand('copy')
      } catch {
        // Clipboard access may be restricted by the browser.
      } finally {
        fallback.remove()
      }
      if (!copied) {
        setManualCopy(context)
        return
      }
    }
    window.location.assign(productUrl)
  }

  return (
    <form ref={form} className={styles.bar} hidden={!show} onSubmit={submit} aria-label="Start in Noumi">
      <input
        ref={input}
        type="text"
        aria-label="Your question about the article"
        defaultValue={defaultQuestion}
        maxLength={2000}
        onChange={() => setManualCopy('')}
      />
      <button type="submit">
        Copy &amp; open
      </button>
      {manualCopy && (
        <div className={styles.manual}>
          <p role="status">
            Copy the question and link, then <a href={productUrl}>open Noumi</a>.
          </p>
          <textarea aria-label="Question and article to copy" readOnly value={manualCopy} />
        </div>
      )}
    </form>
  )
}
