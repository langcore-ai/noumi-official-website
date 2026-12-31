'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './detail-reading.module.css'

export type ReadingSection = { id: string; label: string }

export function ReadingContents({ sections }: { sections: readonly ReadingSection[] }) {
  const [active, setActive] = useState<string>()
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id))
    let frame = 0
    function update() {
      frame = 0
      const header = document.querySelector('.site-header')
      const offset = (header?.getBoundingClientRect().bottom ?? 70) + 42
      let current: string | undefined
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= offset) current = target.id
      }
      setActive(current)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [sections])

  const links = (
    <ul className={styles.links}>
      {sections.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={active === id ? 'location' : undefined}
            onClick={() => { if (menu.current) menu.current.open = false }}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
  return (
    <nav className={styles.contents} aria-label="On this page">
      <div className={styles.desktopContents}>
        <p>On this page</p>
        {links}
      </div>
      <details className={styles.mobileContents} ref={menu}>
        <summary>On this page</summary>
        {links}
      </details>
    </nav>
  )
}
