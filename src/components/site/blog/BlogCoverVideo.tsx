'use client'

import { useEffect, useRef } from 'react'

type BlogCoverVideoProps = {
  src: string
  poster: string
  width: number
  height: number
  label?: string
}

/** Muted looping cover: poster first, MP4 fetched only when the card nears the viewport. */
export function BlogCoverVideo({ src, poster, width, height, label }: BlogCoverVideoProps) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const node = video.current
    if (!node) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) {
      node.src = src
      node.play().catch(() => {})
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!node.src) node.src = src
            node.play().catch(() => {})
          } else {
            node.pause()
          }
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [src])

  return (
    <video
      ref={video}
      aria-label={label}
      className="blog-cover-video"
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      width={width}
      height={height}
    />
  )
}
