import * as L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIAS, STATUS } from '../lib/catalog'
import type { Ecoponto, Ocorrencia } from '../types'
import { cn } from '../lib/utils'
import { pinoSvg } from '../lib/pino'

export interface FocoMapa {
  id: string
  lat: number
  lng: number
  zoom?: number
}

interface MapViewProps {
  ocorrencias: Ocorrencia[]
  ecopontos: Ecoponto[]
  onSelectOcorrencia: (ocorrencia: Ocorrencia) => void
  onSelectEcoponto?: (ecoponto: Ecoponto) => void
  foco?: FocoMapa | null
  className?: string
}

function escapar(texto: string) {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function MapView({
  ocorrencias,
  ecopontos,
  onSelectOcorrencia,
  onSelectEcoponto,
  foco,
  className,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const camadaRef = useRef<L.LayerGroup | null>(null)
  const [pronto, setPronto] = useState(false)

  const selecionarRef = useRef(onSelectOcorrencia)
  const selecionarEcoRef = useRef(onSelectEcoponto)

  useEffect(() => {
    selecionarRef.current = onSelectOcorrencia
  }, [onSelectOcorrencia])

  useEffect(() => {
    selecionarEcoRef.current = onSelectEcoponto
  }, [onSelectEcoponto])

  useEffect(() => {
    const container = containerRef.current
    if (!container || mapRef.current) return

    const map = L.map(container, {
      center: [-12.9714, -38.5014],
      zoom: 12,
      zoomControl: false,
      scrollWheelZoom: true,
    })

    L.control.zoom({ position: 'topright' }).addTo(map)

    // Camada satélite como padrão (Esri World Imagery, sem chave de API),
    // com opção de voltar ao mapa de ruas do OpenStreetMap.
    const satelite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        maxNativeZoom: 19,
        attribution:
          'Tiles &copy; Esri, Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      },
    )

    const ruas = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })

    satelite.addTo(map)

    L.control
      .layers(
        { Satélite: satelite, 'Mapa de ruas': ruas },
        undefined,
        { position: 'topright', collapsed: true },
      )
      .addTo(map)

    camadaRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const observador = new ResizeObserver(() => map.invalidateSize())
    observador.observe(container)

    const temporizador = window.setTimeout(() => map.invalidateSize(), 200)
    setPronto(true)

    return () => {
      window.clearTimeout(temporizador)
      observador.disconnect()
      map.remove()
      mapRef.current = null
      camadaRef.current = null
    }
  }, [])

  useEffect(() => {
    const camada = camadaRef.current
    if (!camada) return

    camada.clearLayers()

    for (const ponto of ecopontos) {
      const icone = L.divIcon({
        className: '',
        html: `<div class="sl-pin sl-pin--eco">${pinoSvg(
          '#0b6f86',
          '<text x="15" y="19.5" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="11" font-weight="800" fill="#ffffff">E</text>',
        )}</div>`,
        iconSize: [30, 40],
        iconAnchor: [15, 40],
        popupAnchor: [0, -42],
      })

      L.marker([ponto.lat, ponto.lng], { icon: icone, title: ponto.nome })
        .addTo(camada)
        .bindTooltip(
          `<strong>${escapar(ponto.nome)}</strong><br/>${escapar(ponto.bairro)} · Ecoponto`,
          { direction: 'top', offset: [0, -38], opacity: 1 },
        )
        .on('click', () => selecionarEcoRef.current?.(ponto))
    }

    for (const ocorrencia of ocorrencias) {
      const status = STATUS[ocorrencia.status]
      const critico =
        ocorrencia.urgencia === 'critico' && ocorrencia.status !== 'resolvido'

      const icone = L.divIcon({
        className: '',
        html: `<div class="sl-pin ${critico ? 'sl-pin--critical' : ''}">${pinoSvg(status.pin)}</div>`,
        iconSize: [30, 40],
        iconAnchor: [15, 40],
        popupAnchor: [0, -42],
      })

      L.marker([ocorrencia.lat, ocorrencia.lng], {
        icon: icone,
        title: ocorrencia.protocolo,
        riseOnHover: true,
      })
        .addTo(camada)
        .bindTooltip(
          `<strong>${ocorrencia.protocolo}</strong><br/>${escapar(
            CATEGORIAS[ocorrencia.categoria].curto,
          )} · ${escapar(ocorrencia.bairro)}`,
          { direction: 'top', offset: [0, -38], opacity: 1 },
        )
        .on('click', () => selecionarRef.current(ocorrencia))
    }
  }, [ocorrencias, ecopontos, pronto])

  useEffect(() => {
    if (!foco || !mapRef.current) return
    mapRef.current.flyTo([foco.lat, foco.lng], foco.zoom ?? 15, { duration: 0.9 })
  }, [foco, pronto])

  return (
    <div
      ref={containerRef}
      className={cn('z-0 h-full min-h-[280px] w-full', className)}
      role="application"
      aria-label="Mapa interativo de ocorrências e ecopontos de Salvador"
    />
  )
}
