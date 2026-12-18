import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Attachment } from '@/types'

type Loaded = { url?: string; error?: boolean }

const SWIPE_THRESHOLD = 50

export function ImageCarousel({
  images,
  fetchBlob,
  className,
  initialIndex = 0,
  height = 'min(52vh, 28rem)',
  dark = false,
  onIndexChange,
}: {
  images: Attachment[]
  fetchBlob: (att: Attachment) => Promise<Blob>
  className?: string
  initialIndex?: number
  height?: string
  dark?: boolean
  onIndexChange?: (index: number) => void
}) {
  const [index, setIndex] = useState(initialIndex)
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({})
  const [dragDx, setDragDx] = useState(0)
  const [dragging, setDragging] = useState(false)

  const urlsRef = useRef<Record<string, string>>({})
  const requestedRef = useRef(new Set<string>())
  const genRef = useRef(0)
  const dragStartRef = useRef<number | null>(null)

  const count = images.length
  const cur = Math.min(index, Math.max(count - 1, 0))
  const idsKey = images.map(a => a.id).join('|')

  useEffect(() => { onIndexChange?.(cur) }, [cur]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const gen = genRef.current
    const requested = requestedRef.current
    const urls = urlsRef.current
    return () => {
      genRef.current = gen + 1
      Object.values(urls).forEach(u => URL.revokeObjectURL(u))
      for (const k of Object.keys(urls)) delete urls[k]
      requested.clear()
    }
  }, [])

  // Current slide first, then neighbours, so swiping feels instant
  useEffect(() => {
    for (const i of [cur, cur + 1, cur - 1]) {
      const att = images[i]
      if (!att || requestedRef.current.has(att.id)) continue
      requestedRef.current.add(att.id)
      const gen = genRef.current
      fetchBlob(att)
        .then(blob => {
          const url = URL.createObjectURL(blob)
          if (gen !== genRef.current) { URL.revokeObjectURL(url); return }
          urlsRef.current[att.id] = url
          setLoaded(prev => ({ ...prev, [att.id]: { url } }))
        })
        .catch(() => {
          if (gen === genRef.current) setLoaded(prev => ({ ...prev, [att.id]: { error: true } }))
        })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, idsKey])

  function go(delta: number) {
    setIndex(Math.min(Math.max(cur + delta, 0), count - 1))
  }

  useEffect(() => {
    if (count < 2) return
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, count])

  function endDrag() {
    const dx = dragDx
    dragStartRef.current = null
    setDragging(false)
    setDragDx(0)
    if (dx <= -SWIPE_THRESHOLD) go(1)
    else if (dx >= SWIPE_THRESHOLD) go(-1)
  }

  if (count === 0) return null

  return (
    <div className={cn('space-y-2', className)}>
      <div
        className={cn('relative overflow-hidden rounded-lg select-none', dark ? 'bg-transparent' : 'bg-gray-100 dark:bg-black/40')}
        style={{ height, touchAction: 'pan-y' }}
        onPointerDown={e => {
          if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return
          dragStartRef.current = e.clientX
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={e => {
          if (dragStartRef.current === null) return
          const dx = e.clientX - dragStartRef.current
          // resist dragging past the first/last slide
          const blocked = (cur === 0 && dx > 0) || (cur === count - 1 && dx < 0)
          setDragDx(blocked ? dx / 4 : dx)
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="flex h-full"
          style={{
            transform: `translateX(calc(${-cur * 100}% + ${dragDx}px))`,
            transition: dragging ? 'none' : 'transform 300ms ease',
          }}
        >
          {images.map(att => {
            const state = loaded[att.id]
            const src = state?.url ?? att.thumbnail
            const pending = !state
            return (
              <div key={att.id} className="relative w-full h-full flex-shrink-0 flex items-center justify-center">
                {src ? (
                  <img
                    src={src}
                    alt={att.name}
                    draggable={false}
                    className="w-full h-full object-contain"
                    style={{ filter: pending && att.thumbnail ? 'blur(6px)' : undefined }}
                  />
                ) : state?.error ? (
                  <p className="text-xs text-gray-400">Não foi possível carregar a imagem</p>
                ) : null}
                {pending && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-7 h-7 border-4 border-gray-300 border-t-purple-500 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {count > 1 && (
          <span className="absolute top-2 right-2 text-[11px] font-medium text-white bg-black/55 px-2 py-0.5 rounded-full pointer-events-none">
            {cur + 1}/{count}
          </span>
        )}

        {cur > 0 && (
          <button
            type="button"
            onPointerDown={e => e.stopPropagation()}
            onClick={() => go(-1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-gray-700 shadow flex items-center justify-center transition-colors"
            title="Imagem anterior (←)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {cur < count - 1 && (
          <button
            type="button"
            onPointerDown={e => e.stopPropagation()}
            onClick={() => go(1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-gray-700 shadow flex items-center justify-center transition-colors"
            title="Próxima imagem (→)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {images.map((att, i) => (
            <button
              key={att.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ir para a imagem ${i + 1}`}
              className={cn(
                'rounded-full transition-all',
                i === cur ? 'w-1.5 h-1.5 bg-sky-500' : 'w-1.5 h-1.5 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400'
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
