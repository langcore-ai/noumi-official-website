'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { OFFICIAL_PRODUCT_AUTH_URL } from '@/lib/site/official-site'
import styles from './reading-prompt.module.css'

const blogBody = [
  '.blog-legacy .post-body',
  '.tpText > .blog-prose',
  '.blog-article-body',
  '.blog-article-sections',
  '.blog-legacy article',
  '.blog-legacy main',
]

const summaryRequest = 'Summarize this page and list the most useful takeaways for my work.'
const closingHeading = /^(conclusion|final thoughts|wrapping up|summary|takeaways)(?:\b|:)/i

export function ReadingPrompt({ pathname, kind }: {
  pathname: string
  kind: 'article' | 'resource' | 'use case'
}) {
  const [visible, setVisible] = useState(false)
  const [manualCopy, setManualCopy] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const instructions = useId()
  const defaultQuestion = `What insights does this ${kind} offer?`

  useEffect(() => {
    const selectors = kind === 'article' ? blogBody : ['[data-reading-prompt-body]']
    const body = selectors.map(selector => document.querySelector<HTMLElement>(selector)).find(Boolean)
    const bar = form.current
    if (!body || !bar) return

    const column = body.querySelector<HTMLElement>(
      ':scope.blog-article-body > :is(p, h2, h3), :scope.blog-article-sections .post-wrap--section',
    ) ?? body
    const closing = [...body.querySelectorAll('h2')].slice(-2)
      .find(heading => closingHeading.test(heading.textContent?.trim() ?? ''))
    const header = kind === 'article' ? body.closest('article')?.querySelector('header') : null
    let lastY = Math.max(0, window.scrollY)
    let downward = false
    let frame = 0

    function measure() {
      frame = 0
      if (!body || !bar) return
      const y = Math.max(0, window.scrollY)
      if (Math.abs(y - lastY) >= 6) {
        downward = y > lastY
        lastY = y
      }

      const viewport = window.innerHeight
      const bounds = body.getBoundingClientRect()
      const readingEnd = closing?.getBoundingClientRect().top ?? bounds.bottom
      const atPageEnd = document.documentElement.scrollHeight - y - viewport < 100
      const inReadingZone = y >= viewport * 0.7 &&
        (header?.getBoundingClientRect().bottom ?? 0) <= 0 &&
        bounds.top < viewport * 0.64 &&
        readingEnd > viewport * 0.43
      if (!downward || !inReadingZone || atPageEnd) {
        setVisible(false)
        return
      }

      const content = column.getBoundingClientRect()
      const left = Math.max(8, content.left)
      const right = Math.min(document.documentElement.clientWidth - 8, content.right)
      bar.style.setProperty('--prompt-center', `${(left + right) / 2}px`)
      bar.style.setProperty('--prompt-width', `${Math.max(0, right - left)}px`)
      setVisible(right > left)
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    const layout = new ResizeObserver(schedule)
    layout.observe(body)
    if (column !== body) layout.observe(column)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      layout.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.cancelAnimationFrame(frame)
    }
  }, [kind, pathname])

  async function copyAndOpen(prompt: string) {
    const title = document.querySelector('main h1, .blog-article h1, .blog-legacy h1')?.textContent?.trim() ||
      document.title
    const pageUrl = new URL(pathname, 'https://noumi.ai').href
    const label = kind === 'article' ? 'Article' : kind === 'resource' ? 'Resource' : 'Use case'
    const context = `${prompt}\n\n${label}: ${title}\n${pageUrl}`
    try {
      await navigator.clipboard.writeText(context)
    } catch {
      const active = document.activeElement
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
        // Clipboard access may be restricted.
      } finally {
        fallback.remove()
      }
      if (!copied) {
        setManualCopy(context)
        if (active instanceof HTMLElement) active.focus({ preventScroll: true })
        return
      }
    }
    window.location.assign(OFFICIAL_PRODUCT_AUTH_URL)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void copyAndOpen(input.current?.value.trim() || defaultQuestion)
  }

  return (
    <form ref={form} data-reading-prompt={kind} className={styles.bar} hidden={!visible}
      onSubmit={submit} aria-label={`Ask Noumi about this ${kind}`} aria-describedby={instructions}>
      <span className={styles.srOnly} id={instructions}>
        The selected prompt and page link are copied before Noumi opens.
      </span>
      <input ref={input} type="text" aria-label={`Your question about this ${kind}`}
        defaultValue={defaultQuestion} maxLength={2000} onChange={() => setManualCopy('')} />
      <button type="submit" className={styles.ask} title="Copy question and open Noumi">
        Ask Noumi
      </button>
      <button type="button" className={styles.summary} aria-label="Summarize in Noumi"
        title="Copy summary prompt and open Noumi" onClick={() => void copyAndOpen(summaryRequest)}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <path d="M4 5.5h12M4 10h12M4 14.5h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>Summarize</span>
      </button>
      {manualCopy && (
        <div className={styles.manual}>
          <p role="status">Copy this prompt, then <a href={OFFICIAL_PRODUCT_AUTH_URL}>open Noumi</a>.</p>
          <textarea aria-label="Prompt and page link to copy" readOnly value={manualCopy} />
        </div>
      )}
    </form>
  )
}
