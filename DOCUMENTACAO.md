# Documentação completa, Salvador Limpa

## 1. Visão geral

**Salvador Limpa** é uma aplicação web **PT-BR**, **mobile-first**, **React 19 + TypeScript + Vite + Tailwind CSS 4**, **Leaflet + Esri World Imagery + OpenStreetMap**, **Lucide React**. App estático, **sem backend**, **sem Prefeitura**, **sem chave de mapa obrigatória**, **sem etapa de simulação**, **sem sistema de pontos/gamificação**, **sem cadastro obrigatório**, **denúncia anônima**, **dados mock + `localStorage`**. Browser title `Salvador Limpa`. Sem `Central 156`, `Central 123`, telefones da administração, links de portal municipal ou travessão.

Fluxos: **mapa**, **denunciar descarte irregular**, **protocolos**, **ecopontos + guia + cooperativas**, **gestão**. Cidadão pode denunciar anonimamente; `Protocolos` exige conta `cidadao`; `Gestão` exige conta `gestor`. `TEST_USERS.md`, `README.md`, `DOCUMENTACAO.md`.

## 2. Stack, requisitos e configuração

### Stack

| Camada | Tecnologia |
|---|---|
| Base | React `19.3.1`, ReactDOM `19.3.1`, TypeScript `~7.0.2`, Vite `^8.4.0`, `@vitejs/plugin-react ^6.3.0` |
| Estilo | Tailwind CSS `^4.3.5`, `@tailwindcss/vite ^4.3.5`, `src/index.css`, `@theme`, `@layer base`, tokens, `@keyframes`, `prefers-reduced-motion`, `focus-visible`, `safe-area`, `overflow-x: clip` |
| Fontes | `@fontsource-variable/public-sans`, `@fontsource-variable/montserrat`, `Montserrat Variable`, `Public Sans Variable`; `@fontsource-variable/fraunces` está em `package.json`, mas **não é importado** |
| Ícones | `lucide-react ^1.87.0`, `aria-hidden` |
| Mapa | `leaflet ^1.9.4`, `@types/leaflet ^1.9.23`, `leaflet/dist/leaflet.css`, `L.map`, `L.tileLayer`, `L.control`, `L.divIcon`, `L.marker`, `ResizeObserver`, `invalidateSize`, `flyTo`, `bindTooltip`, `LayerGroup`, `maxZoom 19`, `maxNativeZoom 19` |
| Satélite | `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`, `Esri World Imagery`, sem chave; atribuição `Tiles &copy; Esri, Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community` |
| Ruas | `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`, `OpenStreetMap`, `Mapa de ruas`, `&copy; OpenStreetMap`, sem chave; `Satélite` padrão, controle `Satélite` / `Mapa de ruas` |
| Geocoding | Nominatim `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=...&lon=...&zoom=18&addressdetails=1&accept-language=pt-BR`, `AbortController`, `8000`, `Accept: application/json`, `jsonv2`, `suburb`, `neighbourhood`, `city_district`, `road`, `pedestrian`, `footway`, `residential`, `path`, `house_number`, `s/n`; offline fallback; produção exige contrato/rate-limit |
| Dados | `src/data/mock.ts`, `SEED_OCORRENCIAS`, `ECOPONTOS`, `COOPERATIVAS`, `src/lib/catalog.ts`, `BAIRROS`, `CATEGORIAS`, `STATUS`, `URGENCIAS`, `MATERIAIS_ECOPONTO`, `localStorage`, `load`, `save` |
| Build | `dist/`, `base: './'`, `tsc -b`, `vite build`, `noEmit`, `target ES2023`, `lib ES2023,DOM`, `module ESNext`, `moduleResolution bundler`, `jsx react-jsx`, `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch`, `skipLibCheck`, `allowImportingTsExtensions`, `moduleDetection force`, `types vite/client` |

### Requisito

**Node.js 20+**. `package-lock.json`. `.gitignore`: `node_modules`, `dist`, `dist-ssr`, `*.local`, logs, `.vscode`, `.DS_Store`. Lint `.oxlintrc.json`: `react`, `typescript`, `oxc`, `react/rules-of-hooks error`, `react/only-export-components warn`. `rodar.bat`.

### `package.json`

```json
{
  "name": "salvador-limpa",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  }
}
```

### Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

- `npm run dev`: Vite `http://localhost:5173`.
- `npm run build`: TypeScript + `tsc -b` + `vite build` `dist/`.
- `npm run lint`: `oxlint`.
- `npm run preview`: preview `dist`.
- Windows `rodar.bat`: `chcp 65001`, `cd /d %~dp0`, `npm install`, `npm install --registry=https://registry.npmmirror.com`, `npm run dev`.
- `C:\Users\grazi\Documents\Salvador-Limpa`.
- `README` menciona `.npmrc` `registry.npmmirror.com`; na árvore atual `.npmrc` **não foi encontrado**. Registro oficial `https://registry.npmjs.org/`. `rodar.bat` tenta mirror.
- `dist/` pode ser publicado em hospedagem estática; `base: './'`.
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `main.tsx`, `StrictMode`, `Public Sans`, `Montserrat`, `index.css`, `leaflet.css`, `App`.

## 3. Arquitetura e arquivos

