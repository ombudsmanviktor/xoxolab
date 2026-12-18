import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FileX } from 'lucide-react'
import { loadKanbanCards } from '@/lib/storage'
import { fetchAttachmentBlob, downloadAttachmentFile } from '@/lib/attachments'
import { PostLightbox } from '@/components/shared/PostLightbox'
import { useToast } from '@/hooks/useToast'
import { ToastContainer } from '@/components/ui/toast'

export function PostShare() {
  const { projectId, cardId } = useParams<{ projectId: string; cardId: string }>()
  const navigate = useNavigate()
  const { toasts, toast, dismiss } = useToast()

  const { data: cards, isLoading } = useQuery({
    queryKey: ['kanban', projectId],
    queryFn: () => loadKanbanCards(projectId!),
    enabled: !!projectId,
  })

  const card = cards?.find(c => c.id === cardId)
  const images = (card?.attachments ?? []).filter(a => a.type.startsWith('image/'))
  const backToBoard = () => navigate(`/projects/${projectId}/kanban`, { replace: true })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!card) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto">
            <FileX className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">Post não encontrado</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              O card foi removido, ou o repositório conectado não é o do projeto compartilhado.
            </p>
          </div>
          <button onClick={() => navigate('/projects', { replace: true })} className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            ← Ir para os projetos
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      <PostLightbox
        images={images}
        caption={card.description}
        fetchBlob={fetchAttachmentBlob}
        onDownload={att => downloadAttachmentFile(att).catch(err =>
          toast({ title: 'Erro ao baixar arquivo', description: String(err), variant: 'destructive' })
        )}
        onClose={backToBoard}
      />
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
