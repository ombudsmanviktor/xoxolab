// Primeiro acesso: fala somente com api.github.com; a chave não é enviada a nenhum outro lugar.

export function repoUrl(nome: string) {
  const q = new URLSearchParams({
    name: nome, visibility: 'private', description: 'Dados do xoxoLAB',
  })
  return `https://github.com/new?${q}`
}

export function tokenUrl() {
  const q = new URLSearchParams({
    name: 'xoxoLAB', description: 'Chave de acesso do xoxoLAB ao repositório de dados',
    expires_in: 'none', contents: 'write',
  })
  return `https://github.com/settings/personal-access-tokens/new?${q}`
}

/** Chave clássica, para quem é colaborador no repositório pessoal de outra pessoa. */
export const TOKEN_CLASSICO_URL = 'https://github.com/settings/tokens/new?scopes=repo&description=xoxoLAB'

/** Aceita "nome", "usuario/nome" ou o endereço completo do repositório. */
export function separarRepo(entrada: string): { owner?: string; repo: string } {
  const partes = entrada.trim()
    .replace(/^(https?:\/\/)?github\.com\//i, '')
    .replace(/\/+$/, '')
    .replace(/\.git$/, '')
    .split('/')
  const repo = partes.pop() ?? ''
  return { owner: partes.pop() || undefined, repo }
}

async function gh(token: string, path: string, init?: RequestInit) {
  return fetch(`https://api.github.com${path}`, {
    cache: 'no-store', ...init,
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  })
}

export async function donoDaChave(token: string): Promise<string | null> {
  try {
    const res = await gh(token, '/user')
    return res.ok ? ((await res.json()) as { login: string }).login : null
  } catch {
    return null
  }
}

export type Conferencia =
  | { ok: true; owner: string; repo: string; branch: string }
  | { ok: false; erro: string }

export async function conferirAcesso(token: string, repoInformado: string): Promise<Conferencia> {
  const informado = separarRepo(repoInformado)
  const { repo } = informado
  if (!token.startsWith('github_pat_')) {
    return { ok: false, erro: 'Isto não parece uma chave restrita: ela começa com "github_pat_". Volte ao passo 2 e copie o código inteiro.' }
  }
  if (!repo) return { ok: false, erro: 'Informe o nome do repositório criado no passo 1.' }

  try {
    const owner = informado.owner ?? await donoDaChave(token)
    if (!owner) return { ok: false, erro: 'O GitHub não aceitou a chave. Ela pode ter sido copiada pela metade, ter vencido ou ter sido apagada.' }

    const repoRes = await gh(token, `/repos/${owner}/${repo}`)
    if (!repoRes.ok) {
      return { ok: false, erro: `Não encontrei o repositório "${owner}/${repo}". Confira o nome e se ele foi selecionado em "Only select repositories" ao gerar a chave.` }
    }
    const info = await repoRes.json() as { private: boolean; default_branch?: string }
    if (!info.private) {
      return { ok: false, erro: `O repositório "${repo}" está público: qualquer pessoa veria os dados. Torne-o privado (Settings → Change visibility) ou crie outro.` }
    }

    // Grava um arquivo de apresentação: confirma que a chave tem permissão de escrita.
    const path = `/repos/${owner}/${repo}/contents/xoxolab.md`
    const atual = await gh(token, path)
    const sha = atual.ok ? ((await atual.json()) as { sha: string }).sha : undefined
    const texto = '# Dados do xoxoLAB\n\nEste repositorio guarda os dados do xoxoLAB. Mantenha-o privado.\n'
    const put = await gh(token, path, {
      method: 'PUT',
      body: JSON.stringify({ message: 'Conecta o xoxoLAB a este repositorio', content: btoa(texto), sha }),
    })
    if (!put.ok) {
      return { ok: false, erro: 'A chave não tem permissão para gravar neste repositório. Gere outra com "Contents: Read and write" e o repositório selecionado.' }
    }
    return { ok: true, owner, repo, branch: info.default_branch || 'main' }
  } catch {
    return { ok: false, erro: 'Não foi possível falar com o GitHub. Verifique sua conexão e tente de novo.' }
  }
}
