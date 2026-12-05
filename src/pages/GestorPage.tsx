import { useMemo } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Download,
  RotateCcw,
  Timer,
  TrendingUp,
  Truck,
  Weight,
} from 'lucide-react'
import { CATEGORIAS, STATUS, URGENCIAS } from '../lib/catalog'
import type { Categoria, Ocorrencia, Status } from '../types'
import { cn, diasEntre, formatNumero } from '../lib/utils'
import {
  Badge,
  Button,
  Card,
  PageHeader,
  Progress,
} from '../components/ui'

const STATUS_CURTO: Record<Status, string> = {
  pendente: 'Pendente',
  atendimento: 'Em rota',
  resolvido: 'Resolvido',
}

function StatusControl({
  valor,
  onChange,
  rotulo,
}: {
  valor: Status
  onChange: (status: Status) => void
  rotulo: string
}) {
  return (
    <div
      className="inline-flex rounded-md border border-line bg-paper/70 p-0.5"
      role="group"
      aria-label={rotulo}
    >
      {(Object.keys(STATUS_CURTO) as Status[]).map((chave) => {
        const ativo = valor === chave
        return (
          <button
            key={chave}
            type="button"
            onClick={() => onChange(chave)}
            aria-pressed={ativo}
            className={cn(
              'min-h-9 rounded px-2.5 py-1.5 text-[11px] font-semibold transition',
              ativo
                ? 'bg-mangue text-paper'
                : 'text-muted hover:bg-surface hover:text-ink',
            )}
          >
            {STATUS_CURTO[chave]}
          </button>
        )
      })}
    </div>
  )
}