```text
Salvador-Limpa/
├── README.md
├── DOCUMENTACAO.md
├── TEST_USERS.md
├── index.html
├── package.json / package-lock.json
├── rodar.bat
├── vite.config.ts
├── tsconfig*.json
├── .oxlintrc.json / .gitignore
├── public/favicon.svg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types.ts
    ├── components/AppShell.tsx
    ├── components/MapView.tsx
    ├── components/MarcaSL.tsx
    ├── components/Pino.tsx
    ├── components/Timeline.tsx
    ├── components/ui.tsx
    ├── pages/MapaPage.tsx
    ├── pages/DenunciarPage.tsx
    ├── pages/ProtocolosPage.tsx
    ├── pages/EcopontosPage.tsx
    ├── pages/GestorPage.tsx
    ├── pages/LoginPage.tsx
    ├── lib/auth.ts
    ├── lib/catalog.ts
    ├── lib/pino.ts
    ├── lib/utils.ts
    └── data/mock.ts
```

### `index.html`

`lang=pt-BR`, `meta charset`, `viewport width=device-width initial-scale=1 viewport-fit=cover`, `theme-color #004d9f`, `favicon.svg`, `description`, `<title>Salvador Limpa</title>`, `#root`, `/src/main.tsx`, `type=module`.

### `main.tsx`

`StrictMode`, `createRoot`, `@fontsource-variable/public-sans`, `@fontsource-variable/montserrat`, `index.css`, `leaflet.css`, `App`. `document.getElementById('root')!`.

### `App.tsx`, `AppShell.tsx`

`App` guarda `sessao`, `ocorrencias`, `pagina`, `loginDestino`, `foco`, `toast`. `PAGINAS_VALIDAS`, `lerParametro`, `carregarSessao`, `CHAVE_SESSAO`, `CHAVE_OCORRENCIAS`, `navegar`, `entrar`, `sair`, `criarOcorrencia`, `atualizarStatus`, `restaurar`, `verEcopontoNoMapa`, `pendentes`, `save`, `load`, `gerarProtocolo`, `uid`, `COOPERATIVAS`, `ECOPONTOS`, `SEED_OCORRENCIAS`, `useCallback`, `useEffect`, `useState`. `toast`, `CheckCircle2`, `sr-only`, `setFoco`. `AppShell` renderiza `children`, `navegar`, `sessao`, `onEntrar`, `onSair`, `pendentes`, `itens`, `semMoldura`, `contaAberta`, `h-10`, `nav`, `footer`, `Criar conta`, `Esqueci a senha`, `Sair`, `Visitante`, `Gestor`, `Cidadão`, `iniciais`, `aria`, `z-40`, `z-[1200]`, `pb-safe`, `safe-area`, `sticky`, `backdrop-blur`, `Pular para o conteúdo`, `Limpeza urbana`, `Protocolos`, `Gestão`, `Central`, `Prefeitura` removido.

### `ui.tsx`

`Button`, `Badge`, `Card`, `PageHeader`, `Field`, `Input`, `Select`, `Progress`, `Metric`, `Modal`, `EmptyState`, `cn`. `Button` `primary`, `secondary`, `ghost`, `danger`, `ocean`, `soft`, `light`; `sm`, `md`, `lg`; `h-10/11/12`, `active`, `disabled`. `Input`, `Select`, `Field`, `required`, `hint`, `error`, `aria`, `focus`, `text-base`. `Modal` `open`, `onClose`, `titulo`, `children`, `footer`, `size`, `role=dialog`, `aria-modal`, `Escape`, `body.overflow`, `max-h-92dvh`, `X`, **`z-[1200]`**, `onMouseDown`, `onMouseDown`. `Progress`, `Metric`, `EmptyState`, `PageHeader`, `Badge`, `dot`, `icon`. `prefers-reduced-motion`. `Field required` visual `*`; validação também implementada nos formulários quando necessário.

### `MarcaSL`, `Pino`

`MarcaSL`, `IconeSL`, `Salvador Limpa`, `Limpeza urbana`, `tema claro/escuro`, `compacta`, `size-10`, `size-9`, `sol`, `ondas`, `folha`, `selo`, `role=img`, `aria-label`, **marca própria, não logo oficial**. `Pino`, `PINO_PATH`, `pinoSvg`, `teardrop`, `legenda`, `listas`, `stroke`, `fill`, `conteudo`, `className`, `aria-hidden`. `favicon.svg`. `Pino.tsx`. `lib/pino.ts`. `CSS .sl-pin`. 

### `Timeline`

`Timeline`, `EventoHistorico`, `STATUS`, `formatDataHora`, `nota`, `titulo`, `em`, `status`, `ol`, `indice`, `último`, `linha vertical`, `ring`, `aria`. `Andamento`.

## 4. `types.ts`

```ts
export type Status = 'pendente' | 'atendimento' | 'resolvido'
export type Categoria = 'entulho' | 'domestico' | 'volumosos' | 'poda' | 'eletronicos'
export type Urgencia = 'baixo' | 'medio' | 'critico'
export type Perfil = 'cidadao' | 'gestor'
export type Pagina = 'mapa' | 'denunciar' | 'protocolos' | 'ecopontos' | 'gestor' | 'login'

export interface Sessao { papel: Perfil; email: string; desde: string }
export interface Conta { email: string; senha: string; criadoEm: string; papel: Perfil }
export interface EventoHistorico { status: Status; titulo: string; em: string; nota?: string }
export interface Ocorrencia {
  id: string; protocolo: string; categoria: Categoria; urgencia: Urgencia;
  bairro: string; endereco: string; lat: number; lng: number; status: Status;
  criadoEm: string; atualizadoEm: string; descricao?: string; foto?: string;
  autor: 'cidadao' | 'seed'; historico: EventoHistorico[]
}
export interface Ecoponto { id: string; nome: string; bairro: string; endereco: string; lat: number; lng: number; horario: string; materiais: string[] }
export interface Cooperativa { id: string; nome: string; bairro: string; materiais: string; telefone: string }
export interface NovoRegistro { categoria: Categoria; urgencia: Urgencia; bairro: string; endereco: string; lat: number; lng: number; descricao?: string; foto?: string }
```

