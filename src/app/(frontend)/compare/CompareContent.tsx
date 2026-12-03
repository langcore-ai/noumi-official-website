'use client'

import { useEffect, useRef } from 'react'

const compareScript: string = '/compare-pages/v3.js'

export function CompareContent({ html, isDetail }: { html: string; isDetail: boolean }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    void import(/* webpackIgnore: true */ compareScript)
      .then(({ mountCompare }) => {
        if (root.isConnected) mountCompare(root)
      })
      .catch((error: unknown) => console.error('Could not load comparison controls', error))
  }, [])

  return (
    <main
      id="main"
      ref={ref}
      className={isDetail ? 'ed-page' : 'ed-page ed-overview'}
      dangerouslySetInnerHTML={{
        __html: html.replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"'),
      }}
    />
  )
}
