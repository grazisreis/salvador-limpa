import { useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  ImagePlus,
  Info,
  LocateFixed,
  MapPin,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react'
import { BAIRROS, CATEGORIAS, URGENCIAS, bairroMaisProximo, centroDoBairro } from '../lib/catalog'
import type { Categoria, NovoRegistro, Pagina, Urgencia } from '../types'
import { cn, fileToDataUrl } from '../lib/utils'
import { Button, Card, Field, Input, PageHeader, Select } from '../components/ui'

const PASSOS = ['Foto', 'Local', 'Detalhes']

const DICAS = [
  'Enquadre o resíduo sem sair da calçada ou do carro.',
  'Informe um ponto de referência que a equipe reconheça.',
  'Não toque em materiais cortantes, químicos ou em áreas de risco.',
]

interface EnderecoNominatim {
  road?: string
  pedestrian?: string
  footway?: string
  residential?: string
  path?: string
  house_number?: string
  suburb?: string
  neighbourhood?: string
  city_district?: string
}

interface RespostaNominatim {
  address?: EnderecoNominatim
}

function normalizarTexto(valor: string) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function encontrarBairro(valor?: string) {
  if (!valor) return null
  const alvo = normalizarTexto(valor)
  const exato = BAIRROS.find((bairro) => normalizarTexto(bairro.nome) === alvo)
  if (exato) return exato.nome
  const parcial = BAIRROS.find((bairro) => {
    const nome = normalizarTexto(bairro.nome)
    return alvo.includes(nome) || nome.includes(alvo)
  })
  return parcial?.nome ?? null
}

export function DenunciarPage({
  onCriar,
  onNavegar,
}: {
  onCriar: (dados: NovoRegistro) => string
  onNavegar: (pagina: Pagina) => void
}) {
  const [passo, setPasso] = useState(1)
  const [foto, setFoto] = useState<string | undefined>()
  const [bairro, setBairro] = useState('')
  const [endereco, setEndereco] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [geoStatus, setGeoStatus] = useState<
    'idle' | 'carregando' | 'preenchendo' | 'ok' | 'erro'
  >('idle')
  const [categoria, setCategoria] = useState<Categoria | null>(null)
  const [urgencia, setUrgencia] = useState<Urgencia>('medio')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState('')
  const [protocolo, setProtocolo] = useState<string | null>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galeriaRef = useRef<HTMLInputElement>(null)

  async function aoEscolherFoto(arquivo: File | undefined) {
    if (!arquivo) return
    if (!arquivo.type.startsWith('image/')) {
      setErro('Selecione um arquivo de imagem.')
      return
    }
    try {
      const dataUrl = await fileToDataUrl(arquivo)
      setFoto(dataUrl)
      setErro('')
    } catch {
      setErro('Não foi possível carregar a imagem. Tente outra foto.')
    }
  }

  async function preencherEndereco(lat: number, lng: number, bairroGps: string) {
    let sugestao = `Localização por GPS: ${bairroGps}`
    let bairroDetectado = bairroGps

    try {
      const controlador = new AbortController()
      const temporizador = window.setTimeout(() => controlador.abort(), 8_000)
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=pt-BR`
      const resposta = await fetch(url, {
        signal: controlador.signal,
        headers: { Accept: 'application/json' },
      })
      window.clearTimeout(temporizador)

      if (resposta.ok) {
        const dados = (await resposta.json()) as RespostaNominatim
        const endereco = dados.address ?? {}
        const candidato =
          encontrarBairro(endereco.suburb) ??
          encontrarBairro(endereco.neighbourhood) ??
          encontrarBairro(endereco.city_district)

        if (candidato) {
          bairroDetectado = candidato
          setBairro((atual) =>
            atual === '' || atual === bairroGps ? candidato : atual,
          )
        }

        const via =
          endereco.road ??
          endereco.pedestrian ??
          endereco.footway ??
          endereco.residential ??
          endereco.path

        if (via) {
          sugestao = `${via}${
            endereco.house_number ? `, ${endereco.house_number}` : ', s/n'
          }, ${bairroDetectado}`
        }
      }
    } catch {
      // Sem internet ou limite do serviço: mantém a referência pelo bairro.
    }

    setEndereco((atual) =>
      atual.trim().length >= 5 ? atual : sugestao.slice(0, 140),
    )
    setGeoStatus('ok')
  }

  function usarLocalizacao() {
    if (!('geolocation' in navigator)) {
      setGeoStatus('erro')
      setErro('A localização não está disponível neste dispositivo.')
      return
    }
    setGeoStatus('carregando')
    setErro('')
    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        const lat = posicao.coords.latitude
        const lng = posicao.coords.longitude
        const bairroGps = bairroMaisProximo(lat, lng)
        setCoords({ lat, lng })
        setBairro(bairroGps)
        setGeoStatus('preenchendo')
        void preencherEndereco(lat, lng, bairroGps)
      },
      () => {
        setGeoStatus('erro')
        setErro('Não foi possível obter sua localização. Selecione o bairro abaixo.')
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }

  function escolherBairro(nome: string) {
    setBairro(nome)
    if (!nome) {
      setCoords(null)
      return
    }
    const centro = centroDoBairro(nome)
    setCoords({
      lat: centro.lat + (Math.random() - 0.5) * 0.006,
      lng: centro.lng + (Math.random() - 0.5) * 0.006,
    })
  }

  function avancar() {
    setErro('')
    if (passo === 1) {
      setPasso(2)
      return
    }
    if (passo === 2) {
      if (!bairro) {
        setErro('Selecione o bairro da ocorrência.')
        return
      }
      if (endereco.trim().length < 5) {
        setErro('Informe o endereço com um ponto de referência.')
        return
      }
      setPasso(3)
    }
  }

  function enviar() {
    setErro('')
    if (!categoria) {
      setErro('Escolha a categoria do resíduo.')
      return
    }
    if (!bairro || endereco.trim().length < 5) {
      setErro('Volte e confirme o bairro e o endereço.')
      return
    }
    const base = coords ?? centroDoBairro(bairro)
    const novoProtocolo = onCriar({
      categoria,
      urgencia,
      bairro,
      endereco: endereco.trim(),
      lat: base.lat,
      lng: base.lng,
      descricao: descricao.trim() || undefined,
      foto,
    })
    setProtocolo(novoProtocolo)
  }

  function reiniciar() {
    setPasso(1)
    setFoto(undefined)
    setBairro('')
    setEndereco('')
    setCoords(null)
    setGeoStatus('idle')
    setCategoria(null)
    setUrgencia('medio')
    setDescricao('')
    setErro('')
    setProtocolo(null)
  }

  if (protocolo) {
    return (
      <div className="animate-fade mx-auto max-w-lg">
        <Card className="overflow-hidden">
          <div className="bg-mangue px-6 py-8 text-paper">
            <span className="grid size-12 place-items-center rounded-full border border-paper/25 bg-paper/10">
              <CheckCircle2 className="size-6" aria-hidden />
            </span>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/55">
              Registro concluído
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold leading-tight">
              Denúncia enviada
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-paper/70">
              A equipe de limpeza urbana já recebeu seu registro e vai avaliar o local.
            </p>
          </div>

          <div className="p-6">
            <div className="rounded-lg border border-dashed border-line bg-paper px-4 py-5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Número do protocolo
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-ink">
                {protocolo}
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Guarde este número para acompanhar o atendimento.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" className="flex-1" onClick={reiniciar}>
                <Camera className="size-4" aria-hidden />
                Nova denúncia
              </Button>
              <Button className="flex-1" onClick={() => onNavegar('protocolos')}>
                <ClipboardList className="size-4" aria-hidden />
                Acompanhar
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="animate-fade">
      <PageHeader
        eyebrow="Nova ocorrência"
        titulo="Registrar denúncia"
        descricao="Três passos para avisar a equipe de limpeza sobre um descarte irregular. Não é necessário criar conta."
      />

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-8 space-y-6">
            <div className="border-l-2 border-clay pl-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Antes de enviar
              </p>
              <ol className="mt-3 space-y-3">
                {DICAS.map((dica, indice) => (
                  <li key={dica} className="flex gap-2.5 text-xs leading-relaxed text-muted">
                    <span className="font-mono text-[10px] font-semibold text-clay">
                      0{indice + 1}
                    </span>
                    {dica}
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-clay">
                <ShieldAlert className="size-4" aria-hidden />
                Em caso de risco
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Se houver fumaça, fogo, fiação exposta ou risco de desabamento, contate os
                serviços de emergência antes de registrar.
              </p>
            </div>

            <p className="text-[11px] leading-relaxed text-muted">
              O protocolo é gerado na hora. Você acompanha cada etapa em{' '}
              <button
                type="button"
                onClick={() => onNavegar('protocolos')}
                className="font-semibold text-mangue underline-offset-2 hover:underline"
              >
                Protocolos
              </button>
              .
            </p>
          </div>
        </aside>

        <Card className="overflow-hidden">
          {/* Etapas */}
          <div className="border-b border-line px-5 py-4">
            <div className="flex items-center">
              {PASSOS.map((titulo, indice) => {
                const numero = indice + 1
                const concluido = passo > numero
                const atual = passo === numero
                return (
                  <div
                    key={titulo}
                    className="flex flex-1 items-center gap-2 last:flex-none"
                  >
                    <span
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold transition',
                        concluido && 'bg-mangue text-paper',
                        atual && 'border border-mangue bg-mangue/10 text-mangue',
                        !concluido && !atual && 'border border-line text-muted',
                      )}
                    >
                      {concluido ? (
                        <Check className="size-3.5" aria-hidden />
                      ) : (
                        numero
                      )}
                    </span>
                    <span
                      className={cn(
                        'hidden text-[11px] font-semibold sm:block',
                        atual || concluido ? 'text-ink' : 'text-muted',
                      )}
                    >
                      {titulo}
                    </span>
                    {indice < PASSOS.length - 1 ? (
                      <span
                        className={cn(
                          'mx-2 h-px flex-1',
                          passo > numero ? 'bg-mangue' : 'bg-line',
                        )}
                      />
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {passo === 1 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Foto do local
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Uma imagem ajuda a equipe a entender o volume e a urgência. A foto é
                    opcional.
                  </p>
                </div>

                {foto ? (
                  <div className="relative overflow-hidden rounded-lg border border-line">
                    <img
                      src={foto}
                      alt="Prévia da foto da ocorrência"
                      className="h-56 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setFoto(undefined)}
                      className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-ink/70 text-paper backdrop-blur transition hover:bg-ink"
                      aria-label="Remover foto"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-paper/60 px-6 py-10 text-center">
                    <span className="grid size-12 place-items-center rounded-md border border-line bg-surface text-muted">
                      <ImagePlus className="size-5" aria-hidden />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-ink">
                      Adicione uma foto da ocorrência
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      JPG ou PNG · a imagem é reduzida automaticamente
                    </p>
                  </div>
                )}

                <input
                  ref={cameraRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(evento) => {
                    void aoEscolherFoto(evento.target.files?.[0])
                    evento.target.value = ''
                  }}
                />
                <input
                  ref={galeriaRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(evento) => {
                    void aoEscolherFoto(evento.target.files?.[0])
                    evento.target.value = ''
                  }}
                />

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button className="flex-1" onClick={() => cameraRef.current?.click()}>
                    <Camera className="size-4" aria-hidden />
                    Tirar foto
                  </Button>
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => galeriaRef.current?.click()}
                  >
                    <ImagePlus className="size-4" aria-hidden />
                    Escolher arquivo
                  </Button>
                </div>

                <div className="flex gap-2 rounded-lg bg-ocean/10 p-3 text-[11px] leading-relaxed text-ocean">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <p>
                    Você pode continuar sem imagem. A foto acelera a triagem, mas não é
                    obrigatória.
                  </p>
                </div>
              </div>
            ) : null}

            {passo === 2 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Onde está o resíduo?
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Use sua localização atual para preencher bairro e endereço
                    automaticamente, ou informe os dados manualmente.
                  </p>
                </div>

                <Button
                  variant="ocean"
                  className="w-full"
                  onClick={usarLocalizacao}
                  disabled={
                    geoStatus === 'carregando' || geoStatus === 'preenchendo'
                  }
                >
                  <LocateFixed className="size-4" aria-hidden />
                  {geoStatus === 'carregando'
                    ? 'Obtendo localização…'
                    : geoStatus === 'preenchendo'
                      ? 'Preenchendo bairro e endereço…'
                      : 'Usar minha localização'}
                </Button>

                {geoStatus === 'preenchendo' ? (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-ocean">
                    <LocateFixed className="size-4 animate-pulse" aria-hidden />
                    Identificando o endereço a partir do GPS…
                  </p>
                ) : null}

                {geoStatus === 'ok' ? (
                  <div className="rounded-lg border border-mangue/20 bg-mangue/5 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-mangue">
                      <CheckCircle2 className="size-4" aria-hidden />
                      Localização adicionada
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      Bairro e endereço foram preenchidos automaticamente. Revise os
                      campos antes de continuar.
                    </p>
                  </div>
                ) : null}

                <div className="flex items-center gap-3">
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                    ou informe
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>

                <Field label="Bairro" required>
                  <Select
                    value={bairro}
                    onChange={(evento) => escolherBairro(evento.target.value)}
                  >
                    <option value="">Selecione o bairro</option>
                    {BAIRROS.map((item) => (
                      <option key={item.nome} value={item.nome}>
                        {item.nome}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field
                  label="Endereço e referência"
                  required
                  hint="Ex.: Rua da Paciência, 88, em frente ao mercado."
                >
                  <Input
                    value={endereco}
                    onChange={(evento) => setEndereco(evento.target.value)}
                    placeholder="Rua, número e ponto de referência"
                    maxLength={140}
                  />
                </Field>

                <div className="flex gap-2 rounded-lg bg-ocean/10 p-3 text-[11px] leading-relaxed text-ocean">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <p>
                    A localização serve apenas para direcionar a equipe. A denúncia pode ser
                    anônima.
                  </p>
                </div>
              </div>
            ) : null}

            {passo === 3 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    O que você está vendo?
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Classifique o resíduo e indique a urgência do atendimento.
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-[13px] font-semibold text-ink">
                    Categoria <span className="text-clay">*</span>
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {(Object.keys(CATEGORIAS) as Categoria[]).map((chave) => {
                      const info = CATEGORIAS[chave]
                      const Icone = info.icon
                      const ativo = categoria === chave
                      return (
                        <button
                          key={chave}
                          type="button"
                          onClick={() => {
                            setCategoria(chave)
                            setErro('')
                          }}
                          aria-pressed={ativo}
                          className={cn(
                            'flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition',
                            ativo
                              ? 'border-mangue bg-mangue/5'
                              : 'border-line bg-surface hover:border-mangue/30',
                          )}
                        >
                          <span
                            className={cn(
                              'grid size-8 place-items-center rounded-md',
                              ativo
                                ? 'bg-mangue text-paper'
                                : 'bg-paper text-muted',
                            )}
                          >
                            <Icone className="size-4" aria-hidden />
                          </span>
                          <span className="text-[11px] font-semibold leading-tight text-ink">
                            {info.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[13px] font-semibold text-ink">
                    Urgência
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(Object.keys(URGENCIAS) as Urgencia[]).map((chave) => {
                      const info = URGENCIAS[chave]
                      const ativo = urgencia === chave
                      const cor =
                        chave === 'critico'
                          ? 'bg-clay'
                          : chave === 'medio'
                            ? 'bg-ochre'
                            : 'bg-muted'
                      return (
                        <button
                          key={chave}
                          type="button"
                          onClick={() => setUrgencia(chave)}
                          aria-pressed={ativo}
                          className={cn(
                            'flex items-start gap-2 rounded-lg border p-3 text-left transition',
                            ativo
                              ? 'border-ink bg-surface'
                              : 'border-line bg-surface hover:border-ink/30',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-1 size-2 shrink-0 rounded-full',
                              cor,
                            )}
                          />
                          <span>
                            <span className="block text-xs font-semibold text-ink">
                              {info.label}
                            </span>
                            <span className="mt-0.5 block text-[10px] leading-snug text-muted">
                              {info.descricao}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <Field label="Descrição (opcional)" hint="Máximo de 300 caracteres.">
                  <textarea
                    value={descricao}
                    onChange={(evento) => setDescricao(evento.target.value)}
                    maxLength={300}
                    rows={3}
                    placeholder="Volume, cheiro, se bloqueia a passagem…"
                    className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2.5 text-base text-ink transition placeholder:text-muted/70 focus:border-mangue-600 focus:ring-1 focus:ring-mangue-600 sm:text-sm"
                  />
                </Field>

                <div className="rounded-lg border border-line bg-paper/60 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Resumo
                  </p>
                  <dl className="mt-2 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Bairro</dt>
                      <dd className="text-right font-semibold text-ink">
                        {bairro || 'Não informado'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="shrink-0 text-muted">Endereço</dt>
                      <dd className="max-w-[70%] break-words text-right font-semibold text-ink">
                        {endereco || 'Não informado'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Categoria</dt>
                      <dd className="text-right font-semibold text-ink">
                        {categoria ? CATEGORIAS[categoria].curto : 'Não informada'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Urgência</dt>
                      <dd className="text-right font-semibold text-ink">
                        {URGENCIAS[urgencia].label}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Foto</dt>
                      <dd className="text-right font-semibold text-ink">
                        {foto ? 'Anexada' : 'Sem foto'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            ) : null}

            {erro ? (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-clay/25 bg-clay/10 p-3 text-xs text-clay">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {erro}
              </div>
            ) : null}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  setErro('')
                  if (passo === 1) {
                    onNavegar('mapa')
                  } else {
                    setPasso(passo - 1)
                  }
                }}
              >
                <ArrowLeft className="size-4" aria-hidden />
                {passo === 1 ? 'Cancelar' : 'Voltar'}
              </Button>

              {passo < 3 ? (
                <Button
                  onClick={avancar}
                  disabled={
                    passo === 2 &&
                    (geoStatus === 'carregando' || geoStatus === 'preenchendo')
                  }
                >
                  Continuar
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              ) : (
                <Button onClick={enviar}>
                  <Send className="size-4" aria-hidden />
                  Enviar denúncia
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted lg:hidden">
        <MapPin className="size-3" aria-hidden />
        Seu endereço não aparece publicamente.
      </p>
    </div>
  )
}