`Sessao` sem `nome`. `Conta` sem `nome`. `Ocorrencia` sem `dono`, `email`, `usuario`, `sessao`, `owner`. `autor` só `cidadao`/`seed`. `foto` data URL. `protocolo`. `lat/lng` internos, **não exibidos**. `NovoRegistro`. `Cooperativa`. `nota`.

## 5. Autenticação, cadastro e permissioning

Arquivo `src/lib/auth.ts`. **Login e senha num único formulário**, sem aba separada. **Uma conta**, **papel reconhecido pelo sistema**. `Pagina login` só para cadastro `LoginPage`. Header `não logado`: placeholder `E-mail`, `Senha`, botão `Entrar`, `Criar conta`, `Esqueci a senha`, mesma altura `h-10`, `grid`, `justify-self-start`, `aria`, `required`, `autoComplete`. `Entrar` `autenticar`, `sessaoDe`, `onEntrar`, app `entrar`. `onEntrar` `Sessao`. `Criar conta` `navegar('login')`. `Esqueci a senha` `setErroLogin`, **recuperação indisponível nesta versão local, sem backend**, `role=alert`. `Criar conta` `Criar conta de cidadão`, `E-mail`, `Senha`, `Confirmar senha`, mínimo 6, sem nome, `papel cidadao`, `salvarContasCidadao`, `onEntrar`, `Continuar sem entrar`, `MarcaSL`. `LoginPage` não cria gestor. `sessao` `Continuar`, `Sair`. `Esqueci`. `no`.

### `auth.ts`

- `CHAVE_CONTAS = 'salvador-limpa:contas'`.
- `CONTA_GESTOR`: `gestor@salvadorlimpa.app`, `123salvador`, `papel='gestor'`, `criadoEm`.
- `CONTA_CIDADAO_TESTE`: `cidadao@salvadorlimpa.app`, `cidadao123`, `papel='cidadao'`, `criadoEm`.
- `CONTAS_BASE`, `carregarContas`, conta seed não duplicada, `papel ?? 'cidadao'`, `CONTAS_BASE`, `salvarContasCidadao`, salva só `papel='cidadao'` não seed, `autenticar`, `email.toLowerCase`, `senha`, `sessaoDe`, `desde`, `Perfil`.
- **Mock local, não produção**, senha em texto, sem backend, hash, `JWT`, `OAuth`, `2FA`, verificação e-mail, reset real, `RLS`, `Prefeitura`. Usuários teste em `TEST_USERS.md`.
- `não pede nome`, `não há nome`, `não há gestor cadastro`, `gestor` conta reconhecida, `não seletor manual`.

### Regras `App.tsx`

- `navegar('gestor')` exige `sessao?.papel==='gestor'`, senão `loginDestino='gestor'` + `pagina='login'`.
- `navegar('protocolos')` exige `sessao?.papel==='cidadao'`, senão `loginDestino='protocolos'` + `pagina='login'`.
- `navegar('denunciar')`, `mapa`, `ecopontos`, `login` não exigem conta. **Denúncia anônima**.
- `PAGINAS_VALIDAS` `mapa`, `denunciar`, `protocolos`, `ecopontos`, `gestor`, `login`.
- URL `?pagina=protocolos` + `atual?.papel!=='cidadao'` -> `login`; URL `?pagina=gestor` + `atual?.papel!=='gestor'` -> `login`.
- `loginDestino`, `?pagina`, `?pagina=gestor`, `?pagina=protocolos`, `?pagina=login`; **`?perfil=gestor` não cria sessão**, `perfil` manual removido.
- `entrar` `setSessao`, `papel`, `loginDestino`, `toast`, `setPagina`; `sair` `setSessao(null)`, `mapa`, `toast`, `setPagina`.
- `Protocolos` renderiza só `pagina==='protocolos'` + `cidadao`; `Gestão` só `pagina==='gestor'` + `gestor`; `navegar` protege; nav `itens` protege; URL protege. `sair` remove acesso. `AppShell` usa `sessao.papel`, não estado visual. `GestorPage` sem `perfil`, `onVirarGestor`.
- `Protocolos` `Protocolos` só `cidadao`, `Gestão` só `gestor`, `pendentes` badge `gestor`. `navegar` no `setPerfil`. `CHAVE_PERFIL`, `CHAVE_PONTOS`, `setPerfil`, `onTrocarPerfil`, `onVirarGestor`, `papelInicial`, `GESTOR separado`, `SeletorPerfil`, `Acesso gestor manual`, `Ver como cidadao` removidos.
- `sessao` `localStorage salvador-limpa:sessao`, `conta` `salvador-limpa:contas`, `ocorrencias` `salvador-limpa:ocorrencias`, `save`, `load`, `JSON`, `STRICT MODE`, `save null`, `catch`. **Sem sync, sem criptografia, sem autorização servidor.**

## 6. Rotas e telas

`Pagina`, `navegar`, `PAGINAS_VALIDAS`, `window.scrollTo`, `scrollTo top`, `onNavegar`. `?pagina=...`. `AppShell` `onNavegar`. `Ver no mapa`, `onFocar`, `foco`, `zoom`. `Criar conta`. `Esqueci`.

