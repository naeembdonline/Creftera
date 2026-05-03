'use client'

import { useEffect, useState } from 'react'

export default function Home() {
  const [iframeHeight, setIframeHeight] = useState('100vh')

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'craftera-height') {
        setIframeHeight(e.data.height + 'px')
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  return (
    <iframe
      src="/craftera.html"
      title="Craftera BD - Hand-Painted Glow Bottle Lamps"
      className="w-full border-0"
      style={{ height: iframeHeight, minHeight: '100vh' }}
    />
  )
}
