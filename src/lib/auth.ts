import type { Conta, Perfil, Sessao } from '../types'
import { load, save } from './utils'

export const CHAVE_CONTAS = 'salvador-limpa:contas'

export const CONTA_GESTOR: Conta = {
  email: 'gestor@salvadorlimpa.app',
  senha: '123salvador',
  papel: 'gestor',
  criadoEm: '2026-01-01T00:00:00.000Z',
}

export const CONTA_CIDADAO_TESTE: Conta = {
  email: 'cidadao@salvadorlimpa.app',
  senha: 'cidadao123',
  papel: 'cidadao',
  criadoEm: '2026-01-01T00:00:00.000Z',
}

const CONTAS_BASE: Conta[] = [CONTA_GESTOR, CONTA_CIDADAO_TESTE]

export function normalizarEmail(valor: string) {
  return valor.trim().toLowerCase()
}

export function emailValido(valor: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)
}

export function carregarContas(): Conta[] {
  const guardadas = load<Conta[]>(CHAVE_CONTAS, [])
    .map((conta) => ({ ...conta, papel: conta.papel ?? 'cidadao' }))
    .filter((conta) => !CONTAS_BASE.some((base) => base.email === conta.email))
  return [...CONTAS_BASE, ...guardadas]
}

export function salvarContasCidadao(contas: Conta[]) {
  save(
    CHAVE_CONTAS,
    contas.filter(
      (conta) =>
        conta.papel === 'cidadao' &&
        !CONTAS_BASE.some((base) => base.email === conta.email),
    ),
  )
}

export function autenticar(email: string, senha: string): Conta | null {
  const alvo = normalizarEmail(email)
  return (
    carregarContas().find(
      (conta) => conta.email === alvo && conta.senha === senha,
    ) ?? null
  )
}

export function sessaoDe(conta: Conta): Sessao {
  return {
    papel: conta.papel as Perfil,
    email: conta.email,
    desde: new Date().toISOString(),
  }
}