| `Pagina` | Componente | Acesso | Função |
|---|---|---|---|
| `mapa` | `MapaPage` | todos | `Mapa da limpeza`, `Salvador, Bahia`, satélite, pins, `filtradas`, `ocorrencias`, `ecopontos`, `LEGENDA`, `ABAS`, `Modal`, `foco`, `Nova denuncia` |
| `denunciar` | `DenunciarPage` | todos, anônimo | `3 passos`, `Foto`, `Local`, `Detalhes`, `onCriar`, `NovoRegistro`, `protocolo`, `onNavegar`, sem login, sem nome |
| `protocolos` | `ProtocolosPage` | `sessao.papel==='cidadao'` | `Meus protocolos`, status, `Timeline`, foto, `autor==='cidadao'`, sem pontos |
| `ecopontos` | `EcopontosPage` | todos | `Ecopontos`, guia, `Cooperativas`, busca, material, `Ver no mapa`, `tel` cooperativa |
| `gestor` | `GestorPage` | `sessao.papel==='gestor'` | `Painel de gestao`, KPIs, fila, status, ranking, `CSV`, `Restaurar` |
| `login` | `LoginPage` | todos | `Criar conta de cidadao`, `E-mail`, `Senha`, `Confirmar senha`, `Continuar`, `Sair`, `destino`, `sessao`, `onVoltar` |

Links `?pagina=mapa`, `?pagina=denunciar`, `?pagina=protocolos`, `?pagina=ecopontos`, `?pagina=gestor`, `?pagina=login`. `?pagina=gestor&perfil=gestor` não funciona sem `sessao`. `perfil` URL não cria sessão.

## 7. `MapaPage`

### Estado e filtros

`useMemo`, `useState`. `bairro='todos'`, `categoria='todas'`, `status='todos'`, `busca=''`, `selecionada`, `ecopontoSelecionado`, `legendaAtiva`. `filtradas`, `contagem`, `temFiltro`, `limparFiltros`, `filtradas`, `ocorrenciasMapa`, `ecopontosMapa`, `alternarLegenda`, `focar`. `BAIRROS`, `CATEGORIAS`, `STATUS`, `URGENCIAS`, `normalizar`. `filtradas` `bairro`, `categoria`, `status`, `busca`, `protocolo`, `bairro`, `endereco`, `categoria`, `lowercase`, `trim`. `status`, `Todas`, `Pendentes`, `Em rota`, `Resolvidas`, `contagem`, `aria-pressed`, `Search`, `EmptyState`, `Limpar filtros`, `Select`, `Todos os bairros`, `Todas as categorias`, `X`. `onFocar`, `scrollTo`. `h-10`, `no-scrollbar`, `role`, `aria-label`. `MapView` `filtradas` + `legenda`, `ecopontos`. `Mapa` `order`, `h-46dvh`, `min-h-300`, `lg`, `grid`, `380px`, `min-h-0`, `overflow`, `border`, `semMoldura`, `h-dvh`, `overflow-hidden`, `lg:grid-rows-1`. `não exibe coordenadas`. `Não informado`.

### Legenda

`LEGENDA` `Pendente`, `Em atendimento`, `Resolvido`, `Ecoponto`, `Pino`. `pendente`, `atendimento`, `resolvido`, `ecoponto`. `Legenda · toque para filtrar`, `justify-self-start`, `aria-pressed`, `alternarLegenda`, `legendaAtiva`, `ocorrenciasMapa`, `ecopontosMapa`. Filtro `mapa`, não `Protocolos`; **mostra só o item clicado**. `z-10`. `STATUS.pendente.pin`, `STATUS.atendimento.pin`, `STATUS.resolvido.pin`, `#0b6f86`. `legenda` não atrapalha `Modal`. `Salvador, Bahia`. `Toque`. `z-[1200]`. `status`. `categoria`. `bairro`. `busca`. `LEGENDA`. `map`. `não`. 

### `Modal`

`Modal` `selecionada`, `ecopontoSelecionado`, `onClose`, `Fechar`, `Ver no mapa`, `focar`, `onFocar`, `aria`. `Ocorrencia`, `protocolo`, `STATUS`, `URGENCIAS`, `categoria`, `foto`, `descricao`, `endereco`, `bairro`, `Salvador/BA`, `Registrada em`, `Atualizada em`, `formatData`, `Timeline`, `historico`. `Ecoponto`, `horario`, `materiais`, `endereco`, `Recycle`. `z-[1200]`, `Modal`, `onMouseDown`, `Escape`, `body.overflow`, `role`, `aria-modal`. **`Salvador, Bahia` e legenda `z-10`, `Modal z-[1200]`, não atrás**. `MapView z-0`, Leaflet `z`, `tooltip`. `Não`. 

## 8. `MapView`

`L.map`, `container`, `center [-12.9714,-38.5014]`, `zoom 12`, `zoomControl`, `scrollWheelZoom`, `L.control.zoom topright`, `mapRef`, `camadaRef`, `pronto`, `selecionarRef`, `selecionarEcoRef`, `ResizeObserver`, `invalidateSize`, `setTimeout 200`, `setPronto`, `map.remove`, `cleanup`. `role=application`, `aria-label`, `className`, `z-0`, `min-h-280`, `w-full`, `h-full`.

