import { useMemo, useState } from 'react'
import {
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Recycle,
  Search,
  X,
} from 'lucide-react'
import { BAIRROS, CATEGORIAS, STATUS, URGENCIAS } from '../lib/catalog'
import { cn, formatData } from '../lib/utils'
import type { Ecoponto, Ocorrencia, Pagina, Status } from '../types'
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
} from '../components/ui'
import { MapView } from '../components/MapView'
import type { FocoMapa } from '../components/MapView'
import { Timeline } from '../components/Timeline'
import { Pino } from '../components/Pino'

type LegendaId = Status | 'ecoponto'

const LEGENDA: { id: LegendaId; cor: string; label: string }[] = [
  { id: 'pendente', cor: STATUS.pendente.pin, label: 'Pendente' },
  { id: 'atendimento', cor: STATUS.atendimento.pin, label: 'Em atendimento' },
  { id: 'resolvido', cor: STATUS.resolvido.pin, label: 'Resolvido' },
  { id: 'ecoponto', cor: '#0b6f86', label: 'Ecoponto' },
]

const ABAS: { id: 'todos' | Status; label: string }[] = [
  { id: 'todos', label: 'Todas' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'atendimento', label: 'Em rota' },
  { id: 'resolvido', label: 'Resolvidas' },
]

