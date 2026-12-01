# Guia do frontend

Este manual explica como o frontend funciona hoje e onde alterar cada parte.
Ele complementa o [README](./README.md), que apresenta a visão do projeto, o
escopo e o roadmap.

> **Estado atual:** aplicação de página única, exportada como site estático.
> Os dados ficam em JSON; não há API, banco de dados nem autenticação. O
> catálogo contém 33 atalhos do VS Code e cinco aplicativos, dos quais só o
> VS Code tem atalhos cadastrados. Os outros quatro aparecem na faixa
> decorativa, não na seleção funcional.

## Começar a desenvolver

Execute os comandos na raiz do repositório:

```bash
npm install
npm run dev
```

O Next.js inicia o servidor de desenvolvimento, normalmente em
`http://localhost:3000`. Os scripts da raiz delegam ao workspace `frontend`.
Antes de enviar alterações, rode:

```bash
npm run validate:data
npm test
npm run lint
npm run build
```

O build valida os dados, gera o índice da busca e exporta o site para
`frontend/out/`. Não edite manualmente arquivos em `out/`, `.next/` ou o índice
gerado.

## Mapa dos arquivos

```text
frontend/
├── app/
│   ├── page.tsx                 # Entrada da página inicial
│   ├── layout.tsx               # HTML raiz, idioma e metadados
│   └── globals.css              # Tokens e estilos da interface
├── components/
│   ├── discovery-app.tsx        # Busca, filtros, catálogo e resultados
│   └── app-icon-marquee.tsx     # Faixa decorativa animada
├── data/
│   ├── applications.json        # Aplicativos e caminhos dos ícones
│   ├── platforms.json           # Sistemas/plataformas
│   ├── categories.json          # Categorias de ações
│   ├── interaction-modes.json   # Formas de interação
│   ├── accessibility-features.json
│   ├── sources.json             # Fontes consultadas
│   ├── shortcuts.json           # Registros de atalhos
│   └── search-index.json        # Índice gerado; não editar
├── lib/
│   ├── schema.ts                # Tipos TypeScript e schemas Zod
│   ├── catalog.ts               # Carrega e valida os JSONs no app
│   ├── search.ts                # Índice MiniSearch e funções de busca
│   └── search.test.ts           # Testes unitários da busca
├── scripts/
│   ├── validate-data.ts         # Schema, IDs e referências entre registros
│   └── build-index.ts           # Gera data/search-index.json
└── public/app-icons/            # SVGs servidos localmente
```

Na raiz, `package.json` define o workspace e encaminha os comandos para
`frontend/`. `frontend/next.config.ts` configura `output: 'export'`, portanto a
versão de produção é composta por arquivos estáticos.

## Como a página é montada

1. `frontend/app/layout.tsx` define o idioma `pt-BR`, título, descrição e
   importa o CSS global.
2. `frontend/app/page.tsx` renderiza `DiscoveryApp`.
3. `frontend/components/discovery-app.tsx` é o componente cliente que contém
   os estados e a interface da busca, do catálogo e dos resultados.
4. `AppIconMarquee` é usado dentro do topo, antes do título principal. Ele é
   independente da seleção de aplicativos.
5. Os registros JSON são carregados e validados por `lib/catalog.ts`; o
   índice de texto já compilado é importado pela busca no cliente.

Ordem visual: cabeçalho, texto curto do hero, faixa de ícones, título e
descrição, campo de busca, catálogo selecionável, resultados, seção sobre e
rodapé. Os links do cabeçalho apontam para as seções `#explorar`, `#sobre` e
`#contribuir`.

## Lógica da busca

### Texto livre e índice

`frontend/lib/search.ts` monta os documentos de busca a partir dos atalhos. O
índice inclui título, descrição, notas, teclas e nomes/aliases de categorias.
Os termos são normalizados sem acentos e em minúsculas; MiniSearch usa busca
por prefixo e tolerância aproximada (`fuzzy: 0.2`).

O índice serializado é criado no build a partir de `shortcuts.json` e
`categories.json`. O componente carrega o índice e consulta os atalhos em
memória. Uma consulta vazia retorna todos os registros antes da aplicação dos
filtros. A busca textual não inclui automaticamente aliases de aplicativos ou
plataformas: esses aliases servem para sugerir filtros.

### Blocos de filtro

Os tipos de bloco são `application`, `platform`, `interaction`, `category` e
`accessibility`. As sugestões usam os nomes e aliases dos respectivos JSONs;
para aplicativos, são considerados apenas os que já têm pelo menos um atalho.
O texto digitado é comparado sem distinção de acentos, as sugestões já
selecionadas são omitidas e a lista mostra até seis opções.

