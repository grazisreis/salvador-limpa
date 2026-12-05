import { useMemo, useState } from 'react'
import { Camera, ChevronDown, Clock } from 'lucide-react'
import { CATEGORIAS, STATUS, URGENCIAS } from '../lib/catalog'
import type { Ocorrencia, Pagina, Status } from '../types'
import { cn, formatData } from '../lib/utils'
import { Badge, Button, Card, EmptyState, PageHeader } from '../components/ui'
import { Timeline } from '../components/Timeline'

const ABAS: { id: 'todos' | Status; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'atendimento', label: 'Em rota' },
  { id: 'resolvido', label: 'Resolvidos' },
]

export function ProtocolosPage({
  ocorrencias,
  onNavegar,
}: {
  ocorrencias: Ocorrencia[]
  onNavegar: (pagina: Pagina) => void
}) {
  const [aba, setAba] = useState<'todos' | Status>('todos')
  const [expandido, setExpandido] = useState<string | null>(null)

  const minhas = useMemo(
    () =>
      ocorrencias
        .filter((ocorrencia) => ocorrencia.autor === 'cidadao')
        .sort(
          (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime(),
        ),
    [ocorrencias],
  )

  const filtradas = useMemo(
    () => (aba === 'todos' ? minhas : minhas.filter((item) => item.status === aba)),
    [minhas, aba],
  )

  const contagem = useMemo(
    () => ({
      todos: minhas.length,
      pendente: minhas.filter((item) => item.status === 'pendente').length,
      atendimento: minhas.filter((item) => item.status === 'atendimento').length,
      resolvido: minhas.filter((item) => item.status === 'resolvido').length,
    }),
    [minhas],
  )

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="Sua participação"
        titulo="Meus protocolos"
        descricao="Acompanhe cada denúncia registrada por você, do recebimento à conclusão."
        acao={
          <Button onClick={() => onNavegar('denunciar')} className="w-full sm:w-auto">
            <Camera className="size-4" aria-hidden />
            Nova denúncia
          </Button>
        }
      />

      <div>
        <div>
          <div className="no-scrollbar mb-4 flex gap-5 overflow-x-auto border-b border-line">
            {ABAS.map((item) => {
              const ativo = aba === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAba(item.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-xs font-semibold transition',
                    ativo
                      ? 'border-mangue text-ink'
                      : 'border-transparent text-muted hover:text-ink',
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      'tabular-nums',
                      ativo ? 'text-clay' : 'text-muted/60',
                    )}
                  >
                    {contagem[item.id]}
                  </span>
                </button>
              )
            })}
          </div>

          {filtradas.length === 0 ? (
            <EmptyState
              icon={Camera}
              titulo="Nenhum protocolo por aqui"
              descricao="Registre um descarte irregular e acompanhe o atendimento nesta tela."
              acao={
                <Button variant="soft" onClick={() => onNavegar('denunciar')}>
                  <Camera className="size-4" aria-hidden />
                  Registrar denúncia
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {filtradas.map((ocorrencia) => {
                const categoria = CATEGORIAS[ocorrencia.categoria]
                const status = STATUS[ocorrencia.status]
                const urgencia = URGENCIAS[ocorrencia.urgencia]
                const Icone = categoria.icon
                const aberto = expandido === ocorrencia.id

                return (
                  <Card key={ocorrencia.id} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandido(aberto ? null : ocorrencia.id)}
                      aria-expanded={aberto}
                      className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-paper/40"
                    >
                      <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-md border border-line bg-paper text-mangue">
                        <Icone className="size-4" aria-hidden />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] text-muted">
                            {ocorrencia.protocolo}
                          </span>
                          <Badge className={status.badge} dot={status.dot}>
                            {status.label}
                          </Badge>
                        </span>
                        <span className="mt-1 block text-sm font-semibold text-ink">
                          {categoria.curto} · {ocorrencia.bairro}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-muted">
                          {ocorrencia.endereco}
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                          <Clock className="size-3" aria-hidden />
                          {formatData(ocorrencia.criadoEm)}
                        </span>
                      </span>

                      <ChevronDown
                        className={cn(
                          'mt-1 size-4 shrink-0 text-muted/50 transition-transform',
                          aberto && 'rotate-180',
                        )}
                        aria-hidden
                      />
                    </button>

                    {aberto ? (
                      <div className="animate-fade border-t border-line px-4 pb-4 pt-4">
                        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <Badge className={urgencia.badge}>
                            Urgência {urgencia.label}
                          </Badge>
                          <span className="text-[11px] text-muted">
                            {categoria.label}
                          </span>
                        </div>

                        {ocorrencia.descricao ? (
                          <p className="mb-3 text-xs leading-relaxed text-ink/75">
                            {ocorrencia.descricao}
                          </p>
                        ) : null}

                        {ocorrencia.foto ? (
                          <img
                            src={ocorrencia.foto}
                            alt="Foto enviada na denúncia"
                            className="mb-3 h-40 w-full rounded-md border border-line object-cover"
                          />
                        ) : null}

                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                          Andamento
                        </p>
                        <Timeline eventos={ocorrencia.historico} />
                      </div>
                    ) : null}
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
