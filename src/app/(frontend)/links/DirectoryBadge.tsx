'use client'

import Image from 'next/image'
import { useState } from 'react'
import styles from './links.module.css'

export function DirectoryBadge({ label, url }: { label: string; url?: string | null }) {
  const [failed, setFailed] = useState<string>()
  if (!url || failed === url) {
    return (
      <span aria-hidden="true" className={styles.cardAvatarText}>
        {label}
      </span>
    )
  }
  return (
    <Image
      unoptimized
      width={144}
      height={36}
      alt=""
      ref={(image) => {
        // A third-party image can fail before the page hydrates.
        if (image?.complete && !image.naturalWidth) setFailed(url)
      }}
      className={styles.cardAvatarImage}
      src={url}
      onError={() => setFailed(url)}
    />
  )
}
