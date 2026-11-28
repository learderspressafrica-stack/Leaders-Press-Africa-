'use client'

import { useRef, useState } from 'react'

export interface VideoAdItem {
  _id: string
  title: string
  showBanner?: boolean
  showFloating?: boolean
  ctaLabel?: string
  ctaUrl?: string
  videoUrl?: string
}

export default function VideoAdSection({ ad }: { ad?: VideoAdItem | null }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [muted, setMuted] = useState(true)

  if (!ad || !ad.videoUrl || ad.showBanner === false) {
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
    <section
      aria-label="Publicité vidéo"
      className="my-8 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-gray-900 text-white text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block rounded bg-red-600 px-2 py-0.5 font-bold uppercase tracking-wider">
            Sponsorisé
          </span>
          <span className="font-medium text-gray-100">{ad.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleMute}
            className="rounded bg-white/10 hover:bg-white/20 px-2.5 py-1 font-medium transition cursor-pointer"
          >
            {muted ? 'Activer le son' : 'Couper le son'}
          </button>

          {ad.ctaUrl && (
            <a
              href={ad.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-red-600 hover:bg-red-700 px-3 py-1 font-semibold text-white transition"
            >
              {ad.ctaLabel || 'Découvrir'}
            </a>
          )}
        </div>
      </div>

      <div className="relative w-full bg-black aspect-video max-h-[440px] flex items-center justify-center">
        <video
          ref={videoRef}
          src={ad.videoUrl}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="metadata"
          className="w-full h-full object-contain"
        />
      </div>
    </section>
  )
}
