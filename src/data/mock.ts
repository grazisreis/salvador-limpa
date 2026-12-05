import type {
  Categoria,
  Cooperativa,
  Ecoponto,
  EventoHistorico,
  Ocorrencia,
  Status,
  Urgencia,
} from '../types'
import { centroDoBairro } from '../lib/catalog'

interface SeedConfig {
  protocolo: string
  categoria: Categoria
  urgencia: Urgencia
  bairro: string
  endereco: string
  status: Status
  dias: number
  descricao: string
  autor?: 'cidadao' | 'seed'
  deslocamento?: [number, number]
}

function montarHistorico(status: Status, dias: number): EventoHistorico[] {
  const agora = Date.now()
  const inicio = agora - Math.max(dias, 0.25) * 86_400_000
  const intervalo = agora - inicio
  const em = (fracao: number) => new Date(inicio + intervalo * fracao).toISOString()

  const eventos: EventoHistorico[] = [
    { status: 'pendente', titulo: 'Denúncia recebida', em: em(0) },
  ]

  if (status === 'pendente') return eventos

  eventos.push({ status: 'atendimento', titulo: 'Em análise pela equipe', em: em(0.25) })
  eventos.push({ status: 'atendimento', titulo: 'Equipe de limpeza a caminho', em: em(0.55) })

  if (status === 'atendimento') return eventos

  eventos.push({
    status: 'resolvido',
    titulo: 'Local limpo e ocorrência concluída',
    em: em(1),
  })
  return eventos
}

function criarOcorrencia(config: SeedConfig): Ocorrencia {
  const centro = centroDoBairro(config.bairro)
  const [dLat, dLng] = config.deslocamento ?? [0, 0]
  const historico = montarHistorico(config.status, config.dias)

  return {
    id: config.protocolo.toLowerCase().replace(/[^a-z0-9]/g, ''),
    protocolo: config.protocolo,
    categoria: config.categoria,
    urgencia: config.urgencia,
    bairro: config.bairro,
    endereco: config.endereco,
    lat: centro.lat + dLat,
    lng: centro.lng + dLng,
    status: config.status,
    criadoEm: historico[0].em,
    atualizadoEm: historico[historico.length - 1].em,
    descricao: config.descricao,
    autor: config.autor ?? 'seed',
    historico,
  }
}

