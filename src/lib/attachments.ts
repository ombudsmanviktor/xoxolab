import { getGitHubConfig, readFileBinary } from '@/lib/github'
import type { Attachment } from '@/types'

/**
 * Fetch an attachment at full original quality via the GitHub Contents API
 * (Accept: application/vnd.github.raw).  Using api.github.com instead of
 * raw.githubusercontent.com avoids the CORS restriction that prevents
 * sending Authorization headers to the wildcard-origin CDN endpoint.
 */
export async function fetchAttachmentBlob(att: Attachment): Promise<Blob> {
  // Demo-mode uploads live only in memory as blob: URLs
  if (att.url?.startsWith('blob:')) return (await fetch(att.url)).blob()
  const cfg = getGitHubConfig()
  if (!cfg) throw new Error('GitHub não configurado')
  return readFileBinary(cfg, att.path)
}

export async function downloadAttachmentFile(att: Attachment): Promise<void> {
  const blob = await fetchAttachmentBlob(att)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = att.name
  a.click()
  URL.revokeObjectURL(url)
}
