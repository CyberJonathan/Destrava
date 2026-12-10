<div align="center">

# [NOME DO PROJETO]

### Uma biblioteca universal de interação digital.

**Encontre. Aprenda. Interaja.**

Atalhos, comandos, formas de navegação e recursos de acessibilidade para os aplicativos, sistemas e dispositivos que você usa todos os dias — com contexto, plataforma e fonte.

`Status: protótipo inicial` · `Licença: a definir` · `Contribuições: bem-vindas`

</div>

---

> [!IMPORTANT]
> **Este projeto está em fase inicial.** O protótipo implementa busca instantânea, filtros em blocos, sugestões, resultados contextualizados e 33 atalhos do VS Code para Windows, macOS e Linux. Há cinco aplicativos nos dados, mas só o VS Code possui atalhos e aparece no catálogo selecionável; os outros quatro são mostrados apenas na faixa decorativa. A meta de 100–300 atalhos ainda não foi atingida, e faltam testes manuais com leitores de tela. Os itens sem indicação de implementação continuam sendo especificações ou planos.
>
> Para entender e editar o código existente, consulte o [Guia do frontend](./GUIA-FRONTEND.md). Ele descreve a arquitetura real, os arquivos principais, a lógica da busca e como alterar dados e aparência.

### Legenda de status usada neste documento

| Marcador | Significado |
|---|---|
| ✅ **Implementado** | Existe no código e funciona. |
| 🟢 **MVP** | Faz parte do escopo da primeira versão. Deve ser construído no protótipo. |
| 🟡 **Planejado** | Decidido como direção do projeto, mas fora do MVP. |
| 🔵 **Futuro** | Ideia em avaliação. Pode mudar ou não acontecer. |

---

## Sumário

