'use client'

import { useRef, useState } from 'react'
import type { VideoAdItem } from './VideoAdSection'

export default function FloatingVideoAd({ ad }: { ad?: VideoAdItem | null }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [muted, setMuted] = useState(true)
  const [closed, setClosed] = useState(false)

  if (!ad || !ad.videoUrl || ad.showFloating === false || closed) {
    return null
  }

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    if (videoRef.current) {
      videoRef.current.muted = nextMuted
    }
  }

  return (
    <aside
      aria-label="Lecteur vidéo publicitaire"
      className="fixed bottom-4 right-4 z-50 w-72 sm:w-80 rounded-xl border border-gray-800 bg-gray-950 text-white shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-3 py-2 bg-gray-900 border-b border-gray-800 text-xs">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="shrink-0 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase">
            Pub
          </span>
          <span className="truncate font-medium text-gray-200">{ad.title}</span>
        </div>

        <button
          type="button"
          onClick={() => setClosed(true)}
          aria-label="Fermer la publicité vidéo"
          className="ml-2 shrink-0 rounded px-1.5 py-0.5 text-gray-300 hover:bg-gray-800 hover:text-white transition cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          src={ad.videoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-900 text-xs">
        <button
          type="button"
          onClick={toggleMute}
          className="rounded bg-white/10 hover:bg-white/20 px-2 py-1 font-medium transition cursor-pointer"
        >
          {muted ? 'Son OFF' : 'Son ON'}
        </button>

        {ad.ctaUrl && (
          <a
            href={ad.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded bg-red-600 hover:bg-red-700 px-2.5 py-1 font-semibold text-white transition truncate"
          >
            {ad.ctaLabel || 'En savoir plus'}
          </a>
        )}
      </div>
    </aside>
  )
}
