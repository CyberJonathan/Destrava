'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import Image from 'next/image'
import AppIconMarquee from './app-icon-marquee'
import LighthouseMark from './lighthouse-mark'
import {
  accessibilityFeatures,
  applications,
  categories,
  actions,
  interactions,
  interactionModes,
  platforms,
  sources,
} from '@/lib/catalog'
import searchIndexData from '@/data/search-index.json'
import {
  createInteractionSearchFromIndex,
  matchesQuery,
} from '@/lib/search'
import type { Action, Interaction } from '@/lib/schema'

type BlockType =
  | 'application'
  | 'platform'
  | 'interaction'
  | 'category'
  | 'accessibility'

type SearchBlock = {
  type: BlockType
  id: string
  label: string
}

type Suggestion = SearchBlock & {
  aliases: string[]
}

const typeLabels: Record<BlockType, string> = {
  application: 'Aplicativo',
  platform: 'Sistema',
  interaction: 'Interação',
  category: 'Categoria',
  accessibility: 'Acessibilidade',
}

const selectableApplications = applications.filter((application) =>
  interactions.some(
    (interaction) => interaction.applicationId === application.id,
  ),
)

const suggestions: Suggestion[] = [
  ...selectableApplications.map((item) => ({
    type: 'application' as const,
    id: item.id,
    label: item.shortName,
    aliases: item.aliases,
  })),
  ...platforms.map((item) => ({
    type: 'platform' as const,
    id: item.id,
    label: item.name,
    aliases: item.aliases,
  })),
  ...interactionModes.map((item) => ({
    type: 'interaction' as const,
    id: item.id,
    label: item.name,
    aliases: item.aliases,
  })),
  ...categories.map((item) => ({
    type: 'category' as const,
    id: item.id,
    label: item.name,
    aliases: item.aliases,
  })),
  ...accessibilityFeatures.map((item) => ({
    type: 'accessibility' as const,
    id: item.id,
    label: item.name,
    aliases: item.aliases,
  })),
]

const searchCatalog = createInteractionSearchFromIndex(
  interactions,
  actions,
  JSON.stringify(searchIndexData),
)

function detectPlatform(): string | undefined {
  const agent = navigator.userAgent.toLowerCase()
  if (agent.includes('mac')) return 'macos'
  if (agent.includes('win')) return 'windows'
  if (agent.includes('android') || agent.includes('iphone')) return undefined
  if (agent.includes('linux')) return 'linux'
  return undefined
}

function subscribeToPlatformChanges() {
  return () => {}
}

function getServerPlatform(): undefined {
  return undefined
}

function formatKey(key: string, platformId: string): string {
  const macSymbols: Record<string, string> = {
    Cmd: '⌘',
    Option: '⌥',
    Ctrl: '⌃',
    Shift: '⇧',
    Enter: '↵',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Escape: 'Esc',
    Space: 'Espaço',
  }
  const keyNames: Record<string, string> = {
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Escape: 'Esc',
    Space: 'Espaço',
  }
  if (platformId === 'macos') return macSymbols[key] ?? key
  return keyNames[key] ?? key
}

function actionText(
  action: Action,
  field: 'titles' | 'descriptions',
  locale = 'pt-BR',
): string {
  const translations = action[field]
  return translations[locale] ?? Object.values(translations)[0] ?? ''
}

function interactionForClipboard(interaction: Interaction): string {
  return (
    interaction.keys
      ?.map((chord) =>
        chord
          .map((key) => formatKey(key, interaction.platformId))
          .join('+'),
      )
      .join(' ') ??
    interaction.command ??
    interaction.gesture ??
    ''
  )
}

function matchesBlock(
  interaction: Interaction,
  action: Action,
  block: SearchBlock,
): boolean {
  switch (block.type) {
    case 'application':
      return interaction.applicationId === block.id
    case 'platform':
      return interaction.platformId === block.id
    case 'interaction':
      return interaction.interactionModeId === block.id
    case 'category':
      return action.categoryIds.includes(block.id)
    case 'accessibility':
      return interaction.accessibilityFeatureIds?.includes(block.id) ?? false
  }
}