Ao adicionar um bloco:

- blocos diferentes são combinados como condições **E**: o atalho precisa
  corresponder a todos;
- blocos da mesma categoria também permanecem como filtros ativos;
- o texto digitado é limpo e o foco volta ao campo de busca;
- a plataforma é guardada separadamente para poder substituir ou desativar
  a detecção automática.

A ordem dos resultados começa pela relevância da busca textual e, depois, os
blocos removem os registros incompatíveis.

### Plataforma detectada

O navegador é consultado para detectar macOS, Windows ou Linux. Android e
iPhone não recebem uma plataforma automática. A detecção inicial é usada
quando ainda não há escolha manual:

- `undefined`: usar a plataforma detectada, se existir;
- um bloco de plataforma: usar a escolha manual;
- `null`: não aplicar filtro de plataforma.

Remover o filtro de plataforma desativa a detecção automática para a busca
atual. “Limpar busca e filtros” também deixa a plataforma sem filtro. A
formatação das teclas é independente: no macOS, modificadores como `Cmd`,
`Option` e `Ctrl` são exibidos como símbolos.

### Teclado e acessibilidade da busca

O campo tem papel de combobox e liga-se à lista de sugestões por atributos
ARIA. Os comandos implementados são:

| Tecla | Ação |
|---|---|
| `Ctrl+K` ou `⌘+K` | Focar o campo de busca. |
| `↑` / `↓` | Mover a sugestão ativa. |
| `Enter` | Adicionar a sugestão ativa como filtro. |
| `Escape` | Limpar o texto e fechar as sugestões. |
| `Backspace` com texto vazio | Remover o último filtro ativo. |

Também é possível clicar numa sugestão, remover um bloco pelo botão próprio ou
limpar só o texto pelo botão “Limpar busca”. Uma região `aria-live` anuncia a
contagem de resultados; o estado da cópia também é anunciado.

## Catálogo funcional e resultados

O catálogo selecionável filtra `applications.json` para mostrar aplicativos
que tenham atalhos cadastrados. Hoje só o VS Code satisfaz esse critério; por
isso, os controles anterior/próximo ficam desativados. Selecionar o cartão
adiciona o bloco de aplicativo e filtra os resultados.

Cada cartão de resultado associa o atalho às entidades de aplicativo,
plataforma, interação, categoria e fonte. Ele mostra título, descrição,
notas quando existem, teclas, categoria, relevância para acessibilidade e
status da fonte.

O campo `keys` é uma lista de acordes: cada lista interna forma uma combinação
(por exemplo, `["Ctrl", "K"]`) e listas externas são etapas sequenciais. A seta
entre etapas recebe o texto acessível “depois”. O botão “Copiar atalho” formata
e copia as teclas usando a Clipboard API. Em caso de falha, o erro é registrado
no console e uma mensagem instrui a cópia manual.

## Faixa de ícones decorativa

`frontend/components/app-icon-marquee.tsx` recebe os aplicativos existentes;
não mantém uma segunda lista de logos. Ele repete visualmente esse conjunto e
renderiza duas faixas iguais. A faixa inteira se move com uma animação CSS de
loop, enquanto `requestAnimationFrame` mede as posições dos ícones em relação
ao centro e atualiza `transform`, `opacity` e o brilho verde do SVG.

Os valores de escala variam de `0.65` a `2.2`; a velocidade é aproximadamente
18 px/s. O `ResizeObserver` calcula a duração do loop a partir da largura real
do grupo. Assim, a ênfase segue a posição horizontal, não o índice do ícone.

O contêiner visual tem `aria-hidden="true"`; as imagens usam `alt=""` e não
são links nem controles. Com `prefers-reduced-motion: reduce`, o CSS interrompe
o deslocamento e o componente mantém uma composição estática. Não adicione
controles ou callbacks de seleção a este componente: a seleção pertence ao
catálogo funcional.

Os SVGs são locais, em `frontend/public/app-icons/`. O caminho de cada ícone é
o campo `icon` do aplicativo, no formato `/app-icons/nome.svg`.

## Dados: como adicionar ou alterar conteúdo

Os schemas e tipos reais estão em `frontend/lib/schema.ts`. Todos os registros
usam IDs estáveis em minúsculas, com hífens. Os arquivos relacionados usam
esses IDs como referências:

