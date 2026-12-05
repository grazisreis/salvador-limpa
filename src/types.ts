export type Status = 'pendente' | 'atendimento' | 'resolvido'

export type Categoria =
  | 'entulho'
  | 'domestico'
  | 'volumosos'
  | 'poda'
  | 'eletronicos'

export type Urgencia = 'baixo' | 'medio' | 'critico'

export type Perfil = 'cidadao' | 'gestor'

export type Pagina =
  | 'mapa'
  | 'denunciar'
  | 'protocolos'
  | 'ecopontos'
  | 'gestor'
  | 'login'

export interface Sessao {
  papel: Perfil
  email: string
  desde: string
}

export interface Conta {
  email: string
  senha: string
  criadoEm: string
  papel: Perfil
}

export interface EventoHistorico {
  status: Status
  titulo: string
  em: string
  nota?: string
}

export interface Ocorrencia {
  id: string
  protocolo: string
  categoria: Categoria
  urgencia: Urgencia
  bairro: string
  endereco: string
  lat: number
  lng: number
  status: Status
  criadoEm: string
  atualizadoEm: string
  descricao?: string
  foto?: string
  autor: 'cidadao' | 'seed'
  historico: EventoHistorico[]
}

export interface Ecoponto {
  id: string
  nome: string
  bairro: string
  endereco: string
  lat: number
  lng: number
  horario: string
  materiais: string[]
}

export interface Cooperativa {
  id: string
  nome: string
  bairro: string
  materiais: string
  telefone: string
}

export interface NovoRegistro {
  categoria: Categoria
  urgencia: Urgencia
  bairro: string
  endereco: string
  lat: number
  lng: number
  descricao?: string
  foto?: string
}
