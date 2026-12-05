import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Camera,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Plus,
  Recycle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import type { Pagina, Sessao } from '../types'
import { cn } from '../lib/utils'
import { Button } from './ui'
import { MarcaSL } from './MarcaSL'
import { autenticar, sessaoDe } from '../lib/auth'

interface ItemNav {
  id: Pagina
  label: string
  icon: LucideIcon
}

const ITENS: ItemNav[] = [
  { id: 'mapa', label: 'Mapa', icon: MapIcon },
  { id: 'denunciar', label: 'Denunciar', icon: Camera },
  { id: 'protocolos', label: 'Protocolos', icon: ClipboardList },
  { id: 'ecopontos', label: 'Ecopontos', icon: Recycle },
  { id: 'gestor', label: 'Gestão', icon: LayoutDashboard },
]

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/)
  const primeira = partes[0]?.[0] ?? ''
  const segunda = partes.length > 1 ? (partes[partes.length - 1][0] ?? '') : ''
  return (primeira + segunda).toUpperCase()
}

const MENSAGENS_DESCARTE = [
  'Separe recicláveis limpos',
  'Cada gesto cuida da cidade',
  'Separe orgânico e rejeito',
  'Óleo só no ecoponto',
  'Não jogue lixo na calçada',
  'Feche bem os sacos',
] as const

function EsteiraConscientizacao({ segunda = false }: { segunda?: boolean }) {
  return (
    <span className="whitespace-nowrap" aria-hidden={segunda}>
      {MENSAGENS_DESCARTE.map((mensagem) => (
        <span key={mensagem} className="whitespace-nowrap">
          {mensagem}
          <span className="sl-marquee-sep" aria-hidden>–</span>
        </span>
      ))}
    </span>
  )
}

