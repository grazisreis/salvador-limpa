import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, LogOut, ShieldCheck, User } from 'lucide-react'
import { MarcaSL } from '../components/MarcaSL'
import { Button, Field, Input } from '../components/ui'
import {
  carregarContas,
  emailValido,
  normalizarEmail,
  salvarContasCidadao,
} from '../lib/auth'
import type { Conta, Pagina, Sessao } from '../types'

/**
 * Página separada somente para cadastro de cidadão.
 * Login e senha ficam no header (sem aba de entrar).
 */
export function LoginPage({
  destino,
  sessao,
  onEntrar,
  onSair,
  onVoltar,
}: {
  destino: Pagina
  sessao: Sessao | null
  onEntrar: (sessao: Sessao) => void
  onSair: () => void
  onVoltar: () => void
}) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [erro, setErro] = useState('')

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro('')
    const alvo = normalizarEmail(email)

    if (!emailValido(alvo)) {
      setErro('Informe um e-mail válido.')
      return
    }
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.')
      return
    }
    if (senha !== confirmar) {
      setErro('As senhas não conferem.')
      return
    }

    const contas = carregarContas()
    if (contas.some((conta) => conta.email === alvo)) {
      setErro('Já existe uma conta com este e-mail. Entre pelo header.')
      return
    }

    const nova: Conta = {
      email: alvo,
      senha,
      papel: 'cidadao',
      criadoEm: new Date().toISOString(),
    }
    salvarContasCidadao([...contas, nova])
    onEntrar({
      papel: 'cidadao',
      email: alvo,
      desde: new Date().toISOString(),
    })
  }

  return (
    <div className="animate-fade mx-auto max-w-4xl">
      <button
        type="button"
        onClick={onVoltar}
        className="inline-flex items-center gap-1.5 text-[12px] font-bold text-muted transition hover:text-mangue"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Voltar ao mapa
      </button>

      <div className="mt-4 grid overflow-hidden rounded-lg border border-line bg-surface shadow-sm lg:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden overflow-hidden bg-mangue p-9 text-white lg:block">
          <span
            className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full border border-white/10"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full border border-white/10"
            aria-hidden
          />
          <MarcaSL tema="escuro" />
          <p className="mt-8 font-display text-[26px] font-extrabold leading-tight">
            Criar conta de cidadão
          </p>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/70">
            Cadastro com e-mail e senha, sem nome. Depois, entre pelo header.
            A denúncia também pode ser feita sem conta.
          </p>
          <ul className="mt-8 space-y-3 border-t border-white/15 pt-5 text-[12px] text-white/75">
            <li className="flex gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ochre" aria-hidden />
              <span>
                <strong className="font-bold text-white">Cidadão:</strong> acompanhe
                seus protocolos.
              </span>
            </li>
            <li className="flex gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ochre" aria-hidden />
              <span>
                <strong className="font-bold text-white">Anônimo:</strong> registre
                denúncia sem criar conta.
              </span>
            </li>
          </ul>
        </div>

        <div className="p-5 sm:p-8 lg:p-9">
          <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
            <MarcaSL compacta />
          </div>

          {sessao ? (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mangue">
                Sessão ativa
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-ink">
                Você já está conectado
              </h1>
              <div className="mt-4 flex items-center gap-3 rounded-md border border-line bg-paper p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mangue text-white">
                  {sessao.papel === 'gestor' ? (
                    <ShieldCheck className="size-5" aria-hidden />
                  ) : (
                    <User className="size-5" aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{sessao.email}</p>
                  <p className="text-[11px] text-muted">
                    {sessao.papel === 'gestor' ? 'Gestor · limpeza urbana' : 'Cidadão'}
                  </p>
                </div>
              </div>
              <Button className="mt-5 w-full" onClick={() => onEntrar(sessao)}>
                Continuar
              </Button>
              <Button variant="ghost" className="mt-2 w-full" onClick={onSair}>
                <LogOut className="size-4" aria-hidden />
                Sair da conta
              </Button>
            </div>
          ) : (
            <form className="mt-6" onSubmit={enviar}>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-mangue">
                Cadastro do cidadão
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-ink">
                Criar conta
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                E-mail + senha + confirmar. Não pedimos seu nome. Para entrar, use os
                placeholders no header.{destino === 'gestor' ? ' Acesso de gestor usa conta autorizada.' : ''}
              </p>

              <div className="mt-5 space-y-4">
                <Field label="E-mail" required>
                  <Input
                    type="email"
                    value={email}
                    onChange={(evento) => setEmail(evento.target.value)}
                    placeholder="voce@exemplo.com"
                    autoComplete="email"
                    required
                  />
                </Field>
                <Field label="Senha" required hint="Mínimo de 6 caracteres.">
                  <Input
                    type="password"
                    value={senha}
                    onChange={(evento) => setSenha(evento.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                </Field>
                <Field label="Confirmar senha" required>
                  <Input
                    type="password"
                    value={confirmar}
                    onChange={(evento) => setConfirmar(evento.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                </Field>
              </div>

              {erro ? (
                <p
                  className="mt-4 rounded-md border border-clay/25 bg-clay/5 px-3 py-2 text-[12px] font-medium text-clay"
                  role="alert"
                >
                  {erro}
                </p>
              ) : null}

              <Button type="submit" className="mt-6 w-full">
                <User className="size-4" aria-hidden />
                Criar conta de cidadão
              </Button>

              <button
                type="button"
                onClick={onVoltar}
                className="mt-4 w-full text-center text-[11px] font-semibold text-muted underline-offset-2 hover:text-mangue hover:underline"
              >
                Continuar sem entrar
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