export default function DiscoveryApp() {
  const [query, setQuery] = useState('')
  const [blocks, setBlocks] = useState<SearchBlock[]>([])
  const [platformOverride, setPlatformOverride] = useState<
    SearchBlock | null | undefined
  >(undefined)
  const [activeSuggestion, setActiveSuggestion] = useState(0)
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [copyMessage, setCopyMessage] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const filterListRef = useRef<HTMLUListElement>(null)
  const focusAfterFilterChangeRef = useRef<string | null>(null)
  const detectedPlatformId = useSyncExternalStore(
    subscribeToPlatformChanges,
    detectPlatform,
    getServerPlatform,
  )

  useEffect(() => {
    const focusSearch = (event: globalThis.KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  const detectedPlatform = platforms.find(
    (platform) => platform.id === detectedPlatformId,
  )
  const currentPlatform = useMemo(
    () =>
      platformOverride === undefined
        ? detectedPlatform
          ? {
              type: 'platform' as const,
              id: detectedPlatform.id,
              label: detectedPlatform.name,
            }
          : undefined
        : platformOverride,
    [detectedPlatform, platformOverride],
  )
  const activeBlocks = useMemo(
    () => [...(currentPlatform ? [currentPlatform] : []), ...blocks],
    [blocks, currentPlatform],
  )

  useEffect(() => {
    const focusTarget = focusAfterFilterChangeRef.current
    if (!focusTarget) return

    focusAfterFilterChangeRef.current = null
    if (focusTarget === 'search') {
      searchRef.current?.focus()
      return
    }

    const targetButton = Array.from(
      filterListRef.current?.querySelectorAll<HTMLButtonElement>(
        '[data-filter-key]',
      ) ?? [],
    ).find((button) => button.dataset.filterKey === focusTarget)
    ;(targetButton ?? searchRef.current)?.focus()
  }, [activeBlocks])

  const availableSuggestions = useMemo(() => {
    const text = query.trim()
    if (!text) return []
    return suggestions
      .filter(
        (suggestion) =>
          !activeBlocks.some(
            (block) =>
              block.type === suggestion.type && block.id === suggestion.id,
          ) &&
          [suggestion.label, ...suggestion.aliases].some((value) =>
            matchesQuery(value, text),
          ),
      )
      .slice(0, 6)
  }, [activeBlocks, query])

  const results = useMemo(() => {
    return searchCatalog(query).filter(({ interaction, action }) =>
      activeBlocks.every((block) =>
        matchesBlock(interaction, action, block),
      ),
    )
  }, [activeBlocks, query])

  const addBlock = (suggestion: Suggestion) => {
    const newBlock: SearchBlock = {
      type: suggestion.type,
      id: suggestion.id,
      label: suggestion.label,
    }
    if (newBlock.type === 'platform') {
      setPlatformOverride(newBlock)
    } else {
      setBlocks((current) =>
        current.some(
          (block) =>
            block.type === newBlock.type && block.id === newBlock.id,
        )
          ? current
          : [...current, newBlock],
      )
    }
    setQuery('')
    setActiveSuggestion(0)
    searchRef.current?.focus()
  }

  const removeBlock = (
    id: string,
    type: BlockType,
    restoreFilterFocus = false,
  ) => {
    if (restoreFilterFocus) {
      const removedIndex = activeBlocks.findIndex(
        (block) => block.id === id && block.type === type,
      )
      const remainingBlocks = activeBlocks.filter(
        (block) => block.id !== id || block.type !== type,
      )
      const nextBlock =
        remainingBlocks.length > 0
          ? remainingBlocks[
              Math.min(
                Math.max(removedIndex, 0),
                remainingBlocks.length - 1,
              )
            ]
          : undefined
      focusAfterFilterChangeRef.current = nextBlock
        ? `filter:${nextBlock.type}:${nextBlock.id}`
        : 'search'
    }

    if (type === 'platform') {
      setPlatformOverride(null)
    } else {
      setBlocks((current) =>
        current.filter((block) => block.id !== id || block.type !== type),
      )
    }
  }

  const clearAllBlocks = () => {
    focusAfterFilterChangeRef.current = 'search'
    setPlatformOverride(null)
    setBlocks([])
  }

  const handleSearchKeyDown = (
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'ArrowDown' && availableSuggestions.length > 0) {
      event.preventDefault()
      setActiveSuggestion((current) =>
        Math.min(current + 1, availableSuggestions.length - 1),
      )
    } else if (event.key === 'ArrowUp' && availableSuggestions.length > 0) {
      event.preventDefault()
      setActiveSuggestion((current) => Math.max(current - 1, 0))
    } else if (
      event.key === 'Enter' &&
      availableSuggestions[activeSuggestion]
    ) {
      event.preventDefault()
      addBlock(availableSuggestions[activeSuggestion])
    } else if (event.key === 'Escape') {
      setQuery('')
      setActiveSuggestion(0)
    } else if (event.key === 'Backspace' && !query && activeBlocks.length > 0) {
      const lastBlock = activeBlocks[activeBlocks.length - 1]
      removeBlock(lastBlock.id, lastBlock.type)
    }
  }

  const copyInteraction = async (interaction: Interaction) => {
    try {
      await navigator.clipboard.writeText(
        interactionForClipboard(interaction),
      )
      setCopyMessage(
        interaction.keys?.length ? 'Atalho copiado.' : 'Interação copiada.',
      )
    } catch (error) {
      console.error('Não foi possível copiar a interação.', error)
      setCopyMessage(
        'Não foi possível copiar. Selecione o conteúdo e copie manualmente.',
      )
    }
  }

  const selectedPlatform = activeBlocks.find(
    (block) => block.type === 'platform',
  )?.id
  const visibleApplications = selectableApplications
  const currentApplication = visibleApplications[carouselIndex]

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Início">
          <span className="wordmark-icon" aria-hidden="true">
            <LighthouseMark />
          </span>
          <span className="wordmark-text">Farol</span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#explorar">Explorar</a>
          <a href="#sobre">Sobre</a>
          <a href="#contribuir">Contribuir</a>
        </nav>
      </header>

      <main id="conteudo">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">
            <span className="status-binoculos" aria-hidden="true" />
            Descoberta digital, com contexto
          </p>
          <AppIconMarquee applications={applications} />
          <h1 id="hero-title">
            Encontre a forma mais rápida de <span>interagir.</span>
          </h1>
          <p className="hero-description">
            Atalhos e recursos de acessibilidade para os aplicativos que você
            usa todos os dias.
          </p>

          <div
            className="search-area"
            id="explorar"
            role="search"
            aria-label="Pesquisa de atalhos e filtros aplicados"
          >
            <div className="search-stack">
              <div className="search-box">
                <span className="search-icon" aria-hidden="true" />
                <input
                  ref={searchRef}
                  id="shortcut-search"
                  type="text"
                  role="combobox"
                  aria-label="Buscar atalhos ou filtros"
                  aria-autocomplete="list"
                  aria-haspopup="listbox"
                  aria-expanded={availableSuggestions.length > 0}
                  aria-describedby="search-help"
                  aria-controls="search-suggestions"
                  aria-activedescendant={
                    availableSuggestions[activeSuggestion]
                      ? `suggestion-${availableSuggestions[activeSuggestion].type}-${availableSuggestions[activeSuggestion].id}`
                      : undefined
                  }
                  autoComplete="off"
                  placeholder="Busque atalhos..."
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setActiveSuggestion(0)
                  }}
                  onKeyDown={handleSearchKeyDown}
                />
                <kbd className="shortcut-hint">
                  {selectedPlatform === 'macos' ? '⌘' : 'Ctrl'} K
                </kbd>
                {query && (
                  <button
                    type="button"
                    className="clear-search"
                    aria-label="Limpar busca"
                    onClick={() => setQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>
              {activeBlocks.length > 0 && (
                <section
                  className="selected-filters"
                  aria-labelledby="selected-filters-title"
                >
                  <div className="selected-filters-heading">
                    <h2 id="selected-filters-title">Filtros aplicados</h2>
                    <button
                      type="button"
                      className="clear-all-filters"
                      aria-controls="selected-filters-list"
                      onClick={clearAllBlocks}
                    >
                      Limpar todos os filtros
                    </button>
                  </div>
                  <ul
                    id="selected-filters-list"
                    ref={filterListRef}
                    className="selected-blocks"
                  >
                    {activeBlocks.map((block) => (
                      <li key={`${block.type}-${block.id}`}>
                        <span className="filter-chip">
                          <span className="filter-type">
                            {typeLabels[block.type]}
                          </span>
                          {block.label}
                          <button
                            type="button"
                            aria-label={`Remover filtro ${typeLabels[block.type]}: ${block.label}`}
                            data-filter-key={`filter:${block.type}:${block.id}`}
                            onClick={() =>
                              removeBlock(block.id, block.type, true)
                            }
                          >
                            <span aria-hidden="true">×</span>
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {availableSuggestions.length > 0 && (
                <ul
                  id="search-suggestions"
                  className="suggestion-list"
                  role="listbox"
                  aria-label="Sugestões de filtro"
                >
                  {availableSuggestions.map((suggestion, index) => (
                    <li
                      key={`${suggestion.type}-${suggestion.id}`}
                      role="presentation"
                    >
                      <button
                        id={`suggestion-${suggestion.type}-${suggestion.id}`}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={index === activeSuggestion}
                        className={
                          index === activeSuggestion ? 'is-active' : undefined
                        }
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => addBlock(suggestion)}
                      >
                        <span>{suggestion.label}</span>
                        <span className="suggestion-type">
                          {typeLabels[suggestion.type]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="search-help" id="search-help">
              <span className="search-help-hint">
                Adicione filtros com <kbd>Enter</kbd>
              </span>
              <span aria-hidden="true"> · </span>
              <span className="desktop-help">
                A busca está sempre a um atalho de distância
              </span>
            </p>
          </div>
        </section>

        <section className="catalog-section" aria-labelledby="catalog-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Comece por aqui</p>
              <h2 id="catalog-title">Explore aplicativos</h2>
            </div>
            <div className="carousel-controls">
              <button
                type="button"
                aria-label="Aplicativo anterior"
                onClick={() =>
                  setCarouselIndex(
                    (carouselIndex - 1 + visibleApplications.length) %
                      visibleApplications.length,
                  )
                }
                disabled={visibleApplications.length < 2}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Próximo aplicativo"
                onClick={() =>
                  setCarouselIndex(
                    (carouselIndex + 1) % visibleApplications.length,
                  )
                }
                disabled={visibleApplications.length < 2}
              >
                →
              </button>
            </div>
          </div>
          <div
            className="app-carousel"
            role="region"
            aria-label="Catálogo selecionável de aplicativos"
          >
            {currentApplication && (
              <button
                type="button"
                className="app-card is-current"
                aria-pressed={blocks.some(
                  (block) =>
                    block.type === 'application' &&
                    block.id === currentApplication.id,
                )}
                onClick={() =>
                  addBlock({
                    type: 'application',
                    id: currentApplication.id,
                    label: currentApplication.shortName,
                    aliases: currentApplication.aliases,
                  })
                }
              >
                <Image
                  className="app-card-icon"
                  src={currentApplication.icon}
                  alt=""
                  width={64}
                  height={64}
                  unoptimized
                />
                <span className="app-card-copy">
                  <span className="app-card-name">
                    {currentApplication.shortName}
                  </span>
                  <span className="app-card-description">
                    {currentApplication.description}
                  </span>
                </span>
                <span className="app-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            )}
          </div>
          <p className="catalog-note">
            Catálogo inicial · novos aplicativos entram com dados e fontes
            revisados.
          </p>
        </section>

        <section className="results-section" aria-labelledby="results-title">
          <div className="section-heading results-heading">
            <div>
              <p className="eyebrow">
                {selectedPlatform
                  ? `Atalhos para ${platforms.find((platform) => platform.id === selectedPlatform)?.name}`
                  : 'Informação contextualizada'}
              </p>
              <h2 id="results-title">Encontre como fazer</h2>
            </div>
            <span className="result-count">
              {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
            </span>
          </div>
          <p className="sr-only" role="status" aria-atomic="true">
            {`${results.length} ${results.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}.`}
          </p>
          {results.length > 0 ? (
            <ul className="result-list">
              {results.map(({ interaction, action }) => {
                const application = applications.find(
                  (item) => item.id === interaction.applicationId,
                )
                const platform = platforms.find(
                  (item) => item.id === interaction.platformId,
                )
                const interactionMode = interactionModes.find(
                  (item) => item.id === interaction.interactionModeId,
                )
                const shortcutCategories = categories.filter((category) =>
                  action.categoryIds.includes(category.id),
                )
                const interactionSources = interaction.sources.flatMap(
                  (reference) => {
                    const source = sources.find(
                      (item) => item.id === reference.sourceId,
                    )
                    return source ? [{ reference, source }] : []
                  },
                )

                return (
                  <li key={interaction.id}>
                    <article className="result-card">
                      <p className="result-context">
                        {application?.shortName}
                        <span aria-hidden="true"> · </span>
                        {platform?.name}
                        <span aria-hidden="true"> · </span>
                        {interactionMode?.name}
                      </p>
                      <div className="result-main">
                        <div>
                          <h3>{actionText(action, 'titles')}</h3>
                          <p className="result-description">
                            {actionText(action, 'descriptions')}
                          </p>
                          {interaction.notes && (
                            <p className="result-note">{interaction.notes}</p>
                          )}
                        </div>
                        {(interaction.keys?.length ||
                          interaction.command ||
                          interaction.gesture) && (
                          <div className="key-sequence" aria-label="Interação">
                            {interaction.keys?.map((chord, chordIndex) => (
                              <span
                                className="key-chord"
                                key={`${interaction.id}-chord-${chordIndex}`}
                              >
                                {chord.map((key) => (
                                  <kbd key={`${interaction.id}-${chordIndex}-${key}`}>{formatKey(key, interaction.platformId)}</kbd>
                                ))}
                                {chordIndex < (interaction.keys?.length ?? 0) - 1 && (
                                  <span className="chord-separator">
                                    <span aria-hidden="true">→</span>
                                    <span className="sr-only">depois</span>
                                  </span>
                                )}
                              </span>
                            ))}
                            {!interaction.keys?.length && (
                              <span className="key-chord">
                                {interaction.command ?? interaction.gesture}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="result-meta">
                        <div className="result-tags">
                          {shortcutCategories.map((category) => (
                            <span className="meta-tag" key={category.id}>
                              {category.name}
                            </span>
                          ))}
                          {interaction.accessibility && (
                            <span className="meta-tag accessibility-tag">
                              Relevante para acessibilidade
                            </span>
                          )}
                        </div>
                        <div className="result-actions">
                          {interactionSources.map(({ reference, source }) => (
                            <a
                              key={`${interaction.id}-${source.id}`}
                              className="source-link"
                              href={reference.url ?? source.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span className="status-binoculos" aria-hidden="true" />
                              {interaction.verification.status === 'official'
                                ? 'Fonte oficial'
                                : interaction.verification.status === 'community'
                                  ? 'Verificado pela comunidade'
                                  : 'Contribuição pendente'}
                              <span className="sr-only">
                                {' '}
                                (abre em nova aba)
                              </span>
                            </a>
                          ))}
                          {(interaction.keys?.length ||
                            interaction.command ||
                            interaction.gesture) && (
                            <button
                              type="button"
                              className="copy-button"
                              onClick={() => void copyInteraction(interaction)}
                            >
                              {interaction.keys?.length
                                ? 'Copiar atalho'
                                : 'Copiar interação'}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="empty-symbol" aria-hidden="true">
                ⌕
              </span>
              <h3>Nenhum resultado por aqui.</h3>
              <p>
                Tente outro termo ou remova um filtro para ampliar sua busca.
              </p>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setBlocks([])
                  setPlatformOverride(null)
                  setQuery('')
                }}
              >
                Limpar busca e filtros
              </button>
            </div>
          )}
          <p className="copy-status" aria-live="polite" aria-atomic="true">
            {copyMessage}
          </p>
        </section>

        <section className="about-section" id="sobre">
          <p className="eyebrow">Conhecimento aberto, com contexto</p>
          <h2>Descubra o que a tecnologia já permite.</h2>
          <p>
            Atalhos variam conforme o aplicativo e o sistema. Cada resultado
            mostra a plataforma, a forma de interação e a fonte para você
            conferir.
          </p>
          <a href="#explorar" className="about-link">
            Explore os atalhos <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>

      <footer className="site-footer" id="contribuir">
        <a className="wordmark footer-wordmark" href="#">
          <span className="wordmark-icon" aria-hidden="true">
            ↗
          </span>
          <span>interação digital</span>
        </a>
        <p>Feito para tornar o conhecimento sobre interação mais acessível.</p>
        <a
          href="https://github.com/CyberJonathan/IndexSemOlho"
          target="_blank"
          rel="noreferrer"
        >
          Contribua pelo GitHub <span className="sr-only">(abre em nova aba)</span>
        </a>
      </footer>
    </>
  )
}