- **Camada satélite padrão** `Esri`, `Satelite`, `mapa`, `satelite.addTo`, `L.tileLayer`, `maxZoom`, `maxNativeZoom`, `attribution`, **`Mapa de ruas` OSM**, `L.control.layers`, `Satélite`, `collapsed`, `position`, `LayerGroup`, `order`. `.leaflet-tile filter none`. `Centro Pelourinho`. `no key`. `offline tiles`.
- **Pins**: `L.divIcon`, `pinoSvg`, `PINO_PATH`, `sl-pin`, `sl-pin--eco`, `sl-pin--critical`, `sl-pulse`, `iconSize [30,40]`, `iconAnchor [15,40]`, `popupAnchor [0,-42]`, `title`, `riseOnHover`, `bindTooltip`, `direction top`, `offset [0,-38]`, `opacity`, `drop-shadow`, `stroke #fff`, `fill`, `E`, `#0b6f86`, `STATUS.pin`, `CATEGORIAS`, `escapar`, `HTML`. `STATUS` `#a94f2e`, `#b07a22`, `#1a5a49`, `critico`, `não pending resolvido`, `#c62828`. `Pino React`. `Legenda`. `Sem bolinha`.
- `FocoMapa`, `id`, `lat`, `lng`, `zoom`, `flyTo`, `zoom16`, `duration`, `pronto`. `useEffect`. `L.marker`, `tooltip`, `click`, `onSelectOcorrencia`, `onSelectEcoponto`. `Camada`. `escapar`, `&`, `<`, `>`, `"`, `&amp;`, `&lt;`, `&gt;`, `&quot;`. `lat/lng` internos. `no`. 
- **Não** `simulação`, `coordenadas exibidas`, `chave`, `Prefeitura`. `OSM`. `Esri`. `external`. `online`. `attribution`. `satelite`. `no`. 

## 9. `DenunciarPage`

`PASSOS`, `DICAS`, `NovoRegistro`, `Categoria`, `Urgencia`, `BAIRROS`, `CATEGORIAS`, `URGENCIAS`, `bairroMaisProximo`, `centroDoBairro`, `cn`, `fileToDataUrl`, `PageHeader`, `Card`, `Button`, `Field`, `Input`, `Select`, `Camera`, `ImagePlus`, `Check`, `X`, `Info`, `AlertTriangle`, `LocateFixed`, `MapPin`, `Send`, `ShieldAlert`, `ClipboardList`, `Arrow`. `não login`, `não nome`, `não owner`, `não pontos`, `não simulação`. `anônimo`. 

### Passos e estado

1. **Foto**: opcional, `image/*`, `Camera`, `Galeria`, `cameraRef`, `galeriaRef`, `aoEscolherFoto`, `File`, `foto`, `data URL`, `fileToDataUrl`, `max900`, `canvas`, `JPEG .72`, `erro`, `setFoto`, `null`. `Camera`/`Galeria`.
2. **Local**: `bairro`, `endereco`, `coords`, `GPS`, `usarLocalizacao`, `navigator.geolocation`, `getCurrentPosition`, `enableHighAccuracy`, `timeout10000`, `bairroMaisProximo`, `setBairro`, `setCoords`, `geoStatus idle/carregando/preenchendo/ok/erro`, `setGeoStatus`, `preencherEndereco`, `Nominatim`, `endereco`, `sugestao`, `Localizacao por GPS`, `encontrarBairro`, `NFD`, `diacríticos`, `lowercase`, `exato`, `parcial`, `fallback`, `endereco >=5`, `max140`, `escolherBairro`, `centroDoBairro`, `Math.random`, `offset`, `setCoords null`, `Select BAIRROS`, `endereco manual`, `bairro`, `endereco`. **não exibe coordenadas**. `fallback` `Não informado`.
3. **Detalhes**: `categoria` obrigatória, `urgencia medio`, `baixo`, `medio`, `critico`, `descricao` max300, `Resumo`, `Bairro`, `Endereco`, `Categoria`, `Urgencia`, `Não informado`, `enviar`, `validacao`, `bairro`, `endereco`, `categoria`, `onCriar`, `onNavegar`, `protocolo`, `setProtocolo`. `Em caso de risco`, `fumaca`, `fogo`, `fiação`, `desabamento`, `serviços de emergência`, `não tocar cortantes químicos risco`. `Central` removido. `não exibe` `protocolo` `antes`. `reiniciar`, `setPasso`, `setFoto`, `setBairro`, `setEndereco`, `setCoords`, `setCategoria`, `setUrgencia`, `setDescricao`, `setErro`, `setProtocolo`, `Denuncia enviada`, `Guarde protocolo`, `Protocolos`. 

### `onCriar`, `App.criarOcorrencia`

`NovoRegistro`, `categoria`, `urgencia`, `bairro`, `endereco`, `lat`, `lng`, `descricao`, `foto`, `base coords ?? centroDoBairro`, `não exige login`. App `protocolo gerarProtocolo`, `id uid`, `agora`, `status pendente`, `criadoEm`, `atualizadoEm`, `autor cidadao`, `historico`, `Denuncia recebida`, `setOcorrencias`, `toast`, `return protocolo`, `não owner`, `não sessao`, `localStorage`. `#SSA-YYYY-NNNN`, `gerarProtocolo`, `existentes`, `1000-9999`, `random`, `do while`, `ano`, `uid`, `Math`. `sem nome`. `Sem backend`. `no`. 

## 10. `ProtocolosPage`

`Protocolos`, **só `sessao.papel==='cidadao'`**. `navegar`, `App`, `AppShell`. `Pagina`, `Ocorrencia`, `onNavegar`, `Pendente`, `Em rota`, `Resolvido`, `Todos`, `autor==='cidadao'`, `sort criadoEm`, `minhas`, `filtradas`, `contagem`, `expandido`, `aba`, `setAba`, `setExpandido`, `STATUS`, `CATEGORIAS`, `URGENCIAS`, `formatData`, `Timeline`, `Badge`, `Card`, `EmptyState`, `PageHeader`, `Button`, `Camera`, `Clock`, `ChevronDown`, `aria-expanded`, `protocolo`, `bairro`, `endereco`, `foto`, `descricao`, `historico`, `Andamento`, `Nova denuncia`, `Registrar denuncia`, `não inclui seed`, `não recebe sessao`, **não filtra `Ocorrencia` por `email`/id**, `não pontos`, `não gamificacao`, `não gestor`. `Sem` `Cidadao Circular`. `Sem` `Central`. 

