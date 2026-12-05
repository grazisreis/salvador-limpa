import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Clock,
  FileText,
  GlassWater,
  Leaf,
  MapPin,
  Package,
  Phone,
  Recycle,
  Search,
} from 'lucide-react'
import type { Cooperativa, Ecoponto } from '../types'
import { MATERIAIS_ECOPONTO } from '../lib/catalog'
import { cn } from '../lib/utils'
import { Button, EmptyState, Input, PageHeader } from '../components/ui'

const GUIA = [
  {
    titulo: 'Papel',
    icon: FileText,
    pode: 'Jornais, revistas, caixas e folhas limpas.',
    naoPode: 'Papel engordurado, papel higiênico e guardanapo.',
  },
  {
    titulo: 'Plástico',
    icon: Recycle,
    pode: 'Garrafas PET, embalagens e sacolas limpas.',
    naoPode: 'Plástico com resto de comida ou muito sujo.',
  },
  {
    titulo: 'Vidro',
    icon: GlassWater,
    pode: 'Garrafas e potes de vidro inteiros.',
    naoPode: 'Espelhos, lâmpadas e vidro temperado.',
  },
  {
    titulo: 'Metal',
    icon: Package,
    pode: 'Latas de bebida, tampas e enlatados.',
    naoPode: 'Aerossóis e latas de tinta com resíduo.',
  },
  {
    titulo: 'Orgânico',
    icon: Leaf,
    pode: 'Restos de comida, cascas e folhas.',
    naoPode: 'Óleo de cozinha na pia, leve ao ecoponto.',
  },
]

export function EcopontosPage({
  ecopontos,
  cooperativas,
  onVerNoMapa,
}: {
  ecopontos: Ecoponto[]
  cooperativas: Cooperativa[]
  onVerNoMapa: (ecoponto: Ecoponto) => void
}) {
  const [busca, setBusca] = useState('')
  const [material, setMaterial] = useState('Todos')

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return ecopontos.filter((ecoponto) => {
      if (material !== 'Todos' && !ecoponto.materiais.includes(material)) return false
      if (!termo) return true
      const alvo = [
        ecoponto.nome,
        ecoponto.bairro,
        ecoponto.endereco,
        ecoponto.materiais.join(' '),
      ]
        .join(' ')
        .toLowerCase()
      return alvo.includes(termo)
    })
  }, [ecopontos, busca, material])

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="Circularidade"
        titulo="Ecopontos de Salvador"
        descricao="Pontos de entrega voluntária para recicláveis, eletrônicos, óleo e volumosos."
      />

      <div className="mb-8 grid gap-4 border-y border-line py-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
        <h2 className="font-display text-[30px] font-semibold leading-[1.1] tracking-tight text-ink sm:text-[36px]">
          Nem todo resíduo
          <br />
          é lixo.
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted">
          O ecoponto é um ponto de entrega voluntária onde você descarta materiais que a
          coleta comum não leva. Sem custo e sem esperar o caminhão passar.
        </p>
      </div>

      <div className="mb-5 space-y-3">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <Input
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar ecoponto, bairro ou material"
            className="pl-9"
            aria-label="Buscar ecopontos"
          />
        </div>

        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {['Todos', ...MATERIAIS_ECOPONTO].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMaterial(item)}
              aria-pressed={material === item}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition',
                material === item
                  ? 'border-mangue bg-mangue text-paper'
                  : 'border-line bg-surface text-muted hover:border-mangue/30 hover:text-ink',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          icon={Recycle}
          titulo="Nenhum ecoponto encontrado"
          descricao="Tente outro bairro ou remova o filtro de material."
          acao={
            <Button
              variant="soft"
              onClick={() => {
                setBusca('')
                setMaterial('Todos')
              }}
            >
              Limpar busca
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <ul className="divide-y divide-line">
            {filtrados.map((ecoponto) => (
              <li key={ecoponto.id}>
                <div className="grid gap-3 p-4 transition hover:bg-paper/50 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:px-5">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-sm font-semibold text-ink">{ecoponto.nome}</h3>
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                        {ecoponto.bairro}
                      </span>
                    </div>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      {ecoponto.endereco}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
                      <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      {ecoponto.horario}
                    </p>
                    <p className="mt-2 text-[10px] leading-relaxed text-muted/80">
                      {ecoponto.materiais.join(' · ')}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full shrink-0 sm:w-auto"
                    onClick={() => onVerNoMapa(ecoponto)}
                  >
                    <MapPin className="size-3.5" aria-hidden />
                    Ver no mapa
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Guia de separação
          </h2>
          <p className="hidden text-[11px] text-muted sm:block">
            O que entra e o que não entra
          </p>
        </div>

        <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {GUIA.map((item, indice) => {
            const Icone = item.icon
            return (
              <div key={item.titulo} className="border-t border-line pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-muted">
                    0{indice + 1}
                  </span>
                  <Icone className="size-4 text-muted" aria-hidden />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  {item.titulo}
                </h3>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-mangue-600">Pode: </span>
                  {item.pode}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  <span className="font-semibold text-clay">Evite: </span>
                  {item.naoPode}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Cooperativas parceiras
          </h2>
          <p className="hidden text-[11px] text-muted sm:block">
            Doe direto para quem vive da reciclagem
          </p>
        </div>

        <ul className="divide-y divide-line">
          {cooperativas.map((cooperativa) => (
            <li
              key={cooperativa.id}
              className="grid gap-2 py-3.5 sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:gap-6"
            >
              <div>
                <p className="text-sm font-semibold text-ink">{cooperativa.nome}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  {cooperativa.bairro}
                </p>
              </div>
              <p className="text-xs text-muted">{cooperativa.materiais}</p>
              <a
                href={`tel:${cooperativa.telefone.replace(/\D/g, '')}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:underline"
              >
                <Phone className="size-3.5" aria-hidden />
                {cooperativa.telefone}
                <ArrowUpRight className="size-3" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
