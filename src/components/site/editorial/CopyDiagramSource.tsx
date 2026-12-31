'use client'

import { useState } from 'react'

export function CopyDiagramSource({ code }: { code: string }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      setStatus('Select and copy the code below.')
    }
  }
  return (
    <div className="presales-editorial-copy">
      <button type="button" onClick={copy}>Copy code</button>
      <span role="status">{status}</span>
    </div>
  )
}