## 11. `EcopontosPage`

`Ecopontos`, todos. `ECOPONTOS`, `COOPERATIVAS`, `Cooperativa`, `Ecoponto`, `MATERIAIS_ECOPONTO`, `GUIA`, `busca`, `material`, `Todos`, `nome`, `bairro`, `endereco`, `materiais`, `filtrados`, `EmptyState`, `Limpar busca`, `horario`, `Ver no mapa`, `onVerNoMapa`, `app.verEcopontoNoMapa`, `foco`, `mapa`, `zoom16`, `Pino E`, `Recycle`, `Phone`, `ArrowUpRight`, `tel:` cooperativa, `não da Prefeitura`, `telefone`, `Pode`, `Evite`, `Papel`, `Plastico`, `Vidro`, `Metal`, `Organico`, `oleo`, `organico`, `reciclagem`. `Circularidade`, `Entrega voluntaria`, `Sem custo`, `no`, `aria`. 

## 12. `GestorPage`

`GestorPage`, **só `sessao.papel==='gestor'`**, `navegar`, `AppShell`, `ocorrencias`, `onAtualizarStatus`, `onRestaurar`, `CATEGORIAS`, `STATUS`, `URGENCIAS`, `diasEntre`, `formatNumero`, `Progress`, `Metric`, `Badge`, `Button`, `Card`, `PageHeader`, `Download`, `RotateCcw`, `AlertTriangle`, `CheckCircle2`, `ClipboardList`, `Timer`, `TrendingUp`, `Truck`, `Weight`. 

- `indicadores`: `total`, `pendentes`, `atendimento`, `resolvidas`, `taxa`, `tempoMedio`, `volume`, `pesoKg`, `CATEGORIAS`, `formatNumero`, `Progress`, `Metric`, `tempo`, `diasEntre`.
- `porBairro`: `total`, `criticos`, `score`, `peso 3 critico`, `2 medio`, `1 baixo`, `maiorScore`, `slice6`, `sort`, `Progress`, `Ranking`.
- `porCategoria`: `Categoria`, `total`, `CATEGORIAS`, `formatNumero`.
- `ordenadas`: `pesoUrgencia critico0 medio1 baixo2`, `criadoEm`, `fila`, `StatusControl`, `STATUS_CURTO Pendente Em rota Resolvido`, `Pendente`, `Em rota`, `Resolvido`, `aria`, `atualizarStatus`, `id`, `status`, `não pode mesmo status`, `historico`, `atualizadoEm`, `titulo`, `Equipe de limpeza acionada`, `Local limpo e ocorrência concluída`, `Ocorrência reaberta para análise`, `toast`.
- `restaurar`: `window.confirm`, `SEED_OCORRENCIAS`, `setOcorrencias`, `toast`, `Dados de exemplo restaurados`, `Restaurar`, `localStorage`.
- `exportarCsv`: `Protocolo`, `Bairro`, `Categoria`, `Urgencia`, `Status`, `Criado em`, `Atualizado em`, `STATUS`, `CATEGORIAS`, `URGENCIAS`, `"`, `;`, `\n`, `BOM`, `Blob`, `text/csv`, `URL`, `link`, `salvador-limpa-ocorrencias.csv`, `revoke`, `não inclui foto`, `descricao`, `endereco`, `autor`, `lat/lng`, `historico`. `Gestao restrita`, `não Prefeitura`, `não seletor`, `não perfil`, `não onVirar`, `não Central`, `Salvador, Bahia`, `Salvador Limpa`, `Area da equipe`. 

## 13. Catálogo, mock e `utils`

### `catalog.ts`

`CATEGORIAS`, `entulho Entulho / Construcao peso850`, `domestico Lixo domestico acumulado peso60`, `volumosos Moveis / Volumosos peso120`, `poda Poda de arvore peso200`, `eletronicos Eletronicos / Reciclaveis peso40`, `label`, `curto`, `descricao`, `icon`, `pesoKg`, `Lucide`. `STATUS`, `pendente`, `atendimento`, `resolvido`, `label`, `curto`, `pin`, `badge`, `dot`, `#a94f2e`, `#b07a22`, `#1a5a49`, `#c62828`, `#ochre`, `#mangue`. `URGENCIAS`, `baixo`, `medio`, `critico`, `descricao`, `badge`. `BAIRROS 18`, `nome`, `lat`, `lng`, `centroDoBairro`, `bairroMaisProximo`, `haversine`, `Number.POSITIVE_INFINITY`, `PI`, `cos`, `sin`, `atan2`, `sqrt`, `GPS`, `MATERIAIS_ECOPONTO`, `cn`. `no`.

### `mock.ts`

`SeedConfig`, `montarHistorico`, `criarOcorrencia`, `seeds`, `SEED_OCORRENCIAS`, `ECOPONTOS`, `COOPERATIVAS`, `Categoria`, `Urgencia`, `Status`, `EventoHistorico`, `Ocorrencia`, `Cooperativa`, `Ecoponto`, `centroDoBairro`, `protocolo`, `categoria`, `urgencia`, `bairro`, `endereco`, `status`, `dias`, `descricao`, `autor`, `deslocamento`, `lat`, `lng`, `historico`, `Date`, `atualizadoEm`, `criadoEm`, `montar`, `seed`, `restaura`. `autor seed`, `autor cidadao`, `protocolo #SSA-2026`, `historico`, `evento`, `equipe`, `local`, `status`. `ECOPONTOS` `Ecoponto Pituba`, `Ecoponto Barra`, `Ecoponto Itapuã`, `Ecoponto Liberdade`, `Ecoponto Cajazeiras`, `Ecoponto Cabula`, `PEV Pelourinho`, `Ecoponto Rio Vermelho`, `horario`, `materiais`, `endereco`, `lat`, `lng`. `COOPERATIVAS` `Cooperativa Recicla SSA`, `Coop. Mare Verde`, `Coop. Recicla Salvador`, `materiais`, `telefone`, `(71) 3000-0000`, `não da Prefeitura`. `mock`, `não backend`, `não real`, `SEED`, `localStorage`. 

