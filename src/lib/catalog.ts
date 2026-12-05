import type { LucideIcon } from 'lucide-react'
import {
  Laptop,
  Package,
  Sofa,
  Trash2,
  TreePine,
} from 'lucide-react'
import type { Categoria, Status, Urgencia } from '../types'

export interface CategoriaInfo {
  label: string
  curto: string
  descricao: string
  icon: LucideIcon
  pesoKg: number
}

export const CATEGORIAS: Record<Categoria, CategoriaInfo> = {
  entulho: {
    label: 'Entulho / Construção',
    curto: 'Entulho',
    descricao: 'Restos de obra, tijolos, areia, concreto e madeira.',
    icon: Package,
    pesoKg: 850,
  },
  domestico: {
    label: 'Lixo doméstico acumulado',
    curto: 'Doméstico',
    descricao: 'Sacos de lixo, restos de comida e rejeitos em geral.',
    icon: Trash2,
    pesoKg: 60,
  },
  volumosos: {
    label: 'Móveis / Volumosos',
    curto: 'Volumosos',
    descricao: 'Sofás, colchões, geladeiras e móveis velhos.',
    icon: Sofa,
    pesoKg: 120,
  },
  poda: {
    label: 'Poda de árvore',
    curto: 'Poda',
    descricao: 'Galhos, folhas e troncos de poda ou queda.',
    icon: TreePine,
    pesoKg: 200,
  },
  eletronicos: {
    label: 'Eletrônicos / Recicláveis',
    curto: 'Eletrônicos',
    descricao: 'Pilhas, eletrodomésticos, cabos e recicláveis.',
    icon: Laptop,
    pesoKg: 40,
  },
}

export interface StatusInfo {
  label: string
  curto: string
  pin: string
  badge: string
  dot: string
}

export const STATUS: Record<Status, StatusInfo> = {
  pendente: {
    label: 'Pendente',
    curto: 'Pendente',
    pin: '#a94f2e',
    badge: 'text-clay',
    dot: 'bg-clay',
  },
  atendimento: {
    label: 'Em atendimento',
    curto: 'Em atendimento',
    pin: '#b07a22',
    badge: 'text-ochre',
    dot: 'bg-ochre',
  },
  resolvido: {
    label: 'Resolvido',
    curto: 'Resolvido',
    pin: '#1a5a49',
    badge: 'text-mangue-600',
    dot: 'bg-mangue-600',
  },
}

export interface UrgenciaInfo {
  label: string
  descricao: string
  badge: string
}

export const URGENCIAS: Record<Urgencia, UrgenciaInfo> = {
  baixo: {
    label: 'Baixo',
    descricao: 'Sem risco imediato. Pode aguardar a rota normal.',
    badge: 'text-muted',
  },
  medio: {
    label: 'Médio',
    descricao: 'Incomoda a vizinhança ou ocupa a calçada.',
    badge: 'text-ochre',
  },
  critico: {
    label: 'Crítico',
    descricao: 'Obstrui via, bueiro ou oferece risco à saúde.',
    badge: 'text-clay',
  },
}

export const BAIRROS: { nome: string; lat: number; lng: number }[] = [
  { nome: 'Barra', lat: -13.0067, lng: -38.5326 },
  { nome: 'Pituba', lat: -12.99, lng: -38.46 },
  { nome: 'Itapuã', lat: -12.947, lng: -38.352 },
  { nome: 'Pelourinho', lat: -12.9718, lng: -38.5087 },
  { nome: 'Brotas', lat: -12.99, lng: -38.49 },
  { nome: 'Cajazeiras', lat: -12.9, lng: -38.43 },
  { nome: 'Liberdade', lat: -12.97, lng: -38.49 },
  { nome: 'Rio Vermelho', lat: -13.012, lng: -38.49 },
  { nome: 'Cabula', lat: -12.96, lng: -38.47 },
  { nome: 'Imbuí', lat: -12.98, lng: -38.44 },
  { nome: 'Ondina', lat: -13.008, lng: -38.508 },
  { nome: 'Pirajá', lat: -12.93, lng: -38.47 },
  { nome: 'São Caetano', lat: -12.95, lng: -38.5 },
  { nome: 'Stella Maris', lat: -12.94, lng: -38.34 },
  { nome: 'Pau da Lima', lat: -12.93, lng: -38.45 },
  { nome: 'Fazenda Grande', lat: -12.92, lng: -38.44 },
  { nome: 'Mussurunga', lat: -12.95, lng: -38.39 },
  { nome: 'Águas Claras', lat: -12.94, lng: -38.42 },
]

export function centroDoBairro(nome: string) {
  return BAIRROS.find((b) => b.nome === nome) ?? BAIRROS[0]
}

/** Retorna o bairro cadastrado mais próximo de uma coordenada. */
export function bairroMaisProximo(lat: number, lng: number) {
  let melhor = BAIRROS[0]
  let menorDistancia = Number.POSITIVE_INFINITY

  for (const bairro of BAIRROS) {
    const dLat = ((bairro.lat - lat) * Math.PI) / 180
    const dLng = ((bairro.lng - lng) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat * Math.PI) / 180) *
        Math.cos((bairro.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2
    const distancia = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    if (distancia < menorDistancia) {
      menorDistancia = distancia
      melhor = bairro
    }
  }

  return melhor.nome
}

export const MATERIAIS_ECOPONTO = [
  'Recicláveis',
  'Eletrônicos',
  'Óleo de cozinha',
  'Entulho',
  'Volumosos',
  'Pilhas e baterias',
] as const