const seeds: SeedConfig[] = [
  {
    protocolo: '#SSA-2026-1042',
    categoria: 'entulho',
    urgencia: 'critico',
    bairro: 'Pituba',
    endereco: 'Av. Paulo VI, 1200, próximo à estação de ônibus',
    status: 'pendente',
    dias: 1,
    descricao:
      'Restos de obra jogados na calçada, bloqueando a passagem de pedestres e parte da via.',
    autor: 'cidadao',
    deslocamento: [0.002, 0.004],
  },
  {
    protocolo: '#SSA-2026-1039',
    categoria: 'volumosos',
    urgencia: 'medio',
    bairro: 'Barra',
    endereco: 'Rua Marquês de Caravelas, 45',
    status: 'atendimento',
    dias: 2,
    descricao: 'Sofá e colchão abandonados na calçada em frente ao condomínio.',
    deslocamento: [-0.002, 0.003],
  },
  {
    protocolo: '#SSA-2026-1051',
    categoria: 'domestico',
    urgencia: 'critico',
    bairro: 'Itapuã',
    endereco: 'Av. Dorival Caymmi, 890, em frente à praça',
    status: 'pendente',
    dias: 0,
    descricao:
      'Acúmulo de sacos de lixo há três dias. Há mau cheiro e presença de animais.',
    deslocamento: [0.003, -0.004],
  },
  {
    protocolo: '#SSA-2026-1012',
    categoria: 'entulho',
    urgencia: 'baixo',
    bairro: 'Pelourinho',
    endereco: 'Largo do Pelourinho, 12',
    status: 'resolvido',
    dias: 6,
    descricao: 'Entulho de reforma deixado após o horário comercial.',
    deslocamento: [0.001, 0.001],
  },
  {
    protocolo: '#SSA-2026-1047',
    categoria: 'poda',
    urgencia: 'medio',
    bairro: 'Brotas',
    endereco: 'Rua General Labatut, 300',
    status: 'atendimento',
    dias: 3,
    descricao: 'Galhos de poda acumulados na esquina, avançando sobre a via.',
    autor: 'cidadao',
    deslocamento: [-0.003, 0.002],
  },
  {
    protocolo: '#SSA-2026-1053',
    categoria: 'domestico',
    urgencia: 'critico',
    bairro: 'Cajazeiras',
    endereco: 'Av. Engenheiro Raymundo Carlos, 55',
    status: 'pendente',
    dias: 1,
    descricao: 'Lixo doméstico descartado em terreno vazio, atraindo insetos e roedores.',
    deslocamento: [0.004, 0.003],
  },
  {
    protocolo: '#SSA-2026-1008',
    categoria: 'eletronicos',
    urgencia: 'baixo',
    bairro: 'Liberdade',
    endereco: 'Av. Lima e Silva, 210',
    status: 'resolvido',
    dias: 8,
    descricao: 'Monitor e gabinetes antigos descartados na calçada.',
    autor: 'cidadao',
    deslocamento: [0.002, -0.003],
  },
  {
    protocolo: '#SSA-2026-1021',
    categoria: 'domestico',
    urgencia: 'medio',
    bairro: 'Rio Vermelho',
    endereco: 'Rua da Paciência, 88',
    status: 'resolvido',
    dias: 5,
    descricao: 'Sacos de lixo fora do horário de coleta na frente do bar.',
    deslocamento: [-0.002, 0.002],
  },
  {
    protocolo: '#SSA-2026-1049',
    categoria: 'entulho',
    urgencia: 'critico',
    bairro: 'Cabula',
    endereco: 'Rua Silveira Martins, 700',
    status: 'pendente',
    dias: 2,
    descricao:
      'Entulho obstruindo bueiro e parte da rua. Risco de alagamento com a chuva.',
    deslocamento: [0.003, 0.001],
  },
  {
    protocolo: '#SSA-2026-1015',
    categoria: 'volumosos',
    urgencia: 'baixo',
    bairro: 'Imbuí',
    endereco: 'Av. Jorge Amado, 150',
    status: 'resolvido',
    dias: 10,
    descricao: 'Móveis velhos deixados na área comum do conjunto.',
    deslocamento: [-0.003, -0.002],
  },
  {
    protocolo: '#SSA-2026-1044',
    categoria: 'poda',
    urgencia: 'baixo',
    bairro: 'Ondina',
    endereco: 'Av. Oceânica, 2400',
    status: 'pendente',
    dias: 4,
    descricao: 'Galhos e folhas acumulados no canteiro central.',
    deslocamento: [0.001, -0.002],
  },
  {
    protocolo: '#SSA-2026-1050',
    categoria: 'domestico',
    urgencia: 'critico',
    bairro: 'Pirajá',
    endereco: 'Rua São Bartolomeu, 30',
    status: 'atendimento',
    dias: 2,
    descricao: 'Lixo acumulado próximo a uma boca de lobo, com risco de entupimento.',
    deslocamento: [0.002, 0.003],
  },
  {
    protocolo: '#SSA-2026-1036',
    categoria: 'entulho',
    urgencia: 'medio',
    bairro: 'São Caetano',
    endereco: 'Rua do Uruguay, 15',
    status: 'pendente',
    dias: 3,
    descricao: 'Restos de reforma na calçada, dificultando a passagem.',
    deslocamento: [-0.001, 0.002],
  },
  {
    protocolo: '#SSA-2026-1005',
    categoria: 'eletronicos',
    urgencia: 'baixo',
    bairro: 'Stella Maris',
    endereco: 'Alameda do Mar, 9',
    status: 'resolvido',
    dias: 12,
    descricao: 'Pilhas e pequenos eletrônicos descartados incorretamente.',
    deslocamento: [0.002, -0.002],
  },
  {
    protocolo: '#SSA-2026-1054',
    categoria: 'domestico',
    urgencia: 'critico',
    bairro: 'Fazenda Grande',
    endereco: 'Rua da Esperança, 77',
    status: 'pendente',
    dias: 0,
    descricao: 'Lixo doméstico jogado em encosta, com risco de escorregamento.',
    deslocamento: [0.003, 0.002],
  },
  {
    protocolo: '#SSA-2026-1041',
    categoria: 'poda',
    urgencia: 'medio',
    bairro: 'Mussurunga',
    endereco: 'Av. Paralela, 3000',
    status: 'atendimento',
    dias: 3,
    descricao: 'Poda de árvore deixada sobre a ciclovia.',
    deslocamento: [-0.002, 0.003],
  },
  {
    protocolo: '#SSA-2026-1056',
    categoria: 'domestico',
    urgencia: 'medio',
    bairro: 'Pituba',
    endereco: 'Rua dos Tupinambás, 210',
    status: 'resolvido',
    dias: 4,
    descricao: 'Sacos de lixo deixados na calçada após o horário da coleta.',
    deslocamento: [-0.003, 0.002],
  },
  {
    protocolo: '#SSA-2026-1057',
    categoria: 'entulho',
    urgencia: 'medio',
    bairro: 'Pituba',
    endereco: 'Av. Manoel Dias da Silva, 1500',
    status: 'atendimento',
    dias: 2,
    descricao: 'Entulho de pequena reforma ocupando parte da calçada.',
    deslocamento: [0.003, -0.002],
  },
  {
    protocolo: '#SSA-2026-1058',
    categoria: 'volumosos',
    urgencia: 'baixo',
    bairro: 'Cajazeiras',
    endereco: 'Rua da Paz, 45',
    status: 'pendente',
    dias: 5,
    descricao: 'Colchão e armário velhos descartados na esquina.',
    deslocamento: [-0.002, -0.003],
  },
  {
    protocolo: '#SSA-2026-1059',
    categoria: 'poda',
    urgencia: 'medio',
    bairro: 'Cajazeiras',
    endereco: 'Av. Aliomar Baleeiro, 800',
    status: 'resolvido',
    dias: 7,
    descricao: 'Galhos de poda acumulados no canteiro central.',
    deslocamento: [0.003, 0.004],
  },
  {
    protocolo: '#SSA-2026-1060',
    categoria: 'entulho',
    urgencia: 'critico',
    bairro: 'Itapuã',
    endereco: 'Rua K, 120, próximo ao canal',
    status: 'pendente',
    dias: 1,
    descricao: 'Entulho às margens do canal, com risco de obstrução.',
    deslocamento: [-0.003, 0.002],
  },
  {
    protocolo: '#SSA-2026-1061',
    categoria: 'domestico',
    urgencia: 'medio',
    bairro: 'Cabula',
    endereco: 'Rua das Palmeiras, 60',
    status: 'atendimento',
    dias: 4,
    descricao: 'Lixo doméstico acumulado em frente ao condomínio.',
    deslocamento: [-0.002, 0.003],
  },
  {
    protocolo: '#SSA-2026-1062',
    categoria: 'volumosos',
    urgencia: 'baixo',
    bairro: 'Liberdade',
    endereco: 'Rua do Curuzu, 330',
    status: 'resolvido',
    dias: 9,
    descricao: 'Móveis velhos deixados na calçada.',
    deslocamento: [-0.003, -0.001],
  },
  {
    protocolo: '#SSA-2026-1063',
    categoria: 'poda',
    urgencia: 'baixo',
    bairro: 'Barra',
    endereco: 'Rua Augusto Lopes Pontes, 25',
    status: 'pendente',
    dias: 3,
    descricao: 'Galhos e folhas acumulados após a poda.',
    deslocamento: [0.002, -0.003],
  },
]