- `applications.json`: `id`, `name`, `shortName`, `aliases`, `description`,
  `icon`, `platforms` e, opcionalmente, `website`;
- `platforms.json`, `categories.json`, `interaction-modes.json` e
  `accessibility-features.json`: `id`, `name` e aliases;
- `sources.json`: `id`, `name`, URL e se a fonte é oficial;
- `shortcuts.json`: IDs de aplicativo, plataforma, interação, categorias e
  fonte; título, descrição, tipo, teclas/comando, notas, acessibilidade e
  verificação.

Um atalho tem `verification.status` igual a `official`, `community` ou
`pending`. O status `official` exige uma fonte marcada como oficial e uma data
`lastVerified` válida. O validador também rejeita IDs duplicados, referências
inexistentes, plataformas incompatíveis com o aplicativo, atalhos de teclado
sem `keys` e ícones SVG que não existem em `public/`.

### Exemplo: adicionar um aplicativo com atalhos

1. Consulte a fonte oficial e registre-a em `sources.json`.
2. Adicione o aplicativo em `applications.json`, com aliases, plataformas e
   um ícone SVG local. Coloque o arquivo em `public/app-icons/` e preencha
   `icon` com `/app-icons/arquivo.svg`.
3. Confira se as plataformas, categorias, modos de interação e recursos
   usados já existem nos respectivos JSONs; se não, crie esses registros
   primeiro.
4. Adicione os atalhos em `shortcuts.json`, usando IDs únicos e referências
   corretas. Cada combinação de plataforma deve ser um registro apropriado,
   não uma combinação ambígua como “Ctrl/Cmd”.
5. Rode `npm run validate:data` e `npm test`. `npm run build` também valida
   tudo e atualiza o índice antes de exportar.

Um aplicativo sem nenhum atalho pode aparecer na faixa decorativa, mas não
entra nas sugestões nem no catálogo selecionável. Novas categorias, modos e
recursos de acessibilidade passam a aparecer como sugestões a partir dos seus
dados; não crie listas duplicadas em `discovery-app.tsx`.

O schema aceita tipos `keys`, `gesture`, `command` e `voice`, mas a interface
atual apresenta combinações do campo `keys`. Para publicar outros tipos de
interação, amplie primeiro a renderização e a cópia em
`discovery-app.tsx`.

## Aparência, conteúdo e responsividade

Os estilos estão concentrados em `frontend/app/globals.css`. O arquivo importa
Tailwind, mas a interface atual é estilizada principalmente por seletores CSS
com nomes de classe. Siga esse padrão ao ajustar componentes existentes.

Comece pelos tokens em `:root`:

| Variável | Uso |
|---|---|
| `--color-bg` | Fundo principal. |
| `--color-surface`, `--color-surface-raised` | Superfícies e estados elevados. |
| `--color-border` | Bordas. |
| `--color-text`, `--color-text-muted` | Texto primário e secundário. |
| `--color-accent`, `--color-accent-soft` | Acento esmeralda e sua variante suave. |
| `--font-sans`, `--font-mono` | Tipografia da interface e das teclas. |

Os estilos do topo ficam em `.site-header`, `.hero`, `.app-marquee-visual`,
`h1`, `.hero-description`, `.search-area` e `.search-box`. O catálogo usa
`.catalog-section` e `.app-card`; resultados usam `.results-section`,
`.result-card` e classes iniciadas por `.result-`.

Para mudar textos da interface, edite os elementos em
`frontend/components/discovery-app.tsx` e os metadados em
`frontend/app/layout.tsx`. Os textos ainda estão escritos diretamente no
componente; não há atualmente um arquivo central de traduções.

As regras responsivas principais estão em `@media (max-width: 700px)` e
`@media (max-width: 390px)`. A regra `@media (prefers-reduced-motion: reduce)`
desativa animações e transições. Preserve os estados `:focus-visible` e o link
“Pular para o conteúdo” ao refazer a aparência.

## Limites e verificações atuais

- Não há API, banco de dados, login, internacionalização ou carregamento
  remoto do catálogo.
- Há testes unitários de busca em `frontend/lib/search.test.ts`; testes
  end-to-end e verificações automáticas com axe não estão configurados.
- As verificações manuais com leitores de tela continuam pendentes.
- Para testar as mudanças de código em `npm run dev`, use a mesma URL e o
  mesmo servidor no navegador e no preview do editor. O WebSocket
  `/_next/hmr` é do hot reload do servidor de desenvolvimento, não da busca;
  se falhar, alterações podem não aparecer até reiniciar o servidor e
  recarregar a página.