- [Apresentação](#-apresentação)
- [O problema](#-o-problema)
- [A solução](#-a-solução)
- [Diferenciais](#-diferenciais)
- [Público-alvo](#-público-alvo)
- [Como funciona](#-como-funciona)
- [Acessibilidade](#-acessibilidade)
- [Fontes e confiabilidade](#-fontes-e-confiabilidade)
- [Interface e identidade visual](#-interface-e-identidade-visual)
- [Recursos](#-recursos)
- [Escopo do MVP](#-escopo-do-mvp)
- [Arquitetura](#-arquitetura)
- [Modelo de dados](#-modelo-de-dados)
- [Tecnologias](#-tecnologias)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Instalação e execução local](#-instalação-e-execução-local)
- [Como evoluir o protótipo](#-como-evoluir-o-protótipo)
- [Roadmap](#-roadmap)
- [Contribuição](#-contribuição)
- [Monetização futura](#-monetização-futura)
- [O futuro do projeto](#-o-futuro-do-projeto)
- [Licença](#-licença)

---

## ✦ Apresentação

Existem funcionalidades incríveis escondidas em softwares que usamos todos os dias. O problema não é necessariamente que elas não existam — muitas vezes, simplesmente não sabemos que existem, ou não sabemos como encontrá-las.

**[NOME DO PROJETO]** é uma aplicação web para descobrir **como interagir** com tecnologia: atalhos de teclado, comandos, gestos, formas de navegação sem mouse e recursos de acessibilidade de softwares, sistemas operacionais, aplicativos e dispositivos.

Este não é "mais um site de atalhos". A pergunta central que o projeto responde é:

> **"Como posso fazer isso, neste aplicativo, neste dispositivo e usando esta forma de interação?"**

---

## ✦ O problema

O conhecimento sobre interação digital está **fragmentado**. Ele existe — espalhado pelas documentações oficiais da Apple, Google, Microsoft, Mozilla, VS Code, projetos de leitores de tela e muitos outros —, mas encontrá-lo é trabalhoso.

Para descobrir como realizar uma única tarefa, uma pessoa frequentemente precisa:

1. descobrir o nome correto da função;
2. pesquisar em um buscador;
3. encontrar a documentação oficial;
4. localizar a seção correta;
5. verificar se a informação vale para a sua plataforma;
6. entender se há diferença entre teclado, mouse, toque ou leitor de tela;
7. interpretar uma documentação técnica.

Esse caminho é cansativo para qualquer pessoa — e **especialmente difícil para quem depende de teclado, leitores de tela ou outras tecnologias assistivas**, justamente o público para quem essa informação é mais essencial.

Há ainda um segundo problema: muitas listas de atalhos apresentam informações **sem contexto**, como se fossem universais. Na prática, um atalho pode variar conforme o sistema operacional, a versão do software, o layout do teclado e o estado do aplicativo.

---

## ✦ A solução

Uma busca central, rápida e contextual, que transforma esse processo de vários passos em uma única consulta.

O usuário pode digitar livremente ou montar a consulta com **blocos** (tags de contexto):

```
⌕  [ VS Code ] [ Windows ] [ Teclado ] [ Navegação ]              ⌘ K
```

E recebe respostas contextualizadas:

```
VS CODE · WINDOWS · TECLADO

Navegar pela interface

  F6            Move o foco entre as partes principais da interface.
  Shift + F6    Move o foco para a parte anterior.

Categoria: Navegação · Interação: Teclado · Acessibilidade: Sim
● Fonte oficial — code.visualstudio.com
```

Cada resultado informa **o quê**, **onde**, **como** e **segundo quem**: ação, aplicativo, plataforma, forma de interação, categoria, descrição e fonte.

---

## ✦ Diferenciais

- **Contexto antes de teclas.** Todo item pertence a um aplicativo, plataforma e forma de interação. Nada é apresentado como universal quando não é.
- **Busca por blocos.** Filtros combináveis (aplicativo + plataforma + interação + ação) em uma única barra, com sugestões enquanto se digita.
- **Acessibilidade como núcleo, não como apêndice.** Leitores de tela, navegação por teclado, gestos e comandos de voz são cidadãos de primeira classe no catálogo — e o próprio site segue boas práticas de acessibilidade.
- **Fonte em cada item.** Prioridade para documentação oficial, com status de verificação visível.
- **Arquitetura extensível.** Novos aplicativos, plataformas e formas de interação entram como **dados**, não como código novo.
- **Do atalho ao conhecimento.** Visão de longo prazo inclui trilhas de aprendizado (ex.: "usar o VS Code sem mouse").

---

## ✦ Público-alvo

| Público | O que ganha |
|---|---|
| **Pessoas que usam tecnologias assistivas** (leitores de tela, teclado exclusivo, controle por voz) | Um ponto central para descobrir como realizar tarefas em diferentes aplicativos sem depender do mouse. |
| **Desenvolvedores e profissionais técnicos** | Consulta rápida de atalhos e comandos de ferramentas do dia a dia, por plataforma. |
| **Usuários em geral** | Descoberta de recursos que já existem nos softwares que usam, mas que nunca encontraram. |
| **Instituições de ensino** | Material de apoio para ensinar letramento digital e acessibilidade. |
| **Profissionais de acessibilidade e UX** | Referência organizada sobre padrões de interação entre plataformas. |
| **Empresas** | Base para treinamentos internos e onboarding em ferramentas (visão futura). |

---

## ✦ Como funciona

### 1. Busca central 🟢 MVP

O principal elemento da aplicação. Aceita texto livre e blocos de contexto. A busca deve ser **instantânea** (resultados enquanto se digita) e tolerante a pequenos erros de digitação.

### 2. Blocos de contexto 🟢 MVP

Cada bloco é um filtro tipado. Tipos de bloco previstos:

| Tipo de bloco | Exemplos | MVP |
|---|---|---|
| Aplicativo | VS Code, Chrome, Firefox, Google Docs | 🟢 |
| Plataforma / sistema operacional | Windows, macOS, Linux, Android, iOS | 🟢 |
| Forma de interação | Teclado, mouse, toque, leitor de tela, voz | 🟢 |
| Categoria / ação | Navegação, edição, pesquisa, abas, janelas | 🟢 |
| Recurso de acessibilidade | Foco, leitor de tela, ampliação, alto contraste | 🟢 |
| Dispositivo | Desktop, smartphone, tablet | 🟡 |
| Versão | VS Code 1.x, Windows 11 | 🟡 |

Comportamento esperado:

- enquanto o usuário digita, a interface **sugere blocos** correspondentes (ex.: digitar "vs" sugere `[ VS Code ]`);
- um bloco pode ser adicionado com `Enter` ou `Tab` e removido com `Backspace` (quando o campo de texto está vazio) ou pelo botão de remover do próprio bloco;
- blocos e texto livre são combinados: blocos filtram, texto livre ordena por relevância;
- o atalho `Ctrl + K` (Windows/Linux) / `⌘ + K` (macOS) leva o foco para a busca de qualquer ponto da página.

### 3. Resultados contextualizados 🟢 MVP

Cada resultado mostra: contexto (aplicativo · plataforma · interação), título da ação, combinação de teclas ou comando, descrição, categoria, indicação de acessibilidade, status da fonte e ação de **copiar**.

### 4. Catálogo de aplicativos 🟢 MVP

Seção abaixo da busca para descobrir aplicativos disponíveis. Selecionar um aplicativo adiciona o bloco correspondente à busca. Ela é independente da faixa decorativa de ícones e continua sendo o único componente responsável pela seleção de aplicativos. **No protótipo atual, somente o VS Code tem atalhos cadastrados e pode ser selecionado.**

### 5. Modo de aprendizado 🔵 Futuro

Trilhas progressivas a partir de um objetivo, por exemplo *"Quero aprender a usar o VS Code sem mouse"*:

1. navegação → 2. edição → 3. pesquisa → 4. terminal → 5. comandos → 6. acessibilidade.

---

## ✦ Acessibilidade

Acessibilidade é **um dos principais diferenciais do projeto** em duas dimensões: o que o catálogo contém e como o site é construído.

### O que o catálogo cobre

- navegação por teclado e navegação sem mouse;
- atalhos de teclado;
- leitores de tela: **NVDA**, **VoiceOver**, **TalkBack** (outros no futuro);
- comandos de voz;
- gestos em dispositivos móveis;
- gerenciamento de foco e navegação entre componentes;
- recursos de acessibilidade nativos dos sistemas;
- alternativas de interação para quem usa tecnologias assistivas.

### Como o site é construído

Meta: conformidade com **WCAG 2.2 nível AA**. Estes requisitos são **obrigatórios desde o protótipo**, não melhorias posteriores:

- [ ] navegação completa por teclado, sem armadilhas de foco;
- [ ] foco **sempre visível** e com contraste adequado;
- [ ] ordem de `Tab` lógica e coerente com a ordem visual;
- [ ] link "Pular para o conteúdo" como primeiro elemento focável;
- [ ] HTML semântico (`header`, `nav`, `main`, `section`, `footer`, listas, títulos hierárquicos);
- [ ] componentes interativos seguindo os padrões do **WAI-ARIA Authoring Practices** (busca com sugestões no padrão *combobox*, carrossel com controles acessíveis);
- [ ] resultados de busca anunciados a leitores de tela via região `aria-live` (ex.: "12 resultados encontrados");
- [ ] contraste mínimo de 4.5:1 para texto e 3:1 para componentes de interface;
- [ ] informação nunca transmitida **apenas** por cor ou ícone (ícones acompanhados de texto ou rótulo acessível);
- [ ] layout funcional com zoom de até 200% e com tamanhos de fonte aumentados no navegador (unidades relativas, `rem`);
- [ ] respeito a `prefers-reduced-motion` — animações desativadas ou reduzidas;
- [ ] textos claros e diretos;
- [ ] áreas de toque com tamanho adequado em dispositivos móveis;
- [ ] idioma da página declarado (`lang="pt-BR"`).

Testes de acessibilidade previstos: verificação automatizada (ex.: axe) e **testes manuais com teclado, NVDA e VoiceOver**. Testes automatizados não substituem testes manuais.

---

## ✦ Fontes e confiabilidade

O projeto prioriza informações das **documentações oficiais**. Atalhos variam conforme sistema, versão, layout de teclado e contexto do aplicativo — por isso, cada item carrega metadados de origem.

### Metadados de cada item

| Campo | Descrição |
|---|---|
| Fonte | Nome da origem (ex.: "Documentação oficial do VS Code"). |
| URL | Link direto para a seção da documentação. |
| Plataforma | Onde a informação é válida. |
| Versão | Versão do software/sistema, quando relevante. |
| Data de verificação | Última vez que alguém conferiu a informação na fonte. |
| Status de verificação | Ver abaixo. |

### Status de verificação

| Status | Significado |
|---|---|
| ● **Fonte oficial** | Informação encontrada na documentação oficial e vinculada à URL. |
| ◐ **Verificado pela comunidade** | Informação revisada por contribuidores, sem fonte oficial direta. |
| ○ **Contribuição pendente** | Enviada por usuário, ainda não revisada. Exibida com aviso claro. |

O status é sempre comunicado **por texto**, não apenas pelo símbolo ou pela cor.

### Princípios editoriais

- Nenhum item sem plataforma definida.
- Nenhum item marcado como "Fonte oficial" sem URL verificável.
- Quando o comportamento depende de layout de teclado ou configuração, isso deve constar na descrição ou em notas.
- Na dúvida, não publicar.

---

## ✦ Interface e identidade visual

### Direção visual

Minimalista, premium, tecnológica e elegante. Inspirada na sensação de simplicidade e precisão de produtos premium — **sem copiar o design de nenhuma empresa específica**. Foco absoluto em conteúdo, muito espaço negativo, hierarquia tipográfica forte e animações sutis.

### Paleta

Proporção visual alvo: **~90% neutro, ~10% verde**. O verde-esmeralda é acento, nunca fundo dominante.

| Token | Valor sugerido | Uso |
|---|---|---|
| `--color-bg` | `#0A0A0A` | Fundo principal (preto quase absoluto). |
| `--color-surface` | `#141414` | Cartões, barra de busca. |
| `--color-surface-raised` | `#1C1C1C` | Elementos elevados, hover. |
| `--color-border` | `#2A2A2A` | Bordas sutis. |
| `--color-text` | `#F5F5F5` | Texto principal. |
| `--color-text-muted` | `#A3A3A3` | Texto secundário. |
| `--color-accent` | `#10B981` | Verde-esmeralda: foco, estados ativos, indicadores. |
| `--color-accent-soft` | `rgba(16,185,129,0.12)` | Brilhos e fundos sutis de destaque. |

> Os valores são ponto de partida. Qualquer ajuste deve manter os contrastes mínimos definidos em [Acessibilidade](#-acessibilidade). Um tema claro é 🟡 Planejado.

**Onde o verde aparece:** anel de foco, bloco/elemento ativo, bordas selecionadas, indicador de "Fonte oficial", pequenos ícones, pequenas iluminações e na identidade visual.

### Tipografia

Uma família sans-serif moderna para a interface e uma monoespaçada para teclas e comandos. Teclas renderizadas como "keycaps" (`<kbd>`) discretos.

### Landing page (página única no MVP) 🟢 MVP

Estrutura, de cima para baixo:

1. **Navegação superior minimalista** — logotipo/nome à esquerda; poucos links (ex.: Explorar, Sobre, Contribuir) à direita.
2. **Faixa decorativa de ícones** — aparece acima do título; é somente visual.
3. **Hero centralizado**
   - Headline: **"Encontre a forma mais rápida de interagir."**
   - Subheadline sobre atalhos e recursos de acessibilidade.
4. **Barra de busca grande e central** — o elemento principal da página.
   ```
   ⌕  [ VS Code ] [ Windows ] [ teclado ] [ navegar ]          Ctrl K
   ```
5. **Catálogo funcional de aplicativos** — seleção de um aplicativo para filtrar resultados.
6. **Resultados** — atualizados conforme texto e filtros; sem consulta, mostram os atalhos que combinam com os filtros ativos.
7. **Seção curta sobre o projeto** — posicionamento e fontes.
8. **Rodapé** — link para contribuir e informações do projeto.

### Faixa decorativa de aplicativos 🟢 MVP

Uma faixa lenta e contínua percorre a landing page acima do título principal. Exibe ícones locais do GitHub, VS Code, Chrome, Google e WhatsApp. A escala, a opacidade e o acento verde de cada ícone são calculados pela distância horizontal até o centro da faixa, independentemente da ordem. Os ícones são conteúdo decorativo: não selecionam aplicativos nem alteram a busca; essa função pertence exclusivamente ao catálogo funcional.

- A animação não tem controles e não pausa ao passar o ponteiro.
- Com `prefers-reduced-motion`, o movimento é removido e os ícones permanecem em uma composição estática.
- A faixa usa os registros existentes do catálogo; cópias visuais do mesmo conjunto permitem manter o loop sem duplicar os dados de origem.
- Somente o VS Code possui atalhos hoje. Os demais aplicativos aparecem na faixa visual, mas ainda não são oferecidos como filtros selecionáveis.
- Os SVGs são adaptações da biblioteca [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0 1.0); as marcas continuam pertencendo aos respectivos titulares.

### Cartão de resultado 🟢 MVP

```
VS CODE · WINDOWS · TECLADO

Navegar pela interface

  [ F6 ]

Move o foco entre as partes principais da interface.

Categoria: Navegação     Plataforma: Windows
Interação: Teclado       Acessibilidade: Sim

● Fonte oficial                         [ Copiar atalho ]
```

O cartão deve deixar claro que se trata de uma **informação contextualizada**, não apenas de uma combinação de teclas. Ao copiar, um aviso acessível confirma a ação ("Atalho copiado").

---

## ✦ Recursos

| Recurso | Status |
|---|---|
| Busca central instantânea com texto livre | 🟢 MVP |
| Sistema de blocos/filtros com sugestões | 🟢 MVP |
| Atalho global `Ctrl/⌘ + K` para a busca | 🟢 MVP |
| Catálogo inicial de aplicativos e plataformas | 🟢 MVP |
| Cartões de resultado com contexto, fonte e status | 🟢 MVP |
| Copiar atalho | 🟢 MVP |
| Faixa contínua decorativa de ícones | 🟢 MVP |
| Interface responsiva e acessível (WCAG 2.2 AA) | 🟢 MVP |
| Página dedicada por aplicativo | 🟡 Planejado |
| Filtro por versão e dispositivo | 🟡 Planejado |
| Tema claro | 🟡 Planejado |
| Sistema de contribuição pela interface | 🟡 Planejado |
| Verificação e votação comunitária | 🟡 Planejado |
| PWA (uso offline) | 🟡 Planejado |
| Internacionalização (inglês e outros idiomas) | 🟡 Planejado |
| Favoritos e coleções pessoais | 🔵 Futuro |
| Trilhas de aprendizado | 🔵 Futuro |
| Geração de cheat sheets | 🔵 Futuro |
| Sincronização entre dispositivos | 🔵 Futuro |
| Extensão para navegador | 🔵 Futuro |
| Extensão para VS Code | 🔵 Futuro |
| Suporte ampliado a comandos de voz | 🔵 Futuro |
| Integração com tecnologias assistivas | 🔵 Futuro |
| API pública | 🔵 Futuro |
| Modo para escolas e empresas / coleções organizacionais | 🔵 Futuro |

---

## ✦ Escopo do MVP

O MVP é **propositalmente pequeno**. O objetivo é validar a experiência de busca contextual com um conjunto limitado e bem curado de dados — não cadastrar milhares de softwares.

### Prioridades (em ordem)

1. busca;
2. sistema de blocos/filtros;
3. catálogo de aplicativos;
4. atalhos;
5. plataforma;
6. categorias;
7. fontes oficiais;
8. acessibilidade;
9. interface responsiva;
10. arquitetura preparada para expansão.

### Catálogo inicial sugerido

| Tipo | Itens |
|---|---|
| Aplicativos | VS Code, Chrome, Firefox, GitHub, Google Docs |
| Sistemas | Windows, macOS, Linux |
| Leitores de tela | NVDA, VoiceOver |
| Formas de interação | Teclado, leitor de tela |

Meta de dados: **entre 100 e 300 itens bem documentados**, todos com fonte. Android, iOS, TalkBack, Microsoft Word, Excel e Google Sheets entram logo após o MVP.

### Fora do MVP

Contas de usuário, backend com banco de dados, contribuição pela interface, favoritos, trilhas de aprendizado, extensões, PWA e qualquer recurso pago.

### Critérios de aceite do MVP

- [ ] Digitar texto livre retorna resultados relevantes em tempo real.
- [ ] Digitar parte do nome de um aplicativo, plataforma ou categoria sugere o bloco correspondente.
- [ ] Combinar blocos filtra corretamente (ex.: `[VS Code] [Windows]` não mostra itens de macOS).
- [ ] Estado vazio útil: sem resultados, a interface sugere remover blocos ou explorar o catálogo.
- [ ] Todo resultado exibe contexto, descrição, categoria, fonte e status.
- [ ] Copiar atalho funciona e é anunciado a leitores de tela.
- [ ] Toda a página é operável apenas com teclado.
- [ ] Testes manuais com NVDA (Windows) e VoiceOver (macOS) concluídos sem bloqueios.
- [ ] Pontuação de acessibilidade do Lighthouse ≥ 95 e zero violações críticas no axe.
- [ ] Funciona bem em telas de 320px até desktop largo.
- [ ] Adicionar um novo aplicativo exige apenas criar/editar arquivos de dados.

---

## ✦ Arquitetura

A arquitetura é pensada para ser **simples no início e escalável depois**.

### Visão conceitual (longo prazo)

```
Usuário
   ↓
Web App / PWA
   ↓
Sistema de busca
   ↓
API
   ↓
Banco de dados
```

### Arquitetura do MVP (implementada)

No protótipo atual, não há servidor de aplicação nem banco de dados. Os dados vivem no repositório em arquivos JSON, são validados por schemas e referências cruzadas e compilados em um índice MiniSearch no momento do build. A aplicação Next.js é exportada como arquivos estáticos; a busca e os filtros rodam no navegador.

```
Arquivos JSON em frontend/data/
   ↓  validação por schema e referências (scripts/validate-data.ts)
Índice MiniSearch gerado (data/search-index.json)
   ↓
Next.js exportado para frontend/out/ (busca executada no cliente)
   ↓
Usuário
```

O índice `frontend/data/search-index.json` é gerado pelo script de build e ignorado pelo Git; não o edite manualmente. Os detalhes do fluxo e dos estados da interface estão no [Guia do frontend](./GUIA-FRONTEND.md).

#### Fluxo implementado

1. `validate-data.ts` verifica os schemas, IDs, ícones e relações entre atalhos, aplicativos, plataformas, categorias e fontes.
2. `build-index.ts` compila títulos, descrições, notas, teclas e categorias em um índice MiniSearch.
3. `DiscoveryApp` carrega o catálogo e o índice no navegador. A busca textual ordena os atalhos; os blocos selecionados filtram os resultados em conjunto.
4. As sugestões de blocos vêm dos nomes e aliases dos dados. A plataforma pode ser pré-selecionada pelo navegador, alterada manualmente ou removida.
5. Os resultados exibem contexto e fonte. A ação “Copiar atalho” usa a área de transferência e anuncia o sucesso ou a falha.
6. A faixa de ícones é independente: ela mostra visualmente os aplicativos, sem selecionar nem filtrar resultados.

**Por que assim:**

- **Custo e complexidade mínimos** — hospedagem estática, sem infraestrutura para manter.
- **Busca instantânea** — com algumas centenas ou poucos milhares de itens, buscar no cliente é mais rápido que qualquer ida ao servidor.
- **Contribuição via pull request** — cada mudança nos dados é revisável, versionada e rastreável, o que combina com a exigência de fontes.
- **Migração preparada** — como o modelo de dados já é estruturado, mover para API + banco de dados no futuro não exige redesenhar as entidades.

### Evolução prevista 🟡 Planejado

Quando o volume de dados, contribuições pela interface ou contas de usuário exigirem, entram: API, banco de dados relacional e um mecanismo de busca dedicado. A camada de acesso a dados do front-end deve ser isolada desde o MVP (ex.: um módulo `search`/`data`), para que trocar "arquivos locais" por "API" afete um único ponto do código.

### Princípio de extensibilidade

Aplicativos, plataformas, categorias, formas de interação e recursos de acessibilidade são **entidades de dados**. Nenhum deles deve estar fixado no código da interface. Adicionar "Figma" ou "TalkBack" deve significar adicionar registros — nunca alterar componentes.

---

## ✦ Modelo de dados

### Entidades conceituais

| Entidade | Descrição | MVP |
|---|---|---|
| `Application` | Software ou serviço (VS Code, Chrome, NVDA). | 🟢 |
| `Platform` | Sistema operacional ou ambiente (Windows, macOS, Web). | 🟢 |
| `Action` | Intenção independente da modalidade, com textos e aliases por idioma. | 🟢 |
| `Interaction` | Forma contextual de realizar uma ação em aplicativo/plataforma; pode ter teclas, comando, gesto e múltiplas fontes. | 🟢 |
| `Shortcut` | Modelo legado mantido temporariamente para compatibilidade durante a migração. | 🟡 |
| `Category` | Tipo de ação (Navegação, Edição, Pesquisa). | 🟢 |
| `InteractionMode` | Forma de interação (Teclado, Toque, Leitor de tela, Voz). | 🟢 |
| `Source` | Origem da informação (documentação, URL). | 🟢 |
| `AccessibilityFeature` | Recurso de acessibilidade (foco, leitura de tela, ampliação). | 🟢 |
| `Command` | Comando textual (paleta de comandos, terminal, voz). No MVP pode ser representado como um `Shortcut` de tipo `command`. | 🟡 |
| `Device` | Tipo de dispositivo (desktop, smartphone, tablet). | 🟡 |
| `Version` | Versão de software/sistema à qual o item se aplica. | 🟡 |
| `Contributor` | Pessoa que contribuiu ou verificou um item. | 🟡 |

### Schemas (TypeScript e Zod)

O protótipo define `Action` e `Interaction` em `frontend/lib/schema.ts`.
Títulos, descrições e aliases são mapas indexados por locale, por exemplo
`pt-BR` e `en`. As referências de categoria pertencem à ação; aplicativo,
plataforma, modo, payload, verificação e fontes pertencem à interação. O campo
de teclas é opcional para interações não baseadas em teclado.

```ts
type VerificationStatus = "official" | "community" | "pending";

type ShortcutKind = "keys" | "gesture" | "command" | "voice";
type Locale = string; // BCP 47, por exemplo "pt-BR" ou "en"

interface Action {
  id: string;
  titles: Record<Locale, string>;
  descriptions: Record<Locale, string>;
  aliases: Record<Locale, string[]>;
  categoryIds: string[];
}

interface Interaction {
  id: string; // único e imutável; não derivar de título ou contexto
  actionId: string;
  applicationId: string;
  platformId: string;
  interactionModeId: string;
  kind: ShortcutKind;
  keys?: string[][];
  command?: string;
  gesture?: string;
  accessibility: boolean;
  accessibilityFeatureIds?: string[];
  notes?: string;
  version?: string;
  sources: Array<{ sourceId: string; url?: string }>;
  verification: {
    status: VerificationStatus;
    lastVerified: string | null;
  };
}

interface Application {
  id: string;            // slug estável, ex.: "vscode"
  name: string;          // "VS Code"
  aliases: string[];     // ["vscode", "visual studio code", "code"]
  description: string;
  platforms: string[];   // ids de Platform
  website?: string;
}

interface Platform {
  id: string;            // "windows" | "macos" | "linux" | ...
  name: string;
  aliases: string[];
}

interface Category {
  id: string;            // "navigation"
  name: string;          // "Navegação"
  aliases: string[];     // ["navegar", "navegação", "foco"]
}

interface InteractionMode {
  id: string;            // "keyboard" | "screen-reader" | "touch" | "voice" | "mouse"
  name: string;
  aliases: string[];
}

interface Source {
  id: string;
  name: string;          // "Documentação oficial do VS Code"
  url: string;
  official: boolean;
}

interface Shortcut {
  id: string;                        // único e estável
  applicationId: string;
  platformId: string;
  categoryIds: string[];
  interactionModeId: string;
  kind: ShortcutKind;
  title: string;                     // "Navegar pela interface"
  keys?: string[][];                 // [["F6"]] ou [["Ctrl","K"],["Ctrl","S"]] para sequências
  command?: string;                  // texto do comando, quando kind = "command" | "voice"
  description: string;
  accessibility: boolean;            // relevante para acessibilidade?
  accessibilityFeatureIds?: string[];
  notes?: string;                    // variações por layout de teclado, contexto etc.
  version?: string;
  sourceId: string;
  sourceUrl?: string;                // âncora específica, se diferente da Source
  verification: {
    status: VerificationStatus;
    lastVerified: string | null;     // ISO 8601, ex.: "2026-12-01"
  };
}
```

Os 33 registros antigos ainda ficam em `frontend/data/shortcuts.json`.
`legacy-shortcut-action-map.json` associa cada ID legado a uma ação, e
`migrate-legacy-shortcuts.ts` projeta esses registros como interações para
busca e interface. Interações nativas e novas ficam em
`frontend/data/interactions.json`. Essa ponte evita duplicar os dados e pode
ser removida somente após migrar os registros e consumidores legados.
Os IDs das interações migradas preservam os IDs originais de `Shortcut`;
novos IDs devem ser atribuídos uma vez e não podem depender de campos editáveis.

Convenções:

- `id` em minúsculas, com hífens (`vscode-windows-focus-next-part`).
- Nomes de teclas padronizados: `Ctrl`, `Shift`, `Alt`, `Cmd`, `Option`, `Enter`, `Tab`, `Esc`, `Space`, `F1`–`F12`, setas como `ArrowUp` etc. A interface decide como exibi-las (ex.: `⌘` no macOS).
- Atalhos que existem em várias plataformas são **itens separados por plataforma**. Nunca um único item "Ctrl/Cmd".

### Exemplo de dados

```json
{
  "id": "vscode-windows-focus-next-part",
  "applicationId": "vscode",
  "platformId": "windows",
  "categoryIds": ["navigation"],
  "interactionModeId": "keyboard",
  "kind": "keys",
  "title": "Navegar pela interface",
  "keys": [["F6"]],
  "description": "Move o foco entre as partes principais da interface.",
  "accessibility": true,
  "accessibilityFeatureIds": ["focus-navigation"],
  "sourceId": "vscode-docs",
  "verification": { "status": "official", "lastVerified": null }
}
```

> [!WARNING]
> Os exemplos neste README são **ilustrativos**. Antes de qualquer item ser publicado como "Fonte oficial", ele precisa ser conferido na documentação correspondente e receber `lastVerified` preenchido.

---

## ✦ Tecnologias

### ✅ Stack usada no protótipo

| Camada | Implementação | Por quê |
|---|---|---|
| Linguagem | **TypeScript** | Modelo tipado para os dados do catálogo. |
| Framework | **Next.js** com exportação estática | A aplicação é compilada para arquivos estáticos, sem servidor ou banco de dados. |
| UI | **React** | Interface interativa da busca, filtros e resultados. |
| Componentes acessíveis | HTML semântico e componentes React próprios | Combobox, filtros removíveis e controles operáveis por teclado; testes manuais com leitores de tela continuam pendentes. |
| Estilo | **Tailwind CSS** e tokens CSS próprios | Base de estilos e paleta neutra com acento verde. |
| Busca no cliente | **MiniSearch** | Índice gerado no build; busca aproximada e por prefixo no navegador. |
| Validação de dados | **Zod** | Schema e referências entre arquivos são validados antes do build. |
| Testes | **Vitest** | Testes unitários da busca; testes e2e e axe ainda não estão configurados. |
| Qualidade | **ESLint** com configuração do Next.js | Verificação estática do código. |
| Hospedagem | Exportação estática em `frontend/out/` | Pronta para um host estático; publicação ainda não configurada. |

### 🔵 Tecnologias futuras (em avaliação)

Para a fase com backend: um banco relacional (ex.: PostgreSQL), uma API própria e um mecanismo de busca dedicado (ex.: Meilisearch ou Typesense). Nada disso é necessário no MVP.

---

## ✦ Estrutura do projeto

> ✅ **Estrutura atual do protótipo.** A aplicação fica em `frontend/`; os comandos npm são executados da raiz pelo workspace.

```
.
├── frontend/
│   ├── app/                   # Entrada da página, layout, metadados e CSS global
│   ├── components/            # Interface da busca e faixa decorativa
│   ├── data/                  # Dados JSON e índice de busca gerado
│   ├── lib/                   # Schemas, carregamento do catálogo e busca
│   ├── public/app-icons/      # Ícones SVG locais dos aplicativos
│   ├── scripts/               # Validação dos dados e geração do índice
│   ├── next.config.ts         # Exportação estática do Next.js
│   └── package.json           # Scripts e dependências do frontend
├── .gitignore
├── package.json               # Workspace e scripts usados na raiz
├── package-lock.json
├── GUIA-FRONTEND.md           # Manual técnico para entender e alterar o frontend
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── LICENSE
└── README.md
```

---

## ✦ Instalação e execução local

> [!NOTE]
> O protótipo está implementado como workspace npm. Execute os comandos a partir da raiz do repositório.

### Pré-requisitos

- Node.js LTS
- npm
- Git

### Instalação e execução

```bash
# Clonar o repositório
git clone https://github.com/CyberJonathan/IndexSemOlho.git
cd IndexSemOlho

# Instalar dependências
npm install

# Validar o catálogo de dados
npm run validate:data

# Iniciar em modo de desenvolvimento
npm run dev

# Gerar a versão de produção
npm run build

# Rodar testes unitários e lint
npm test
npm run lint
```

O build valida os dados e gera o site estático em `frontend/out/`. Testes e2e,
axe e verificações manuais com NVDA/VoiceOver ainda não estão configurados.

---

## ✦ Como evoluir o protótipo

O frontend já está implementado. Para localizar a lógica antes de alterar o código, comece pelo [Guia do frontend](./GUIA-FRONTEND.md), que explica a estrutura, a busca, os filtros, os dados, os estilos, a acessibilidade e os comandos de validação.

Princípios para novas mudanças:

1. **Mantenha os dados separados da interface.** Novos aplicativos, plataformas, categorias e atalhos devem ser registros JSON validados, não listas duplicadas em componentes.
2. **Não publique atalhos sem fonte.** Confira a documentação, registre a URL e mantenha status e data de verificação consistentes.
3. **Preserve a separação de responsabilidades.** A faixa de ícones é decorativa; o catálogo funcional é que seleciona aplicativos.
4. **Considere teclado, leitores de tela e movimento reduzido** ao alterar componentes.
5. **Rode validação, testes, lint e build** antes de considerar a mudança concluída.

---

## ✦ Roadmap

### Fase 0 — Fundação
- [x] Definição de conceito, posicionamento e escopo
- [x] README e especificação do MVP
- [ ] Escolha do nome do projeto
- [x] Escolha da stack para o protótipo
- [ ] Decisão da licença
- [ ] `CONTRIBUTING.md` e `CODE_OF_CONDUCT.md`

### Fase 1 — MVP *(em andamento)* 🟢
- [x] Modelo de dados e validação
- [ ] Catálogo ampliado (meta de 100–300 itens com fonte; hoje são 33)
- [x] Busca com blocos e sugestões (primeira versão)
- [x] Resultados contextualizados (primeira versão)
- [x] Faixa decorativa contínua de ícones
- [x] Landing page responsiva (primeira versão)
- [ ] Conformidade WCAG 2.2 AA e testes com leitores de tela
- [ ] Publicação da primeira versão

### Fase 2 — Expansão 🟡
- [ ] Android, iOS, TalkBack, Word, Excel e Google Sheets
- [ ] Página por aplicativo
- [ ] Filtros por versão e dispositivo
- [ ] Tema claro
- [ ] PWA
- [ ] Internacionalização

### Fase 3 — Comunidade 🟡
- [ ] Contribuição pela interface
- [ ] Fluxo de revisão e verificação comunitária
- [ ] Backend (API + banco de dados) e busca dedicada
- [ ] Perfis de contribuidores

### Fase 4 — Aprendizado e ecossistema 🔵
- [ ] Favoritos e coleções
- [ ] Trilhas de aprendizado
- [ ] Cheat sheets
- [ ] Extensões para navegador e VS Code
- [ ] API pública
- [ ] Recursos para escolas e empresas

---

## ✦ Contribuição

Contribuições serão muito bem-vindas — especialmente de **pessoas que usam tecnologias assistivas no dia a dia**, cuja experiência é insubstituível para este projeto.

### Formas de contribuir

- **Dados:** adicionar ou corrigir atalhos, sempre com fonte.
- **Verificação:** conferir itens existentes na documentação oficial e atualizar `lastVerified`.
- **Acessibilidade:** testar com leitores de tela, teclado, ampliação e relatar problemas.
- **Código:** componentes, busca, testes, desempenho.
- **Design:** interface, tipografia, identidade visual.
- **Documentação e tradução.**

### Fluxo previsto

1. Abra uma *issue* descrevendo a proposta (ou escolha uma existente).
2. Faça um *fork* e crie uma branch descritiva (`data/add-firefox-tabs`, `fix/focus-ring-carousel`).
3. Para dados: siga o schema, inclua `sourceId`/`sourceUrl` e rode a validação.
4. Para código: inclua testes e verifique a acessibilidade com teclado.
5. Abra um *pull request* explicando o que mudou e como foi verificado.

### Regras para contribuições de dados

- Toda informação precisa de **plataforma** e **fonte**.
- Informações de fontes não oficiais entram como `community` ou `pending`, nunca como `official`.
- Não copiar trechos longos de documentações: descreva com suas palavras e aponte o link.
- Variações por layout de teclado, idioma do sistema ou configuração devem ser registradas em `notes`.

Um `CONTRIBUTING.md` detalhado e um código de conduta serão publicados antes da abertura para contribuições.

---

## ✦ Monetização futura

> 🔵 Futuro. Nada disso faz parte do MVP.

**O acesso básico às informações permanece gratuito.** Esse é um compromisso do projeto: conhecimento sobre acessibilidade e interação digital não deve ficar atrás de um pagamento.

Possíveis recursos premium no futuro:

- coleções avançadas;
- sincronização entre dispositivos;
- exportação;
- cheat sheets personalizados;
- trilhas de aprendizado avançadas;
- recursos para equipes;
- administração de conteúdo para empresas e escolas;
- estatísticas de uso para organizações;
- guias personalizados.

O projeto **não será transformado em um site de anúncios**. Publicidade intrusiva é incompatível com uma experiência limpa, rápida e acessível.

---

## ✦ O futuro do projeto

A visão de longo prazo é que **[NOME DO PROJETO]** se torne o ponto central para descobrir como interagir com tecnologia de diferentes maneiras — por teclado, toque, voz, leitor de tela ou qualquer outra forma.

Imagine:

- uma pessoa que acabou de perder parte da visão descobrindo, em minutos, como continuar usando suas ferramentas de trabalho com um leitor de tela;
- um estudante aprendendo a usar o VS Code sem mouse por meio de uma trilha progressiva;
- uma escola montando uma coleção de atalhos e recursos de acessibilidade para seus laboratórios;
- uma extensão de navegador que mostra, no momento certo, o atalho da ação que você acabou de fazer com o mouse;
- uma API aberta alimentando outras ferramentas de acessibilidade.

Nada disso exige inventar funcionalidades novas nos softwares. **Elas já existem.** O que falta é torná-las encontráveis.

> **Encontre. Aprenda. Interaja.**

---

## ✦ Licença

**A definir.** Sugestão em avaliação:

- **Código:** licença permissiva como **MIT**, para facilitar adoção e contribuições.
- **Catálogo de dados:** licença aberta de conteúdo como **CC BY-SA 4.0**, garantindo que melhorias no catálogo permaneçam abertas.

Marcas, nomes e logotipos de aplicativos e sistemas pertencem aos seus respectivos proprietários e são citados apenas para fins de identificação. Este projeto não é afiliado a nenhuma das empresas mencionadas.

---

<div align="center">

Feito para tornar o conhecimento sobre interação digital mais acessível.

</div>