export const SEED_OCORRENCIAS: Ocorrencia[] = seeds.map(criarOcorrencia)

export const ECOPONTOS: Ecoponto[] = [
  {
    id: 'eco-pituba',
    nome: 'Ecoponto Pituba',
    bairro: 'Pituba',
    endereco: 'Av. Paulo VI, s/n, ao lado da praça',
    lat: -12.9885,
    lng: -38.4568,
    horario: 'Seg a sáb · 8h às 17h',
    materiais: ['Recicláveis', 'Eletrônicos', 'Óleo de cozinha'],
  },
  {
    id: 'eco-barra',
    nome: 'Ecoponto Barra',
    bairro: 'Barra',
    endereco: 'Rua Marquês de Caravelas, 200',
    lat: -13.0052,
    lng: -38.5341,
    horario: 'Seg a sex · 8h às 16h',
    materiais: ['Recicláveis', 'Óleo de cozinha'],
  },
  {
    id: 'eco-itapua',
    nome: 'Ecoponto Itapuã',
    bairro: 'Itapuã',
    endereco: 'Av. Dorival Caymmi, 1500',
    lat: -12.9448,
    lng: -38.3551,
    horario: 'Todos os dias · 7h às 18h',
    materiais: ['Recicláveis', 'Volumosos', 'Eletrônicos'],
  },
  {
    id: 'eco-liberdade',
    nome: 'Ecoponto Liberdade',
    bairro: 'Liberdade',
    endereco: 'Av. Lima e Silva, 500',
    lat: -12.9681,
    lng: -38.4877,
    horario: 'Seg a sáb · 7h às 17h',
    materiais: ['Recicláveis', 'Eletrônicos', 'Pilhas e baterias'],
  },
  {
    id: 'eco-cajazeiras',
    nome: 'Ecoponto Cajazeiras',
    bairro: 'Cajazeiras',
    endereco: 'Av. Eng. Raymundo Carlos, 100',
    lat: -12.9021,
    lng: -38.4276,
    horario: 'Seg a sáb · 8h às 18h',
    materiais: ['Entulho', 'Volumosos', 'Recicláveis'],
  },
  {
    id: 'eco-cabula',
    nome: 'Ecoponto Cabula',
    bairro: 'Cabula',
    endereco: 'Rua Silveira Martins, 900',
    lat: -12.9588,
    lng: -38.4729,
    horario: 'Seg a sex · 8h às 17h',
    materiais: ['Recicláveis', 'Eletrônicos', 'Pilhas e baterias'],
  },
  {
    id: 'pev-pelourinho',
    nome: 'PEV Pelourinho',
    bairro: 'Pelourinho',
    endereco: 'Largo do Pelourinho, 20',
    lat: -12.9711,
    lng: -38.5093,
    horario: 'Ter a dom · 9h às 18h',
    materiais: ['Recicláveis', 'Óleo de cozinha'],
  },
  {
    id: 'eco-rio-vermelho',
    nome: 'Ecoponto Rio Vermelho',
    bairro: 'Rio Vermelho',
    endereco: 'Rua da Paciência, 300',
    lat: -13.0137,
    lng: -38.4895,
    horario: 'Seg a sáb · 8h às 17h',
    materiais: ['Óleo de cozinha', 'Recicláveis', 'Eletrônicos'],
  },
]

export const COOPERATIVAS: Cooperativa[] = [
  {
    id: 'coop-recicla-ssa',
    nome: 'Cooperativa Recicla SSA',
    bairro: 'Liberdade',
    materiais: 'Papel, plástico, metal e vidro',
    telefone: '(71) 3000-0000',
  },
  {
    id: 'coop-mare-verde',
    nome: 'Coop. Maré Verde',
    bairro: 'Itapuã',
    materiais: 'Recicláveis e óleo de cozinha',
    telefone: '(71) 3000-0000',
  },
  {
    id: 'coop-recicla-salvador',
    nome: 'Coop. Recicla Salvador',
    bairro: 'Cajazeiras',
    materiais: 'Recicláveis e eletrônicos',
    telefone: '(71) 3000-0000',
  },
]