export function GestorPage({
  ocorrencias,
  onAtualizarStatus,
  onRestaurar,
}: {
  ocorrencias: Ocorrencia[]
  onAtualizarStatus: (id: string, status: Status) => void
  onRestaurar: () => void
}) {
  const indicadores = useMemo(() => {
    const total = ocorrencias.length
    const pendentes = ocorrencias.filter((o) => o.status === 'pendente').length
    const atendimento = ocorrencias.filter((o) => o.status === 'atendimento').length
    const resolvidas = ocorrencias.filter((o) => o.status === 'resolvido')
    const taxa = total > 0 ? Math.round((resolvidas.length / total) * 100) : 0

    const tempoMedio =
      resolvidas.length > 0
        ? resolvidas.reduce(
            (soma, ocorrencia) =>
              soma + diasEntre(ocorrencia.criadoEm, ocorrencia.atualizadoEm),
            0,
          ) / resolvidas.length
        : 0

    const volume = resolvidas.reduce(
      (soma, ocorrencia) => soma + CATEGORIAS[ocorrencia.categoria].pesoKg,
      0,
    )

    return {
      total,
      pendentes,
      atendimento,
      resolvidas: resolvidas.length,
      taxa,
      tempoMedio,
      volume,
    }
  }, [ocorrencias])

  const porBairro = useMemo(() => {
    const mapa = ocorrencias.reduce<
      Record<string, { total: number; criticos: number; score: number }>
    >((acc, ocorrencia) => {
      const atual = acc[ocorrencia.bairro] ?? { total: 0, criticos: 0, score: 0 }
      const peso =
        ocorrencia.urgencia === 'critico'
          ? 3
          : ocorrencia.urgencia === 'medio'
            ? 2
            : 1
      acc[ocorrencia.bairro] = {
        total: atual.total + 1,
        criticos: atual.criticos + (ocorrencia.urgencia === 'critico' ? 1 : 0),
        score: atual.score + peso,
      }
      return acc
    }, {})
    return Object.entries(mapa)
      .map(([bairro, dados]) => ({ bairro, ...dados }))
      .sort((a, b) => b.score - a.score || b.total - a.total)
      .slice(0, 6)
  }, [ocorrencias])

  const maiorScore = porBairro[0]?.score ?? 1

  const porCategoria = useMemo(
    () =>
      (Object.keys(CATEGORIAS) as Categoria[]).map((chave) => ({
        chave,
        total: ocorrencias.filter((ocorrencia) => ocorrencia.categoria === chave).length,
      })),
    [ocorrencias],
  )

  const ordenadas = useMemo(() => {
    const pesoUrgencia = { critico: 0, medio: 1, baixo: 2 }
    return [...ocorrencias].sort((a, b) => {
      if (pesoUrgencia[a.urgencia] !== pesoUrgencia[b.urgencia]) {
        return pesoUrgencia[a.urgencia] - pesoUrgencia[b.urgencia]
      }
      return new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
    })
  }, [ocorrencias])

  function exportarCsv() {
    const cabecalho = [
      'Protocolo',
      'Bairro',
      'Categoria',
      'Urgencia',
      'Status',
      'Criado em',
      'Atualizado em',
    ]
    const linhas = ocorrencias.map((ocorrencia) => [
      ocorrencia.protocolo,
      ocorrencia.bairro,
      CATEGORIAS[ocorrencia.categoria].label,
      URGENCIAS[ocorrencia.urgencia].label,
      STATUS[ocorrencia.status].label,
      ocorrencia.criadoEm,
      ocorrencia.atualizadoEm,
    ])
    const csv = [cabecalho, ...linhas]
      .map((linha) =>
        linha.map((valor) => `"${String(valor).replaceAll('"', '""')}"`).join(';'),
      )
      .join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'salvador-limpa-ocorrencias.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="Operação"
        titulo="Visão do gestor"
        descricao="Indicadores da limpeza urbana e fila de atendimento das ocorrências."
        acao={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onRestaurar}>
              <RotateCcw className="size-4" aria-hidden />
              <span className="hidden sm:inline">Restaurar</span>
            </Button>
            <Button size="sm" onClick={exportarCsv}>
              <Download className="size-4" aria-hidden />
              Exportar CSV
            </Button>
          </div>
        }
      />

      {/* Faixa de indicadores */}
      <div className="rounded-xl bg-mangue px-5 py-5 text-paper sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/60">
            Resumo da operação
          </p>
          <Badge className="text-ochre" icon={TrendingUp}>
            {indicadores.taxa}% resolvido
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
          {[
            {
              icon: ClipboardList,
              label: 'Ocorrências',
              valor: indicadores.total,
            },
            {
              icon: AlertTriangle,
              label: 'Pendentes',
              valor: indicadores.pendentes,
            },
            {
              icon: Truck,
              label: 'Em atendimento',
              valor: indicadores.atendimento,
            },
            {
              icon: CheckCircle2,
              label: 'Resolvidas',
              valor: indicadores.resolvidas,
            },
            {
              icon: Timer,
              label: 'Tempo médio',
              valor: `${indicadores.tempoMedio.toFixed(1).replace('.', ',')} d`,
            },
            {
              icon: Weight,
              label: 'Volume desviado',
              valor:
                indicadores.volume >= 1000
                  ? `${(indicadores.volume / 1000).toFixed(1).replace('.', ',')} t`
                  : `${formatNumero(indicadores.volume)} kg`,
            },
          ].map((item) => {
            const Icone = item.icon
            return (
              <div key={item.label} className="border-t border-paper/15 pt-3">
                <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-paper/60">
                  <Icone className="size-3" aria-hidden />
                  {item.label}
                </p>
                <p className="mt-1 font-display text-[28px] font-semibold leading-none">
                  {item.valor}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Bairros mais críticos
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Ranking por volume e criticidade.
              </p>
            </div>
            <span className="font-mono text-[10px] text-muted">TOP 6</span>
          </div>

          <div className="mt-4 space-y-3">
            {porBairro.map((item) => (
              <div key={item.bairro}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-ink">{item.bairro}</span>
                  <span className="text-muted">
                    {item.total}{' '}
                    {item.total === 1 ? 'ocorrência' : 'ocorrências'}
                    {item.criticos > 0 ? (
                      <span className="ml-1 text-clay">
                        · {item.criticos}{' '}
                        {item.criticos === 1 ? 'crítica' : 'críticas'}
                      </span>
                    ) : null}
                  </span>
                </div>
                <Progress
                  valor={(item.score / maiorScore) * 100}
                  className="h-1.5 bg-paper"
                  barraClassName="bg-clay"
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Distribuição por categoria
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Perfil dos resíduos denunciados.
              </p>
            </div>
            <span className="font-mono text-[10px] text-muted">
              {indicadores.total} total
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {porCategoria.map(({ chave, total }) => {
              const info = CATEGORIAS[chave]
              const Icone = info.icon
              const percentual =
                indicadores.total > 0 ? (total / indicadores.total) * 100 : 0
              return (
                <div key={chave} className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md border border-line bg-paper text-muted">
                    <Icone className="size-3.5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
                      <span className="truncate font-semibold text-ink">
                        {info.curto}
                      </span>
                      <span className="tabular-nums text-muted">{total}</span>
                    </div>
                    <Progress
                      valor={percentual}
                      className="h-1.5 bg-paper"
                      barraClassName="bg-mangue"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Fila de atendimento */}
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Fila de atendimento
            </h2>
            <p className="text-[11px] text-muted">
              Atualize o status e o cidadão acompanha a mudança no protocolo.
            </p>
          </div>
          <Badge className="text-clay" dot="bg-clay">
            {indicadores.pendentes} aguardando
          </Badge>
        </div>

        {/* Desktop */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[9px] uppercase tracking-[0.14em] text-muted">
                <th className="px-5 py-3 font-semibold">Protocolo</th>
                <th className="px-3 py-3 font-semibold">Bairro</th>
                <th className="px-3 py-3 font-semibold">Categoria</th>
                <th className="px-3 py-3 font-semibold">Urgência</th>
                <th className="px-3 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {ordenadas.map((ocorrencia) => {
                const urgencia = URGENCIAS[ocorrencia.urgencia]
                return (
                  <tr
                    key={ocorrencia.id}
                    className="border-b border-line/70 last:border-0 hover:bg-paper/40"
                  >
                    <td className="px-5 py-3">
                      <p className="font-mono text-[11px] font-semibold text-ink">
                        {ocorrencia.protocolo}
                      </p>
                      <p className="mt-0.5 max-w-[260px] truncate text-[10px] text-muted">
                        {ocorrencia.endereco}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs font-medium text-ink">
                      {ocorrencia.bairro}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">
                      {CATEGORIAS[ocorrencia.categoria].curto}
                    </td>
                    <td className="px-3 py-3">
                      <Badge className={urgencia.badge}>{urgencia.label}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <StatusControl
                        valor={ocorrencia.status}
                        onChange={(novo) => onAtualizarStatus(ocorrencia.id, novo)}
                        rotulo={`Status da ocorrência ${ocorrencia.protocolo}`}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <ul className="divide-y divide-line lg:hidden">
          {ordenadas.map((ocorrencia) => {
            const urgencia = URGENCIAS[ocorrencia.urgencia]
            return (
              <li key={ocorrencia.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold text-ink">
                      {ocorrencia.protocolo}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-medium text-ink">
                      {ocorrencia.bairro} · {CATEGORIAS[ocorrencia.categoria].curto}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted">
                      {ocorrencia.endereco}
                    </p>
                  </div>
                  <Badge className={urgencia.badge}>{urgencia.label}</Badge>
                </div>
                <StatusControl
                  valor={ocorrencia.status}
                  onChange={(novo) => onAtualizarStatus(ocorrencia.id, novo)}
                  rotulo={`Status da ocorrência ${ocorrencia.protocolo}`}
                />
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}