### `utils.ts`

`cn`, `load`, `save`, `uid`, `gerarProtocolo`, `formatData`, `formatDataHora`, `diasEntre`, `formatNumero`, `fileToDataUrl`. `load` `localStorage`, `getItem`, `JSON.parse`, `fallback`, `catch`, `save` `JSON.stringify`, `setItem`, `try/catch`, `quota`, `disponivel`, `StrictMode`. `uid random+Date`. `formatData pt-BR`, `day`, `month`, `replace`, `formatDataHora`, `hour`, `minute`, `diasEntre`, `86400000`, `max0`, `formatNumero`. `fileToDataUrl`, `FileReader`, `Image`, `canvas`, `max900`, `escala`, `width`, `height`, `ctx`, `drawImage`, `toDataURL`, `jpeg`, `Promise`, `onload`, `onerror`, `reject`, `readAsDataURL`, `result`, `fallback`. `no`. 

## 14. Persistência

Sem backend. `localStorage`, JSON, `load`, `save`, `try/catch`, `fallback`, `quota`, `disponivel`, `StrictMode`. Chaves:

- `salvador-limpa:sessao`
- `salvador-limpa:contas`
- `salvador-limpa:ocorrencias`
- `SEED_OCORRENCIAS`, `Gestao Restaurar`, `localStorage.clear`, limpar dados site
- `salvador-limpa:perfil` removido, `salvador-limpa:pontos` removido
- `CHAVE_SESSAO`, `CHAVE_OCORRENCIAS`, `CHAVE_CONTAS`, `CHAVE_PERFIL` removido, `CHAVE_PONTOS` removido

`setSessao`, `setOcorrencias`, `save` `useEffect`. `Conta` mock senha, `papel ?? cidadao`, `CONTAS_BASE`, `salvarContasCidadao`, `save null`, `conta seed` não duplicada. `foto` data URL, `JPEG`, `canvas`, `base64`, `max`, `localStorage` limite `catch`, `não persiste` se `quota`, app segue. `Protocolo`, `ocorrencia`, `historico`, `status`, `atualizadoEm`, `CSV`. `não owner`, `não multiusuario`, `não sync`, `não criptografia`, `não backup`, `não servidor`. `Sessao` `email`, `papel`, `desde`, `não nome`. `Conta`. `Denuncia anonima`. `Ecopontos` mock. `COOPERATIVAS`. `Gestor`. `no`. 

## 15. Identidade visual e UX

**Marca própria** `MarcaSL`, `IconeSL`, `Salvador Limpa`, `Limpeza urbana`, `favicon.svg`, `#004d9f`, `#003a78`, `#002f40`, `#f9b230`, `#2abeec`, `#08a89a`, `#6acc95`, `#0b6f86`, `#a86a00`, `#c62828`, `#eef2f6`, `#ffffff`, `#0e2a3a`, `#52677a`, `#d7e1e8`, `.barra-pms`, `#247dc0`, `#2490cd`, `Montserrat`, `Public Sans`, `font-display`, `font-sans`, `font-mono`, `Card`, `PageHeader`, `Button`, `rounded`, `shadow`, `focus`, `mobile`, `safe-area`, `pb-safe`, `pb-[calc...]`, `h-10`, `h-11`, `max`, `no-scrollbar`, `order`, `grid`, `sticky`, `backdrop`, `z`, `aria`. **Sem Prefeitura**, sem portal, sem logo oficial, sem `tel`, sem `Central156`, sem `Central123`, sem `tel:156`, sem `tel:123`, sem `tel:199`, sem `Defesa Civil`, sem `Limpurb`, sem `Ouvidoria`, sem `Transparencia`. `Servicos`, `Canais`, `Institucional`, `Salvador Limpa`, `title`. `tema`. `compacta`. `theme-color`. `lang`. `viewport`. `description`. `root`. `module`. 

**Pins** `PINO_PATH`, `pinoSvg`, `Pino`, `sl-pin`, `sl-pin--eco`, `sl-pin--critical`, `sl-pulse`, `E`, `teardrop`, `stroke`, `fill`, `aria`, `z`. **Sem bolinhas para ponto**. `status dot` pequeno ainda pode existir em `Badge`, `Timeline`, filtros, não marcador. `Sem simulacao`. `Sem pontos`. `Sem Prefeitura`. `Sem travessao`. 

**Acessibilidade**: `lang`, `aria`, `role`, `sr-only`, `focus-visible`, `Escape`, `onClose`, `body.overflow`, `scroll`, `touch`, `label`, `placeholder`, `required`, `hint`, `role=alert`, `role=status`, `aria-live`, `aria-pressed`, `aria-current`, `aria-expanded`, `aria-modal`, `aria-hidden`, `alt`, `title`, `keyboard`, `screen reader`, `prefers-reduced-motion`, `safe area`, `contrast`, `button`, `h-10`, `no`, `no`. `Pular`. `Modal`. `Map`. `Criar`. `Esqueci`. `Sem`. 

