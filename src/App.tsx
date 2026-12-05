import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { AppShell } from './components/AppShell'
import { MapaPage } from './pages/MapaPage'
import { DenunciarPage } from './pages/DenunciarPage'
import { ProtocolosPage } from './pages/ProtocolosPage'
import { EcopontosPage } from './pages/EcopontosPage'
import { GestorPage } from './pages/GestorPage'
import { LoginPage } from './pages/LoginPage'
import type { FocoMapa } from './components/MapView'
import { COOPERATIVAS, ECOPONTOS, SEED_OCORRENCIAS } from './data/mock'
import { gerarProtocolo, load, save, uid } from './lib/utils'
import type {
  Ecoponto,
  NovoRegistro,
  Ocorrencia,
  Pagina,
  Sessao,
  Status,
} from './types'

const CHAVE_SESSAO = 'salvador-limpa:sessao'
const CHAVE_OCORRENCIAS = 'salvador-limpa:ocorrencias'

const PAGINAS_VALIDAS: Pagina[] = [
  'mapa',
  'denunciar',
  'protocolos',
  'ecopontos',
  'gestor',
  'login',
]

function lerParametro(nome: string) {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get(nome)
}

function carregarSessao(): Sessao | null {
  return load<Sessao | null>(CHAVE_SESSAO, null)
}

