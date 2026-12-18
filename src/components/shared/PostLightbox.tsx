import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { ImageCarousel } from '@/components/shared/ImageCarousel'
import { MarkdownRenderer } from '@/components/shared/MarkdownEditor'
import type { Attachment } from '@/types'

/** Instagram-style post preview: image carousel on top, the card description as caption below. */
export function PostLightbox({
  images,
  caption,
  initialIndex = 0,
  fetchBlob,
  onDownload,
  onClose,
}: {
  images: Attachment[]
  caption?: string
  initialIndex?: number
  fetchBlob: (att: Attachment) => Promise<Blob>
  onDownload?: (att: Attachment) => void
  onClose: () => void
}) {
  const [current, setCurrent] = useState(initialIndex)

  // Capture phase on window so Esc closes only the lightbox, not a dialog underneath it
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [onClose])

  const att = images[current]

  return (
    <div
      className="fixed inset-0 z-[300] bg-black/85 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
        onClick={onClose}
        title="Fechar (Esc)"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="w-full max-w-3xl max-h-full flex flex-col rounded-xl overflow-hidden bg-white shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {images.length > 0 && (
          <div className="bg-black pb-2 flex-shrink-0">
            <ImageCarousel
              images={images}
              initialIndex={initialIndex}
              fetchBlob={fetchBlob}
              height="min(58vh, 40rem)"
              dark
              onIndexChange={setCurrent}
            />
          </div>
        )}

        {att && onDownload && (
          <div className="flex items-center justify-between gap-3 px-4 py-1.5 border-b border-gray-100 text-xs text-gray-400 flex-shrink-0">
            <span className="truncate">{att.name}</span>
            <button
              onClick={() => onDownload(att)}
              className="flex items-center gap-1.5 hover:text-gray-700 transition-colors flex-shrink-0"
              title="Baixar original"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar
            </button>
          </div>
        )}

        <div className="px-4 py-3 overflow-y-auto min-h-[3rem]">
          {caption?.trim()
            ? <MarkdownRenderer content={caption} className="text-sm" />
            : <p className="text-sm text-gray-400 italic">Sem legenda</p>}
        </div>
      </div>
    </div>
  )
}
