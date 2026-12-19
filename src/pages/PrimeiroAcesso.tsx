import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ExternalLink, ShieldCheck, Eye, EyeOff, Loader2, ChevronDown, GitFork, Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { conferirAcesso, repoUrl, tokenUrl, separarRepo, TOKEN_CLASSICO_URL } from '@/lib/primeiroAcesso'

const NOME_SUGERIDO = 'nomedeusuario-dados'
const card = 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm rounded-2xl p-5 sm:p-6'
const titulo = 'text-base font-semibold text-gray-900 dark:text-white'
const linkCls = 'text-purple-700 dark:text-purple-300 underline underline-offset-2'
const codeCls = 'bg-gray-100 dark:bg-gray-700 rounded px-1'

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={`${linkCls} inline-flex items-center gap-0.5`}>
    {children}<ExternalLink className="w-3 h-3" />
  </a>
)

const BotaoLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer"
    className="inline-flex items-center gap-2 rounded-lg bg-gray-900 hover:bg-gray-700 dark:bg-gray-100 dark:hover:bg-white text-white dark:text-gray-900 text-sm font-medium px-4 py-2">
    {children}<ExternalLink className="w-3.5 h-3.5" />
  </a>
)

function Passo({ n, nome, children }: { n: number; nome: string; children: ReactNode }) {
  return (
    <section className={card}>
      <h2 className={`${titulo} flex items-center gap-3 mb-3`}>
        <span className="w-7 h-7 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center flex-shrink-0">{n}</span>
        {nome}
      </h2>
      <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{children}</div>
    </section>
  )
}

function Duvida({ pergunta, children }: { pergunta: string; children: ReactNode }) {
  return (
    <details className="group border-b border-gray-100 dark:border-gray-700 last:border-0 py-3">
      <summary className="flex items-center justify-between gap-3 cursor-pointer text-sm font-medium text-gray-800 dark:text-gray-100 list-none">
        {pergunta}<ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 group-open:rotate-180 transition-transform" />
      </summary>
      <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-2">{children}</div>
    </details>
  )
}