export default function App() {
  const [sessao, setSessao] = useState<Sessao | null>(carregarSessao)
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>(() =>
    load<Ocorrencia[]>(CHAVE_OCORRENCIAS, SEED_OCORRENCIAS),
  )
  const [pagina, setPagina] = useState<Pagina>(() => {
    const parametro = lerParametro('pagina')
    const destino =
      parametro && PAGINAS_VALIDAS.includes(parametro as Pagina)
        ? (parametro as Pagina)
        : 'mapa'
    const atual = carregarSessao()
    if (destino === 'protocolos' && atual?.papel !== 'cidadao') return 'login'
    if (destino === 'gestor' && atual?.papel !== 'gestor') return 'login'
    return destino
  })
  const [loginDestino, setLoginDestino] = useState<Pagina>(() => {
    const parametro = lerParametro('pagina')
    if (parametro === 'gestor') return 'gestor'
    if (parametro === 'protocolos') return 'protocolos'
    return 'mapa'
  })
  const [foco, setFoco] = useState<FocoMapa | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    save(CHAVE_SESSAO, sessao)
  }, [sessao])

  useEffect(() => {
    save(CHAVE_OCORRENCIAS, ocorrencias)
  }, [ocorrencias])

  useEffect(() => {
    if (!toast) return
    const temporizador = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(temporizador)
  }, [toast])

  const navegar = useCallback(
    (destino: Pagina) => {
      if (destino === 'gestor' && sessao?.papel !== 'gestor') {
        setLoginDestino('gestor')
        setPagina('login')
      } else if (destino === 'protocolos' && sessao?.papel !== 'cidadao') {
        setLoginDestino('protocolos')
        setPagina('login')
      } else {
        setPagina(destino)
      }
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [sessao],
  )

  const entrar = useCallback(
    (nova: Sessao) => {
      setSessao(nova)
      setToast(
        nova.papel === 'gestor'
          ? 'Acesso do gestor confirmado'
          : 'Sessão iniciada neste navegador',
      )
      setPagina(
        nova.papel === 'gestor'
          ? 'gestor'
          : loginDestino === 'gestor'
            ? 'mapa'
            : loginDestino,
      )
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [loginDestino],
  )

  const sair = useCallback(() => {
    setSessao(null)
    setPagina('mapa')
    setToast('Sessão encerrada neste navegador')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const criarOcorrencia = useCallback(
    (dados: NovoRegistro) => {
      const protocolo = gerarProtocolo(ocorrencias.map((item) => item.protocolo))
      const agora = new Date().toISOString()
      const nova: Ocorrencia = {
        id: uid(),
        protocolo,
        categoria: dados.categoria,
        urgencia: dados.urgencia,
        bairro: dados.bairro,
        endereco: dados.endereco,
        lat: dados.lat,
        lng: dados.lng,
        descricao: dados.descricao,
        foto: dados.foto,
        status: 'pendente',
        criadoEm: agora,
        atualizadoEm: agora,
        autor: 'cidadao',
        historico: [
          { status: 'pendente', titulo: 'Denúncia recebida', em: agora },
        ],
      }
      setOcorrencias((anteriores) => [nova, ...anteriores])
      setToast(`Denúncia ${protocolo} registrada com sucesso`)
      return protocolo
    },
    [ocorrencias],
  )

  const atualizarStatus = useCallback(
    (id: string, status: Status) => {
      const alvo = ocorrencias.find((item) => item.id === id)
      if (!alvo || alvo.status === status) return

      const agora = new Date().toISOString()
      const titulo =
        status === 'atendimento'
          ? 'Equipe de limpeza acionada'
          : status === 'resolvido'
            ? 'Local limpo e ocorrência concluída'
            : 'Ocorrência reaberta para análise'

      setOcorrencias((anteriores) =>
        anteriores.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                atualizadoEm: agora,
                historico: [
                  ...item.historico,
                  { status, titulo, em: agora },
                ],
              }
            : item,
        ),
      )

      if (alvo.autor === 'cidadao' && status === 'resolvido') {
        setToast('Ocorrência concluída pela equipe de limpeza')
      } else {
        setToast('Status atualizado com sucesso')
      }
    },
    [ocorrencias],
  )

  const restaurar = useCallback(() => {
    const confirmou = window.confirm(
      'Restaurar os dados de exemplo? As denúncias criadas neste navegador serão apagadas.',
    )
    if (!confirmou) return
    setOcorrencias(SEED_OCORRENCIAS)
    setToast('Dados de exemplo restaurados')
  }, [])

  const verEcopontoNoMapa = useCallback((ecoponto: Ecoponto) => {
    setFoco({
      id: `eco-${ecoponto.id}-${Date.now()}`,
      lat: ecoponto.lat,
      lng: ecoponto.lng,
      zoom: 16,
    })
    setPagina('mapa')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const pendentes = ocorrencias.filter((item) => item.status === 'pendente').length

  return (
    <>
      <AppShell
        pagina={pagina}
        onNavegar={navegar}
        sessao={sessao}
        onEntrar={entrar}
        onSair={sair}
        pendentes={pendentes}
      >
        {pagina === 'login' ? (
          <LoginPage
            destino={loginDestino}
            sessao={sessao}
            onEntrar={entrar}
            onSair={sair}
            onVoltar={() => navegar('mapa')}
          />
        ) : null}

        {pagina === 'mapa' ? (
          <MapaPage
            ocorrencias={ocorrencias}
            ecopontos={ECOPONTOS}
            foco={foco}
            onNavegar={navegar}
            onFocar={setFoco}
          />
        ) : null}

        {pagina === 'denunciar' ? (
          <DenunciarPage onCriar={criarOcorrencia} onNavegar={navegar} />
        ) : null}

        {pagina === 'protocolos' ? (
          <ProtocolosPage ocorrencias={ocorrencias} onNavegar={navegar} />
        ) : null}

        {pagina === 'ecopontos' ? (
          <EcopontosPage
            ecopontos={ECOPONTOS}
            cooperativas={COOPERATIVAS}
            onVerNoMapa={verEcopontoNoMapa}
          />
        ) : null}

        {pagina === 'gestor' ? (
          <GestorPage
            ocorrencias={ocorrencias}
            onAtualizarStatus={atualizarStatus}
            onRestaurar={restaurar}
          />
        ) : null}
      </AppShell>

      {toast ? (
        <div
          className="animate-fade fixed inset-x-4 bottom-24 z-50 flex items-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-medium text-paper shadow-lg sm:left-auto sm:right-6 sm:w-auto lg:bottom-6"
          role="status"
        >
          <CheckCircle2 className="size-4 shrink-0 text-ochre" aria-hidden />
          {toast}
        </div>
      ) : null}

      <div className="sr-only" aria-live="polite">
        {foco ? 'Mapa centralizado no ponto selecionado' : ''}
      </div>
    </>
  )
}