**UX**: `mobile-first`, `nav inferior`, `sticky`, `bottom`, `Denunciar central`, `backdrop`, `safe-area`, `header`, `footer`, `Pino`, `Modal`, `toast`, `empty`, `filtros`, `busca`, `scroll`, `h-46dvh`, `lg`, `order`, `responsive`, `no-scrollbar`, `text`, `h-10`, `motion`, `Esqueci`, `Criar`, `Protocolos`, `Gestão`, `mapa`. `no`. 

## 16. Limitações atuais

1. **Sem backend**: sem API, sync, verificação, autorização servidor, `CSP`, auditoria, backup, `multiusuario`, `real-time`, `PWA`, `service worker`, `manifest`, `produção`. `localStorage`, `JSON`, `catch`, `mock`, `CONTAS_BASE`.
2. **Autenticação mock**: `Conta`, `Sessao`, `senha texto`, `CONTA_GESTOR`, `CONTA_CIDADAO_TESTE`, `Esqueci indisponivel`, `Criar conta`, `não verifica e-mail`, `não hash`, `não reset`, `não 2FA`, `não OAuth`, `não JWT`, `não RBAC`, `não gestor cadastro`, `não role server`, `não `Prefeitura`, `não `Limpurb`. Usar conta teste só local.
3. **Protocolos não são por dono**: `ProtocolosPage` `autor==='cidadao'`, `não recebe sessao`, `Ocorrencia` `não owner`, `não email`, `não id usuario`, `não filtra `minhas` por conta`. `Protocolos só logado`, `não anonimo`, `não gestor`. `Protocolo` não é vinculado a `Conta`.
4. **Dados mock**: `ECOPONTOS`, `COOPERATIVAS`, `SEED`, `protocolo`, `horario`, `materiais`, `telefone`, `endereco`, `bairro`, `lat/lng`, `historico`, `pesoKg`, `KPIs`, `ranking`, `taxa`, `tempoMedio`, `CSV`, `Restaurar`. `COOPERATIVAS` `(71)3000-0000` inventado, `não da Prefeitura`. `KPIs` local. `não producao`.
5. **Mapa externo**: `Esri`, `OSM`, `Nominatim`, `tiles`, `attribution`, `online`, `offline`, `timeout`, `rate-limit`, `GPS`, `geolocalizacao`, `permissao`, `fallback`, `endereco`, `bairro`, `random`, `offset`, `não exibe coords`, `não valida endereco`, `não geocodificacao server`, `no`. `GPS` usa `navigator`, `Nominatim`, `fallback`, `bairroMaisProximo`, `centroDoBairro`, `Math.random` `offset` `coords`. `Nominatim` `CORS`, `limites`, `user-agent`, `contrato`. `Esri` `OSM`. 
6. **Foto local**: `data URL`, `JPEG`, `max900`, `.72`, `localStorage`, `quota`, `não moderacao`, `não storage server`, `não CDN`, `não EXIF removal`, `não acessibilidade automatica`, `não`. `fileToDataUrl`.
7. **CSV**: `não inclui foto`, `descricao`, `endereco`, `autor`, `lat/lng`, `historico`, `CSV`, `Blob`, `BOM`, `;`, `local`, `no`. 
8. **Qualidade**: `build`, `lint`, `no test suite`, `no E2E`, `no a11y automated`, `no visual screenshot` neste ambiente, `no image input`, `no clipboard`, `no`. 

### Próximos passos não implementados

Backend, API, sync, autenticação real, hash, reset, verificação e-mail, `2FA`, `OAuth`, `JWT`, `RBAC`, gestor admin, owner `Ocorrencia`, `Protocolos por usuario`, `auditoria`, `backup`, `CSP`, `offline`, `PWA`, `service worker`, `manifest`, `tests`, `E2E`, `a11y`, `CSV`, `Nominatim contrato`, `Esri contrato`, `foto`, `moderacao`, `storage`, `produção`. 

## 17. Verificação

`npm run build` ✓, `npm run lint` ✓, `tsc`, `oxlint`, `dist`. `npm run build`, `npm run lint`. **Não há testes automatizados**. **Não consigo ver imagens/clipboard neste ambiente**, `cannot read image`, `cannot read clipboard`, `model does not support image input`; verificação por build/lint/grep/CSS/code, **não afirmação visual**. `TEST_USERS.md`, `C:\Users\grazi\Documents\Salvador-Limpa`, `npm install`, `mirror`, `rodar`. `README`, `DOCUMENTACAO`, `TEST_USERS`. `no`. 

## 18. Usuários teste

`TEST_USERS.md`. `cidadao@salvadorlimpa.app`, `cidadao123`, `papel cidadao`. `gestor@salvadorlimpa.app`, `123salvador`, `papel gestor`. `anonimo` sem login/senha. `Criar conta`, `email+senha`, `confirmar`, mín.6, sem nome. `localStorage`, `CONTA_CIDADAO_TESTE`, `CONTA_GESTOR`, `CONTAS_BASE`, `CHAVE_CONTAS`, `Esqueci`. `no`. 

## 19. Resumo executivo

App responsivo PT-BR **Salvador Limpa**, registrar descarte **anonimo ou logado**, **mapa satélite + ruas**, **pins**, **filtros/legenda**, **Modal acima**, **3 passos**, **GPS/Nominatim**, **protocolos protegidos `cidadao`**, **ecopontos + guia + cooperativas**, **gestão protegida `gestor`**, **KPIs + CSV**, **localStorage mock**, **sem backend**, **sem Prefeitura**, **sem pontos**, **sem telefones municipais**, **sem travessoes**, **acessibilidade/mobile**, **React/TS/Tailwind/Vite/Leaflet**. `README`, `DOCUMENTACAO`, `TEST_USERS`. 
