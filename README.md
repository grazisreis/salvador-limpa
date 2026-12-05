# Salvador Limpa

Documentação completa: [`DOCUMENTACAO.md`](DOCUMENTACAO.md). Usuários teste: [`TEST_USERS.md`](TEST_USERS.md).

Aplicativo web responsivo para registrar descartes irregulares, acompanhar protocolos e encontrar ecopontos em Salvador/BA.

O layout foi desenhado para uso real na rua: mapa em primeiro plano, navegação inferior no celular, tipografia editorial e contraste alto. Não há cadastro obrigatório, backend pago, chave de mapa ou etapa de simulação.

## Stack

| Camada | Tecnologia |
|---|---|
| Base | React 19 + TypeScript + Vite |
| Estilo | Tailwind CSS 4 |
| Tipografia | Montserrat (títulos) + Public Sans (texto) |
| Ícones | Lucide React |
| Mapa | Leaflet + satélite Esri World Imagery (sem chave) + OpenStreetMap; pins em SVG |
| Dados | Mock local + persistência em `localStorage` |

Tudo gratuito: o app é estático e pode ser publicado em qualquer hospedagem de arquivos.

## Identidade visual

O Salvador Limpa usa identidade visual própria: azul municipal, faixa colorida de cinco tons, tipografia em caixa alta nos títulos e cabeçalho/rodapé com informações de atendimento. Não há referência à administração municipal nem links de acesso ao portal oficial.

A **marca do Salvador Limpa** foi criada do zero para este projeto (sol, ondas e folha num selo arredondado): é uma marca própria e não a logo oficial de nenhuma instituição.

## Como rodar

Pré-requisito: **Node.js 20+**.

### Windows

Dê **duplo clique em `rodar.bat`**. Ele instala as dependências (se necessário) e abre o app em `http://localhost:5173`.

Ou, no PowerShell:

```powershell
cd C:\Users\grazi\Documents\Salvador-Limpa
npm install
npm run dev
```

### Linux / macOS

```bash
npm install
npm run dev
```

Abra o endereço exibido no terminal (normalmente `http://localhost:5173`).

### Build de produção

```bash
npm run build
npm run preview
```

A pasta `dist/` pode ser publicada gratuitamente em Netlify, Vercel, GitHub Pages ou Cloudflare Pages. O `base: './'` já está configurado para subpastas.

> **Sobre o registro npm:** esta rede bloqueia o registro oficial, então o arquivo `.npmrc` aponta para o mirror `registry.npmmirror.com`. Se a sua rede permitir o registro oficial, apague o `.npmrc` (ou troque para `https://registry.npmjs.org/`) e rode `npm install` novamente.

## Telas

### Mapa

- Mapa em tela cheia no desktop, com painel lateral de ocorrências.
- No celular, o mapa aparece primeiro e a lista logo abaixo.
- Pins por status: terracota (pendente), ocre (em atendimento), verde-mangue (resolvido) e azul-oceano (ecoponto).
- Filtros por status, bairro e categoria, além de busca por protocolo, rua ou bairro.
- Toque em um pino ou na lista para abrir o detalhe com linha do tempo.

### Denunciar

- Fluxo em três passos: foto, local e detalhes.
- Foto opcional, com câmera ou arquivo; a imagem é reduzida automaticamente antes de salvar.
- Localização pelo GPS do navegador: o app identifica o bairro mais próximo e usa o reverse geocoding do OpenStreetMap para preencher **bairro e endereço automaticamente**.
- Se o serviço de geocodificação estiver indisponível, o bairro mais próximo é preenchido e o endereço fica com uma referência por GPS, que pode ser editada.
- Também é possível informar bairro e endereço manualmente.
- Categoria, urgência e descrição.
- Protocolo no formato `#SSA-2026-0000`.

### Protocolos

- Abas por status e linha do tempo expansível de cada denúncia.
- Sem sistema de pontos/gamificação.

### Ecopontos

- Busca por nome, bairro ou material.
- Filtro por tipo de resíduo.
- Endereço, horário e materiais aceitos por ponto.
- Guia de separação (papel, plástico, vidro, metal e orgânico).
- Cooperativas parceiras com telefone clicável.

### Gestão

- Indicadores: total, pendentes, em atendimento, resolvidas, tempo médio e volume desviado.
- Ranking de bairros por volume e criticidade.
- Distribuição por categoria.
- Fila de atendimento com troca de status em um toque (desktop e celular).
- Exportação CSV.
- **Acesso único:** e-mail + senha. O papel (`cidadao`/`gestor`) vem da conta/sessão, não de um seletor manual.
- **Cadastro de cidadão:** e-mail + senha + confirmar; sem nome. **Denúncia anônima** não exige conta.
- **Gestor:** conta com `papel: 'gestor'`; área de gestão exige sessão de gestor.

## Link direto para cada tela

| Tela | URL |
|---|---|
| Mapa | `http://localhost:5173/` |
| Denunciar | `http://localhost:5173/?pagina=denunciar` |
| Protocolos | `http://localhost:5173/?pagina=protocolos` |
| Ecopontos | `http://localhost:5173/?pagina=ecopontos` |
| Gestão | `http://localhost:5173/?pagina=gestor` |

## Capturas

- `preview-mobile.png`, mapa no celular
- `preview-desktop.png`, mapa no desktop
- `preview-denunciar.png`, fluxo de denúncia
- `preview-protocolos.png`, protocolos e linha do tempo
- `preview-ecopontos.png`, ecopontos e guia
- `preview-gestor.png`, painel de gestão

## Estrutura

```
src/
├── components/     # AppShell, MapView, Timeline e componentes de UI
├── data/           # ocorrências, ecopontos e cooperativas de exemplo
├── lib/            # catálogo, utilidades e geração de protocolo
├── pages/          # Mapa, Denunciar, Protocolos, Ecopontos e Gestão
├── App.tsx         # estado global e persistência
├── index.css       # Tailwind, fontes, mapa e animações
└── types.ts
```

## Persistência

Denúncias, contas (`email/senha/papel`) e sessão ficam no `localStorage` do navegador. Para voltar aos dados de exemplo, use **Gestão → Restaurar** ou limpe os dados do site no navegador.

## Deploy no GitHub Pages

`.github/workflows/deploy-pages.yml` roda `npm ci`, `npm run lint`, `npm run build`, publica `dist` com `actions/upload-pages-artifact` + `actions/deploy-pages`. Crie repo próprio, `git init`, `git add .`, `git commit`, `git branch -M main`, `git remote add origin ...`, `git push -u origin main`; habilite Pages com `GitHub Actions`. Não use `node_modules`, `dist`, screenshots nem token no commit. `base: './'`. `C:\Users\grazi\Documents\Salvador-Limpa`. `.npmrc`. `gh` não está autenticado.

## Próximos passos sugeridos

1. Backend gratuito (Supabase ou Firebase) para sincronizar entre dispositivos.
2. Autenticação e perfis reais para a equipe.
3. Integração com a base oficial de limpeza urbana e com o canal 123.
4. Armazenamento das fotos e moderação.
5. Transformar em PWA instalável (manifest + service worker).
6. Para produção, substituir o Nominatim por um geocodificador próprio ou com contrato de uso.