function BarraColorida() {
  return (
    <div className="barra-pms" aria-hidden>
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

export function AppShell({
  pagina,
  onNavegar,
  sessao,
  onEntrar,
  onSair,
  pendentes,
  children,
}: {
  pagina: Pagina
  onNavegar: (pagina: Pagina) => void
  sessao: Sessao | null
  onEntrar: (sessao: Sessao) => void
  onSair: () => void
  pendentes: number
  children: ReactNode
}) {
  const semMoldura = pagina === 'mapa'
  const itens = ITENS.filter((item) => {
    if (item.id === 'protocolos') return sessao?.papel === 'cidadao'
    if (item.id === 'gestor') return sessao?.papel === 'gestor'
    return true
  })
  // Colunas da navegação inferior acompanham o número de itens (varia com a sessão).
  const colunasNav =
    itens.length <= 3
      ? 'grid-cols-3'
      : itens.length === 4
        ? 'grid-cols-4'
        : 'grid-cols-5'
  const [contaAberta, setContaAberta] = useState(false)
  const [emailLogin, setEmailLogin] = useState('')
  const [senhaLogin, setSenhaLogin] = useState('')
  const [erroLogin, setErroLogin] = useState('')

  function entrarNoHeader(evento: FormEvent<HTMLFormElement>): boolean {
    evento.preventDefault()
    setErroLogin('')
    const conta = autenticar(emailLogin, senhaLogin)
    if (!conta) {
      setErroLogin('E-mail ou senha incorretos.')
      return false
    }
    setEmailLogin('')
    setSenhaLogin('')
    onEntrar(sessaoDe(conta))
    return true
  }

  function fecharConta() {
    setContaAberta(false)
  }

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col bg-paper',
        semMoldura && 'lg:h-dvh lg:min-h-0 lg:overflow-hidden',
      )}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded focus:bg-mangue focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Pular para o conteúdo
      </a>

      {/* Faixa institucional, desktop */}
      <div
        className="hidden h-9 overflow-hidden bg-navy px-8 text-[11px] font-medium tracking-wide text-white/80 lg:flex"
        role="status"
        aria-live="off"
        aria-label="Conscientização sobre descarte correto do lixo"
      >
        <div className="sl-marquee-track">
          <EsteiraConscientizacao />
          <EsteiraConscientizacao segunda />
        </div>
      </div>

      {/* Cabeçalho principal */}
      <div className="pt-safe sticky top-0 z-40 lg:static">
        <header className="relative z-40 bg-mangue text-white">
          <div className="flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-3 sm:px-6 lg:min-h-[84px] lg:h-auto lg:px-4 lg:py-2">
            <button
              type="button"
              onClick={() => onNavegar('mapa')}
              className="min-w-0 rounded text-left"
              aria-label="Ir para o mapa"
            >
              <span className="lg:hidden">
                <MarcaSL compacta tema="escuro" />
              </span>
              <span className="hidden lg:block">
                <MarcaSL tema="escuro" />
              </span>
            </button>

            <div className="hidden items-center gap-4 lg:flex">
              {sessao ? (
                <>
                  <Button
                    variant="light"
                    size="sm"
                    onClick={() => onNavegar('denunciar')}
                  >
                    <Plus className="size-4" aria-hidden />
                    Nova denúncia
                  </Button>
                  <button
                    type="button"
                    onClick={onSair}
                    className="grid size-9 place-items-center rounded-full border border-white/25 text-white/80 transition hover:bg-white/10 hover:text-white"
                    aria-label="Sair da conta"
                    title="Sair da conta"
                  >
                    <LogOut className="size-4" aria-hidden />
                  </button>
                </>
              ) : (
                <form
                  onSubmit={entrarNoHeader}
                  className="mr-[-9rem] grid max-w-[min(100%,34rem)] grid-cols-[10rem_9rem_auto] items-start gap-x-1.5 gap-y-1"
                  aria-label="Entrar no Salvador Limpa"
                >
                  <input
                    type="email"
                    value={emailLogin}
                    onChange={(evento) => setEmailLogin(evento.target.value)}
                    placeholder="E-mail"
                    aria-label="E-mail"
                    autoComplete="email"
                    required
                    className="col-start-1 row-start-1 h-10 w-full rounded-md border border-white/30 bg-white/10 px-3 text-[12px] text-white placeholder:text-white/60 focus:border-white focus:bg-white/15"
                  />
                  <input
                    type="password"
                    value={senhaLogin}
                    onChange={(evento) => setSenhaLogin(evento.target.value)}
                    placeholder="Senha"
                    aria-label="Senha"
                    autoComplete="current-password"
                    required
                    className="col-start-2 row-start-1 h-10 w-full rounded-md border border-white/30 bg-white/10 px-3 text-[12px] text-white placeholder:text-white/60 focus:border-white focus:bg-white/15"
                  />
                  <Button variant="light" size="sm" type="submit" className="col-start-3 row-start-1 h-10 whitespace-nowrap">
                    <LogIn className="size-4" aria-hidden />
                    Entrar
                  </Button>
                  <button
                    type="button"
                    onClick={() =>
                      setErroLogin(
                        'Esqueci a senha: recuperação indisponível nesta versão local (sem backend).',
                      )
                    }
                    className="col-start-2 row-start-2 justify-self-end text-[10px] font-semibold text-white/75 underline-offset-2 hover:text-white hover:underline"
                  >
                    Esqueci a senha
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavegar('login')}
                    className="col-start-3 row-start-2 justify-self-end whitespace-nowrap text-[11px] font-semibold text-white/80 underline-offset-2 hover:text-white hover:underline"
                  >
                    Criar conta
                  </button>
                  {erroLogin ? (
                    <p className="col-span-3 text-right text-[11px] font-medium text-paper" role="alert">
                      {erroLogin}
                    </p>
                  ) : null}
                </form>
              )}
            </div>

            {/* Ações, mobile */}
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setContaAberta(true)}
                aria-label="Abrir menu da conta"
                aria-expanded={contaAberta}
                className="relative grid size-10 place-items-center rounded-full border border-white/30 bg-white/10 text-white transition active:bg-white/20"
              >
                {sessao ? (
                  <span className="text-[11px] font-extrabold tracking-wide">
                    {iniciais(sessao.email)}
                  </span>
                ) : (
                  <User className="size-4" aria-hidden />
                )}
                {sessao ? (
                  <span
                    className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-mangue bg-ochre"
                    aria-hidden
                  />
                ) : null}
              </button>
            </div>
          </div>
        </header>
        <BarraColorida />
      </div>

      {/* Navegação principal, desktop */}
      <nav
        className="hidden border-b border-line bg-surface lg:block"
        aria-label="Navegação principal"
      >
        <div className="mx-auto flex h-12 max-w-7xl items-stretch px-4">
          {itens.map((item) => {
            const selecionado = pagina === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavegar(item.id)}
                aria-current={selecionado ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-2 px-4 text-[12px] font-bold uppercase tracking-[0.06em] transition',
                  selecionado
                    ? 'text-mangue'
                    : 'text-muted hover:bg-paper hover:text-ink',
                )}
              >
                {item.label}
                {item.id === 'gestor' && pendentes > 0 ? (
                  <span className="rounded-full bg-clay px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                    {pendentes}
                  </span>
                ) : null}
                {selecionado ? (
                  <span
                    className="absolute inset-x-3 bottom-0 h-[3px] bg-mangue"
                    aria-hidden
                  />
                ) : null}
              </button>
            )
          })}
          <p className="ml-auto hidden items-center text-[11px] font-medium text-muted xl:flex">
            Atendimento de segunda a sexta, das 8h às 18h
          </p>
        </div>
      </nav>

      {/* Conteúdo */}
      <main
        id="conteudo"
        className={cn(
          'flex-1',
          semMoldura
            ? 'flex min-h-0 flex-col pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-0'
            : 'mx-auto w-full max-w-7xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-5 sm:pt-6 lg:px-8 lg:pb-14 lg:pt-8',
        )}
      >
        {children}
      </main>

      {!semMoldura ? (
        <footer className="bg-navy text-white">
          <BarraColorida />
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-12">
            <div>
              <MarcaSL tema="escuro" />
              <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/65">
                Canal digital de limpeza urbana de Salvador. Registre descartes
                irregulares, acompanhe protocolos e encontre ecopontos.
              </p>
            </div>

            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                Serviços
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] text-white/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('denunciar')}
                    className="transition hover:text-white"
                  >
                    Registrar denúncia
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('protocolos')}
                    className="transition hover:text-white"
                  >
                    Consultar protocolo
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('ecopontos')}
                    className="transition hover:text-white"
                  >
                    Ecopontos e coleta
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('gestor')}
                    className="transition hover:text-white"
                  >
                    Painel de gestão
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                Canais de atendimento
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] text-white/75">
                <li>Registro e acompanhamento no próprio app</li>
                <li>Denúncia anônima disponível</li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                Institucional
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] text-white/75">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('denunciar')}
                    className="transition hover:text-white"
                  >
                    Denunciar de forma anônima
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavegar('mapa')}
                    className="transition hover:text-white"
                  >
                    Mapa da limpeza
                  </button>
                </li>
                <li className="text-white/60">Salvador Limpa · Salvador, Bahia</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-4 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:pb-4">
              <p>© 2026 Salvador Limpa · Salvador, Bahia</p>
              <p>Salvador · Bahia · Brasil</p>
            </div>
          </div>
        </footer>
      ) : null}

      {/* Navegação inferior, mobile */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 shadow-[0_-4px_16px_rgba(14,42,58,0.06)] backdrop-blur lg:hidden"
        aria-label="Navegação inferior"
      >
        <div className={cn('mx-auto grid max-w-md items-end px-1', colunasNav)}>
          {itens.map((item) => {
            const Icone = item.icon
            const selecionado = pagina === item.id
            const central = item.id === 'denunciar'

            if (central) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavegar(item.id)}
                  aria-current={selecionado ? 'page' : undefined}
                  aria-label="Registrar denúncia"
                  className="flex flex-col items-center gap-1 pb-2"
                >
                  <span
                    className={cn(
                      'grid size-14 -translate-y-3.5 place-items-center rounded-full text-white shadow-lg ring-4 ring-paper transition active:scale-95',
                      selecionado ? 'bg-mangue-600' : 'bg-mangue',
                    )}
                  >
                    <Camera className="size-5" aria-hidden />
                  </span>
                  <span
                    className={cn(
                      '-mt-2 text-[10px] font-bold',
                      selecionado ? 'text-mangue' : 'text-muted',
                    )}
                  >
                    Denunciar
                  </span>
                </button>
              )
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavegar(item.id)}
                aria-current={selecionado ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-12 flex-col items-center gap-0.5 py-2 text-[10px] font-bold transition',
                  selecionado ? 'text-mangue' : 'text-muted',
                )}
              >
                <span
                  className={cn(
                    'grid h-7 w-10 place-items-center rounded-full transition',
                    selecionado ? 'bg-mangue/10' : '',
                  )}
                >
                  <Icone className="size-5" aria-hidden />
                </span>
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Menu da conta, mobile */}
      {contaAberta ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Sua conta"
        >
          <button
            type="button"
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={fecharConta}
            aria-label="Fechar menu da conta"
          />
          <div className="animate-sheet absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-line bg-surface p-5 pb-10">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-mangue text-white">
                  {sessao?.papel === 'gestor' ? (
                    <ShieldCheck className="size-5" aria-hidden />
                  ) : (
                    <User className="size-5" aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-extrabold leading-tight text-ink">
                    {sessao ? sessao.email : 'Visitante'}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {sessao
                      ? sessao.papel === 'gestor'
                        ? 'Gestor · Limpeza urbana'
                        : (sessao.email ?? 'Cidadão')
                      : 'Você ainda não entrou'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={fecharConta}
                className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition hover:bg-line/50 hover:text-ink"
                aria-label="Fechar"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="mt-5 grid gap-2">
              {sessao ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    onSair()
                    fecharConta()
                  }}
                >
                  <LogOut className="size-4" aria-hidden />
                  Sair da conta
                </Button>
              ) : (
                <form
                  onSubmit={(evento) => {
                    if (entrarNoHeader(evento)) fecharConta()
                  }}
                  className="grid gap-2"
                  aria-label="Entrar na sua conta"
                >
                  <input
                    type="email"
                    value={emailLogin}
                    onChange={(evento) => setEmailLogin(evento.target.value)}
                    placeholder="E-mail"
                    aria-label="E-mail"
                    autoComplete="email"
                    required
                    className="h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink placeholder:text-muted/70 focus:border-mangue focus:ring-1 focus:ring-mangue"
                  />
                  <input
                    type="password"
                    value={senhaLogin}
                    onChange={(evento) => setSenhaLogin(evento.target.value)}
                    placeholder="Senha"
                    aria-label="Senha"
                    autoComplete="current-password"
                    required
                    className="h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink placeholder:text-muted/70 focus:border-mangue focus:ring-1 focus:ring-mangue"
                  />
                  {erroLogin ? (
                    <p className="text-[12px] font-medium text-clay" role="alert">
                      {erroLogin}
                    </p>
                  ) : null}
                  <Button type="submit" className="w-full">
                    <LogIn className="size-4" aria-hidden />
                    Entrar
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavegar('login')
                      fecharConta()
                    }}
                    className="w-full text-center text-[12px] font-semibold text-muted underline-offset-2 hover:text-mangue hover:underline"
                  >
                    Criar conta
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