export function MapaPage({
  ocorrencias,
  ecopontos,
  foco,
  onNavegar,
  onFocar,
}: {
  ocorrencias: Ocorrencia[]
  ecopontos: Ecoponto[]
  foco?: FocoMapa | null
  onNavegar: (pagina: Pagina) => void
  onFocar: (foco: FocoMapa) => void
}) {
  const [bairro, setBairro] = useState('todos')
  const [categoria, setCategoria] = useState('todas')
  const [status, setStatus] = useState<'todos' | Status>('todos')
  const [busca, setBusca] = useState('')
  const [selecionada, setSelecionada] = useState<Ocorrencia | null>(null)
  const [ecopontoSelecionado, setEcopontoSelecionado] = useState<Ecoponto | null>(null)
  const [legendaAtiva, setLegendaAtiva] = useState<LegendaId[]>(
    LEGENDA.map((item) => item.id),
  )

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return ocorrencias.filter((ocorrencia) => {
      if (bairro !== 'todos' && ocorrencia.bairro !== bairro) return false
      if (categoria !== 'todas' && ocorrencia.categoria !== categoria) return false
      if (status !== 'todos' && ocorrencia.status !== status) return false
      if (!termo) return true
      const alvo = [
        ocorrencia.protocolo,
        ocorrencia.bairro,
        ocorrencia.endereco,
        CATEGORIAS[ocorrencia.categoria].label,
      ]
        .join(' ')
        .toLowerCase()
      return alvo.includes(termo)
    })
  }, [ocorrencias, bairro, categoria, status, busca])

  const contagem = useMemo(
    () => ({
      todos: ocorrencias.length,
      pendente: ocorrencias.filter((o) => o.status === 'pendente').length,
      atendimento: ocorrencias.filter((o) => o.status === 'atendimento').length,
      resolvido: ocorrencias.filter((o) => o.status === 'resolvido').length,
    }),
    [ocorrencias],
  )

  const temFiltro =
    bairro !== 'todos' || categoria !== 'todas' || status !== 'todos' || busca !== ''

  function limparFiltros() {
    setBairro('todos')
    setCategoria('todas')
    setStatus('todos')
    setBusca('')
  }

  const ocorrenciasMapa = useMemo(
    () => filtradas.filter((ocorrencia) => legendaAtiva.includes(ocorrencia.status)),
    [filtradas, legendaAtiva],
  )

  const ecopontosMapa = useMemo(
    () => (legendaAtiva.includes('ecoponto') ? ecopontos : []),
    [ecopontos, legendaAtiva],
  )

  function alternarLegenda(id: LegendaId) {
    // Mostrar apenas o item clicado; clicar novamente volta a todos.
    setLegendaAtiva((atual) =>
      atual.length === 1 && atual[0] === id
        ? LEGENDA.map((item) => item.id)
        : [id],
    )
  }

  function focar(ocorrencia: Ocorrencia) {
    onFocar({
      id: ocorrencia.id,
      lat: ocorrencia.lat,
      lng: ocorrencia.lng,
      zoom: 16,
    })
    setSelecionada(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="animate-fade flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-[380px_1fr] lg:grid-rows-1">
      {/* Painel de ocorrências */}
      <aside className="order-2 flex flex-col border-line bg-surface lg:order-1 lg:min-h-0 lg:overflow-hidden lg:border-r">
        <div className="shrink-0 border-b border-line px-5 pb-4 pt-5 lg:px-6 lg:pt-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            Painel da cidade
          </p>
          <div className="mt-1.5 flex items-start justify-between gap-3">
            <h1 className="font-display text-[26px] font-extrabold leading-none tracking-tight text-ink">
              Mapa da limpeza
            </h1>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            Acompanhe os descartes irregulares e os ecopontos de Salvador.
          </p>
        </div>

        <div className="shrink-0 space-y-3 border-b border-line px-5 py-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <Input
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              placeholder="Buscar protocolo, rua ou bairro"
              className="h-10 pl-9"
              aria-label="Buscar ocorrências"
            />
          </div>

          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 lg:flex-wrap lg:overflow-visible">
            {ABAS.map((aba) => {
              const ativo = status === aba.id
              return (
                <button
                  key={aba.id}
                  type="button"
                  onClick={() => setStatus(aba.id)}
                  aria-pressed={ativo}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition',
                    ativo
                      ? 'border-mangue bg-mangue text-paper'
                      : 'border-line bg-surface text-muted hover:border-mangue/30 hover:text-ink',
                  )}
                >
                  {aba.id !== 'todos' ? (
                    <span
                      className={cn('size-1.5 rounded-full', STATUS[aba.id].dot)}
                      aria-hidden
                    />
                  ) : null}
                  {aba.label}
                  <span
                    className={cn(
                      'tabular-nums',
                      ativo ? 'text-paper/60' : 'text-muted/70',
                    )}
                  >
                    {contagem[aba.id]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Select
              value={bairro}
              onChange={(evento) => setBairro(evento.target.value)}
              aria-label="Filtrar por bairro"
              className="h-11 text-base sm:h-9 sm:text-xs"
            >
              <option value="todos">Todos os bairros</option>
              {BAIRROS.map((item) => (
                <option key={item.nome} value={item.nome}>
                  {item.nome}
                </option>
              ))}
            </Select>

            <Select
              value={categoria}
              onChange={(evento) => setCategoria(evento.target.value)}
              aria-label="Filtrar por categoria"
              className="h-11 text-base sm:h-9 sm:text-xs"
            >
              <option value="todas">Todas as categorias</option>
              {(Object.keys(CATEGORIAS) as (keyof typeof CATEGORIAS)[]).map(
                (chave) => (
                  <option key={chave} value={chave}>
                    {CATEGORIAS[chave].curto}
                  </option>
                ),
              )}
            </Select>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between px-5 py-2.5">
          <p className="text-[11px] font-medium text-muted">
            {filtradas.length}{' '}
            {filtradas.length === 1 ? 'ocorrência' : 'ocorrências'}
          </p>
          {temFiltro ? (
            <button
              type="button"
              onClick={limparFiltros}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-clay hover:underline"
            >
              <X className="size-3" aria-hidden />
              Limpar filtros
            </button>
          ) : null}
        </div>

        <div className="flex-1 lg:min-h-0 lg:overflow-y-auto">
          {filtradas.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={Search}
                titulo="Nada por aqui"
                descricao="Ajuste os filtros ou registre uma nova denúncia para o seu bairro."
                acao={
                  <Button variant="soft" size="sm" onClick={limparFiltros}>
                    Limpar filtros
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-line/80 border-t border-line/80">
              {filtradas.map((ocorrencia) => {
                const categoriaInfo = CATEGORIAS[ocorrencia.categoria]
                const statusInfo = STATUS[ocorrencia.status]
                const Icone = categoriaInfo.icon
                return (
                  <li key={ocorrencia.id}>
                    <button
                      type="button"
                      onClick={() => setSelecionada(ocorrencia)}
                      className="group flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-surface"
                    >
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md border border-line bg-surface text-mangue">
                        <Icone className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-muted">
                            {ocorrencia.protocolo}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-muted">
                            <span
                              className={cn('size-1.5 rounded-full', statusInfo.dot)}
                              aria-hidden
                            />
                            {statusInfo.label}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] font-semibold text-ink">
                          {categoriaInfo.curto} · {ocorrencia.bairro}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted">
                          <MapPin className="size-3 shrink-0" aria-hidden />
                          {ocorrencia.endereco}
                        </span>
                      </span>
                      <ChevronRight
                        className="mt-2 size-4 shrink-0 text-muted/40 transition group-hover:translate-x-0.5 group-hover:text-mangue"
                        aria-hidden
                      />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* Mapa */}
      <div className="relative order-1 h-[46dvh] min-h-[300px] border-b border-line lg:order-2 lg:h-auto lg:min-h-0 lg:border-b-0">
        <MapView
          ocorrencias={ocorrenciasMapa}
          ecopontos={ecopontosMapa}
          foco={foco}
          onSelectOcorrencia={setSelecionada}
          onSelectEcoponto={setEcopontoSelecionado}
          className="h-full"
        />

        <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-md border border-line bg-surface/95 px-3 py-2 backdrop-blur">
          <p className="font-display text-[13px] font-semibold leading-none text-ink">
            Salvador, Bahia
          </p>
          <p className="mt-1 text-[10px] text-muted">
            Toque em um ponto para ver detalhes
          </p>
        </div>

        <div className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-md border border-line bg-surface/95 px-3 py-2 backdrop-blur">
          <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
            Legenda · toque para filtrar
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {LEGENDA.map((item) => {
              const ativo = legendaAtiva.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => alternarLegenda(item.id)}
                  aria-pressed={ativo}
                  className={cn(
                    'flex items-center gap-1.5 text-[10px] font-medium transition',
                    ativo ? 'text-muted' : 'text-muted/40 line-through',
                  )}
                >
                  <Pino cor={item.cor} size={13} className="shrink-0" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="absolute bottom-3 right-3 z-10 hidden lg:block">
          <Button
            className="shadow-sm"
            onClick={() => onNavegar('denunciar')}
          >
            <Plus className="size-4" aria-hidden />
            Nova denúncia
          </Button>
        </div>
      </div>

      {/* Detalhe da ocorrência */}
      <Modal
        open={selecionada !== null}
        onClose={() => setSelecionada(null)}
        titulo={selecionada ? selecionada.protocolo : 'Ocorrência'}
        size="lg"
        footer={
          selecionada ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setSelecionada(null)}>
                Fechar
              </Button>
              <Button onClick={() => focar(selecionada)}>
                <MapPin className="size-4" aria-hidden />
                Ver no mapa
              </Button>
            </div>
          ) : null
        }
      >
        {selecionada ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Badge
                className={STATUS[selecionada.status].badge}
                dot={STATUS[selecionada.status].dot}
              >
                {STATUS[selecionada.status].label}
              </Badge>
              <Badge className={URGENCIAS[selecionada.urgencia].badge}>
                Urgência {URGENCIAS[selecionada.urgencia].label}
              </Badge>
              <span className="text-[11px] text-muted">
                {CATEGORIAS[selecionada.categoria].label}
              </span>
            </div>

            {selecionada.foto ? (
              <img
                src={selecionada.foto}
                alt="Foto da ocorrência"
                className="h-48 w-full rounded-lg border border-line object-cover"
              />
            ) : null}

            {selecionada.descricao ? (
              <p className="text-sm leading-relaxed text-ink/80">
                {selecionada.descricao}
              </p>
            ) : null}

            <div className="rounded-lg border border-line bg-paper/60 p-4">
              <p className="flex items-start gap-2 text-sm font-semibold text-ink">
                <MapPin className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden />
                <span>
                  {selecionada.endereco}
                  <span className="mt-0.5 block text-xs font-normal text-muted">
                    {selecionada.bairro} · Salvador/BA
                  </span>
                </span>
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3 text-[11px] text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" aria-hidden />
                  Registrada em {formatData(selecionada.criadoEm)}
                </span>
                <span>
                  Atualizada em {formatData(selecionada.atualizadoEm)}
                </span>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Andamento
              </h3>
              <Timeline eventos={selecionada.historico} />
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Detalhe do ecoponto */}
      <Modal
        open={ecopontoSelecionado !== null}
        onClose={() => setEcopontoSelecionado(null)}
        titulo={ecopontoSelecionado?.nome ?? 'Ecoponto'}
        footer={
          ecopontoSelecionado ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setEcopontoSelecionado(null)}>
                Fechar
              </Button>
              <Button
                variant="ocean"
                onClick={() => {
                  onFocar({
                    id: ecopontoSelecionado.id,
                    lat: ecopontoSelecionado.lat,
                    lng: ecopontoSelecionado.lng,
                    zoom: 16,
                  })
                  setEcopontoSelecionado(null)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <MapPin className="size-4" aria-hidden />
                Ver no mapa
              </Button>
            </div>
          ) : null
        }
      >
        {ecopontoSelecionado ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg bg-ocean/10 p-4 text-ocean">
              <span className="grid size-11 place-items-center rounded-md bg-surface text-ocean">
                <Recycle className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold">Ponto de entrega voluntária</p>
                <p className="text-xs text-ocean/70">
                  {ecopontoSelecionado.bairro} · Salvador/BA
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Endereço
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {ecopontoSelecionado.endereco}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Funcionamento
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {ecopontoSelecionado.horario}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Materiais aceitos
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  {ecopontoSelecionado.materiais.map((material) => (
                    <span key={material} className="flex items-center gap-1">
                      <span className="size-1 rounded-full bg-mangue" aria-hidden />
                      {material}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