export function PrimeiroAcesso() {
  const { signIn } = useAuth()
  const [repo, setRepo] = useState(NOME_SUGERIDO)
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [ver, setVer] = useState(false)
  const [conectando, setConectando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const nomeRepo = separarRepo(repo).repo

  async function conectar(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setConectando(true)
    const r = await conferirAcesso(token.trim(), repo)
    if (!r.ok) { setErro(r.erro); setConectando(false); return }
    const res = await signIn(email.trim(), { token: token.trim(), owner: r.owner, repo: r.repo, branch: r.branch })
    if (!res.ok) { setErro(res.error ?? 'Não foi possível conectar.'); setConectando(false); return }
    // Recarrega para que nenhum dado de uma sessão anterior permaneça na memória.
    window.location.hash = '#/projects'
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-4">
        <Link to="/login" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Voltar ao login
        </Link>

        <header className="text-center py-2">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="w-14 h-14 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Primeiro acesso ao xoxoLAB</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Três passos, cerca de cinco minutos. Você só precisa de uma conta no GitHub.</p>
        </header>

        <div className="flex gap-3 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-2xl p-4 text-sm text-purple-900 dark:text-purple-200 leading-relaxed">
          <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5 text-purple-600" />
          <div>
            <p className="font-semibold">Os dados ficam na sua conta.</p>
            <p>Tudo é gravado em um repositório <strong>privado</strong>, seu ou da sua equipe, no GitHub. Os responsáveis pelo xoxoLAB não têm acesso a ele nem à sua chave.</p>
          </div>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          Ainda não tem conta? <Ext href="https://github.com/signup">Crie uma gratuitamente no GitHub</Ext> e volte aqui.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          Sua equipe já usa o xoxoLAB? Não crie outro repositório: veja <a href="#convidado" onClick={e => { e.preventDefault(); document.getElementById('convidado')?.scrollIntoView({ behavior: 'smooth' }) }} className={linkCls}>“Fui convidado para uma equipe”</a>.
        </p>

        <Passo n={1} nome="Crie o cofre dos dados">
          <p>No GitHub, um <em>repositório</em> é uma pasta. O botão abaixo abre a criação já preenchida.</p>
          <BotaoLink href={repoUrl(nomeRepo || NOME_SUGERIDO)}>Criar meu repositório privado</BotaoLink>
          <ul className="list-disc pl-5 space-y-1">
            <li>Confira que está marcado <strong>Private</strong>.</li>
            <li>Ative <strong>Add a README</strong>.</li>
            <li>Clique em <strong>Create repository</strong>.</li>
          </ul>
          <div className="space-y-1.5">
            <Label htmlFor="pa-repo">Nome do repositório — troque “nomedeusuario” pelo seu nome de usuário, ou escolha outro nome</Label>
            <Input id="pa-repo" value={repo} onChange={e => setRepo(e.target.value)} />
          </div>
        </Passo>

        <Passo n={2} nome="Gere sua chave de acesso">
          <p>A chave funciona como uma senha do xoxoLAB, válida <strong>apenas</strong> para o repositório que você acabou de criar.</p>
          <BotaoLink href={tokenUrl()}>Gerar minha chave</BotaoLink>
          <p>Nome, validade (<strong>sem vencimento</strong>) e permissão de leitura e escrita já vêm preenchidos. Falta só escolher o repositório:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Em <strong>Repository access</strong>, marque <strong>Only select repositories</strong>.</li>
            <li>Em <strong>Select repositories</strong>, escolha <strong>{nomeRepo || 'o repositório do passo 1'}</strong>.</li>
            <li>Confira em <strong>Permissions</strong> que <strong>Contents</strong> está como <strong>Read and write</strong>.</li>
            <li>Clique em <strong>Generate token</strong> e <strong>copie o código</strong> que começa com <code className={codeCls}>github_pat_</code>.</li>
          </ul>
          <p className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 text-amber-800 dark:text-amber-300">
            O GitHub mostra o código uma única vez. Guarde-o em um gerenciador de senhas e não o envie a ninguém.
          </p>
        </Passo>

        <Passo n={3} nome="Conecte o xoxoLAB">
          <form onSubmit={conectar} className="space-y-3">
            <Input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="Seu email (para identificar você e as @menções)" autoComplete="email" />
            <div className="relative">
              <Input type={ver ? 'text' : 'password'} value={token} onChange={e => setToken(e.target.value)}
                placeholder="Cole aqui sua chave (github_pat_…)" autoComplete="off" className="pr-10" />
              <button type="button" onClick={() => setVer(v => !v)} title={ver ? 'Ocultar chave' : 'Mostrar chave'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                {ver ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {erro && <p className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-red-700">{erro}</p>}
            <Button type="submit" className="w-full" disabled={conectando || !email.trim() || !token.trim() || !repo.trim()}>
              {conectando ? <><Loader2 className="w-4 h-4 animate-spin" /> Conferindo…</> : 'Conectar e entrar'}
            </Button>
          </form>
        </Passo>

        <section id="convidado" className={`${card} text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-3`}>
          <h2 className={`${titulo} flex items-center gap-2`}>
            <Users className="w-4 h-4 text-purple-600" /> Fui convidado para uma equipe
          </h2>
          <p>Você não precisa criar repositório. Peça a quem criou o da equipe que adicione sua conta como colaboradora (<strong>Settings → Collaborators</strong>) e inclua seu email no projeto. Aceite o convite do GitHub.</p>
          <p><strong>Se o repositório é de uma conta pessoal</strong>, o GitHub não permite que colaboradores usem chave restrita. <Ext href={TOKEN_CLASSICO_URL}>Gere uma chave clássica</Ext> com o escopo <code className={codeCls}>repo</code>.</p>
          <p className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 text-amber-800 dark:text-amber-300">
            A chave clássica dá acesso a <strong>todos</strong> os repositórios da sua conta. Se isso for um problema, a equipe pode manter o repositório em uma organização do GitHub.
          </p>
          <p><strong>Se o repositório é de uma organização</strong> da qual você é membro, use o botão do passo 2 e escolha a organização em <strong>Resource owner</strong>. A organização pode exigir aprovação da chave.</p>
          <p>Depois, entre pela <Link to="/login" className={linkCls}>tela de login</Link> com seu email, o repositório no formato <code className={codeCls}>dono/repositorio</code> e a chave.</p>
        </section>

        <section className={`${card} !py-2`}>
          <h2 className={`${titulo} pt-3`}>Dúvidas comuns</h2>
          <Duvida pergunta="Quem consegue ver meus dados?">
            <p>Você e quem tiver acesso ao repositório, o que inclui todo o conteúdo do módulo Senhas. Seu navegador conversa diretamente com o GitHub; o xoxoLAB não tem servidor próprio nem banco de dados.</p>
            <p>A chave fica salva neste navegador. Em computadores compartilhados, use <strong>Sair</strong> ao terminar.</p>
            <p>Como em qualquer site, você confia em quem publica o código desta página. Ele é aberto e pode ser auditado. Se preferir controlar isso também, faça sua própria instalação (abaixo).</p>
          </Duvida>
          <Duvida pergunta="Algo é enviado a outros serviços?">
            <p>Só quando você usa certos recursos: as notificações por email passam pelo EmailJS (destinatário, remetente, nome do projeto e um trecho do texto); o preenchimento automático do título de um link passa o endereço da página pelo serviço público AllOrigins; a integração com o Google Calendar, se conectada, troca eventos com o Google; e os botões de compartilhar abrem a rede social com o texto do card. Sua chave não é enviada a nenhum deles.</p>
          </Duvida>
          <Duvida pergunta="Posso usar outro dispositivo (outro computador, um celular ou um tablet) para acessar?">
            <p>Sim. Informe seu email, o nome do repositório privado de dados e sua chave na <Link to="/login" className={linkCls}>tela inicial de login</Link>. Os dados ficam salvos no repositório no GitHub.</p>
          </Duvida>
          <Duvida pergunta="No meu próximo acesso, o que preciso saber?">
            <p>Seu email, o nome do repositório privado e sua chave secreta (PAT). O repositório e a chave funcionam como login e senha; o email identifica você dentro da equipe, então use sempre o mesmo.</p>
          </Duvida>
          <Duvida pergunta="Perdi a chave. Perdi meus dados?">
            <p>Não. Os dados continuam no repositório. Gere uma chave nova (passo 2) e entre pela tela de login.</p>
            <p>Como a chave não vence, apague-a se ela vazar ou se você deixar de usar o xoxoLAB, em <Ext href="https://github.com/settings/tokens">suas chaves do GitHub</Ext>.</p>
          </Duvida>
        </section>

        <section className={`${card} text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-3`}>
          <h2 className={`${titulo} flex items-center gap-2`}>
            <GitFork className="w-4 h-4 text-purple-600" /> Quer uma instalação só sua? (opcional)
          </h2>
          <p>Você não precisa disso para usar o xoxoLAB. Mas, se quiser uma cópia independente, que só muda quando você decidir:</p>
          <ol className="list-decimal pl-5 space-y-1">
            <li><Ext href="https://github.com/ombudsmanviktor/xoxolab/fork">Faça um fork do xoxoLAB</Ext> na sua conta.</li>
            <li>No seu fork, abra <strong>Settings → Pages</strong> e, em <em>Source</em>, escolha <strong>GitHub Actions</strong>.</li>
            <li>Abra a aba <strong>Actions</strong> e habilite os workflows.</li>
            <li>Escolha <strong>Deploy to GitHub Pages</strong> e clique em <strong>Run workflow</strong>.</li>
            <li>Após alguns minutos, acesse <code className={codeCls}>https://SEU-USUARIO.github.io/xoxolab/</code> e faça os três passos desta página por lá.</li>
          </ol>
          <p>O repositório de dados é separado do fork e continua privado. O fork é público, por isso nunca grave a chave nem seus dados nele.</p>
        </section>
      </div>
    </div>
  )
}
