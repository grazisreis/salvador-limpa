# Usuários teste (mock local)

Aplicação **Salvador Limpa**, sem backend, sem produção e sem Prefeitura. As senhas são inventadas apenas para teste local em `localStorage`. Não usar em produção, não commitar segredo real, não usar credencial real.

## Usuários com conta

| Perfil `papel` | Login (e-mail) | Senha mockada | Acesso |
|---|---|---|---|
| `cidadao` | `cidadao@salvadorlimpa.app` | `cidadao123` | `Protocolos` e resto do app; **não** `Gestão` |
| `gestor` | `gestor@salvadorlimpa.app` | `123salvador` | `Gestão` e resto do app; **não** `Protocolos` de cidadão |

## Sem login

| Perfil | Login | Senha | Acesso |
|---|---|---|---|
| `anonimo` | não precisa | não precisa | **Denúncia anônima**, `Mapa`, `Ecopontos`, `Denunciar`; **não** `Protocolos`, **não** `Gestão` |

## Cadastro de cidadão

Rota `?pagina=login`, botão `Criar conta`, ou `Criar conta` no header. `LoginPage` pede `E-mail`, `Senha`, `Confirmar senha`; senha mínima 6; **sem nome**; `papel: 'cidadao'`; `Conta` `email/senha/criadoEm/papel`. Contas criadas localmente persistem em `localStorage` `salvador-limpa:contas`; contas seed `cidadao`/`gestor` não são duplicadas.

## Origem no código

`src/lib/auth.ts`: `CONTA_CIDADAO_TESTE`, `CONTA_GESTOR`, `CONTAS_BASE`, `carregarContas`, `autenticar`, `salvarContasCidadao`. `Sessao` `papel`, `email`, `desde`. `localStorage` `salvador-limpa:sessao`, `salvador-limpa:contas`, `salvador-limpa:ocorrencias`.

## Como testar

```sh
npm run dev
```

Abrir `http://localhost:5173`, usar header `E-mail` + `Senha` + `Entrar`, `Esqueci a senha` (recuperação indisponível sem backend), `Criar conta`, `?pagina=login`, `?pagina=protocolos`, `?pagina=gestor`. `Protocolos` requer `cidadao`; `Gestão` requer `gestor`; `navegar` e URL direta protegem. `sair` volta para `mapa`.
