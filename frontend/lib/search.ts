import MiniSearch, { type Options } from 'minisearch'
import type {
  Action,
  Category,
  Interaction,
  Shortcut,
} from './schema'
import { interactionKeyChords } from './interaction-method'

export type SearchableShortcut = Shortcut & {
  searchableText: string
}

type SearchableInteraction = {
  id: string
  title: string
  description: string
  searchableText: string
}

export type InteractionSearchResult = {
  interaction: Interaction
  action: Action
}

function searchableShortcuts(
  shortcuts: Shortcut[],
  categories: Category[],
): SearchableShortcut[] {
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      `${category.name} ${category.aliases.join(' ')}`,
    ]),
  )
  const documents: SearchableShortcut[] = shortcuts.map((shortcut) => ({
    ...shortcut,
    searchableText: [
      shortcut.title,
      shortcut.description,
      shortcut.notes,
      shortcut.keys?.flat().join(' '),
      ...shortcut.categoryIds.map((id) => categoryNames.get(id)),
    ]
      .filter(Boolean)
      .join(' '),
  }))
  return documents
}

const searchOptions: Options<SearchableShortcut> = {
  fields: ['title', 'description', 'searchableText'],
  storeFields: ['id'],
  searchOptions: { prefix: true, fuzzy: 0.2 },
  processTerm: (term) =>
    term
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('pt-BR'),
}

const interactionSearchOptions: Options<SearchableInteraction> = {
  fields: ['title', 'description', 'searchableText'],
  storeFields: ['id'],
  searchOptions: { prefix: true, fuzzy: 0.2 },
  processTerm: searchOptions.processTerm,
}

function localizedValue(
  values: Record<string, string>,
  locale: string,
): string {
  return values[locale] ?? values[Object.keys(values)[0]] ?? ''
}

function searchableInteractions(
  interactions: Interaction[],
  actions: Action[],
  categories: Category[],
  locale: string,
): SearchableInteraction[] {
  const actionById = new Map(actions.map((action) => [action.id, action]))
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      `${category.name} ${category.aliases.join(' ')}`,
    ]),
  )

  return interactions.map((interaction) => {
    const action = actionById.get(interaction.actionId)
    if (!action) {
      throw new Error(
        `Interação ${interaction.id} referencia Action inexistente: ${interaction.actionId}.`,
      )
    }

    const instructions = interaction.instructions
      ? localizedValue(interaction.instructions, locale)
      : ''
    const shortcutText = interactionKeyChords(interaction)
      .map((chord) => chord.join(' '))
      .join(' ')
    const searchableValues = [
      ...(action.aliases[locale] ??
        action.aliases[Object.keys(action.aliases)[0]] ??
        []),
      instructions,
      shortcutText,
      interaction.command,
      interaction.gesture,
      interaction.notes,
      ...action.categoryIds.map((id) => categoryNames.get(id)),
    ].filter((value): value is string => Boolean(value))

    return {
      id: interaction.id,
      title: localizedValue(action.titles, locale),
      description: localizedValue(action.descriptions, locale),
      searchableText: [...new Set(searchableValues)].join(' '),
    }
  })
}

export function createInteractionMiniSearchIndex(
  interactions: Interaction[],
  actions: Action[],
  categories: Category[],
  locale = 'pt-BR',
): MiniSearch<SearchableInteraction> {
  const index = new MiniSearch<SearchableInteraction>(
    interactionSearchOptions,
  )
  index.addAll(
    searchableInteractions(interactions, actions, categories, locale),
  )
  return index
}

export function createInteractionSearchFromIndex(
  interactions: Interaction[],
  actions: Action[],
  serializedIndex: string,
): (query: string) => InteractionSearchResult[] {
  const index = MiniSearch.loadJSON<SearchableInteraction>(
    serializedIndex,
    interactionSearchOptions,
  )
  const actionById = new Map(actions.map((action) => [action.id, action]))
  const interactionById = new Map(
    interactions.map((interaction) => [interaction.id, interaction]),
  )
  const results = (interaction: Interaction): InteractionSearchResult => {
    const action = actionById.get(interaction.actionId)
    if (!action) {
      throw new Error(
        `Interação ${interaction.id} referencia Action inexistente: ${interaction.actionId}.`,
      )
    }
    return { interaction, action }
  }

  return (query) => {
    if (!query.trim()) return interactions.map(results)
    return index.search(query).flatMap((result) => {
      const interaction = interactionById.get(String(result.id))
      return interaction ? [results(interaction)] : []
    })
  }
}

export function createMiniSearchIndex(
  shortcuts: Shortcut[],
  categories: Category[],
): MiniSearch<SearchableShortcut> {
  const index = new MiniSearch<SearchableShortcut>(searchOptions)
  index.addAll(searchableShortcuts(shortcuts, categories))
  return index
}

function searchUsingIndex(
  shortcuts: Shortcut[],
  index: MiniSearch<SearchableShortcut>,
): (query: string) => Shortcut[] {
  const shortcutsById = new Map(shortcuts.map((shortcut) => [shortcut.id, shortcut]))

  return (query: string) => {
    if (!query.trim()) return shortcuts
    return index.search(query).flatMap((result) => {
      const shortcut = shortcutsById.get(String(result.id))
      return shortcut ? [shortcut] : []
    })
  }
}

export function createShortcutSearch(
  shortcuts: Shortcut[],
  categories: Category[],
): (query: string) => Shortcut[] {
  return searchUsingIndex(
    shortcuts,
    createMiniSearchIndex(shortcuts, categories),
  )
}

export function createShortcutSearchFromIndex(
  shortcuts: Shortcut[],
  serializedIndex: string,
): (query: string) => Shortcut[] {
  const index = MiniSearch.loadJSON<SearchableShortcut>(
    serializedIndex,
    searchOptions,
  )
  return searchUsingIndex(shortcuts, index)
}

export function searchShortcuts(
  shortcuts: Shortcut[],
  categories: Category[],
  query: string,
): Shortcut[] {
  return createShortcutSearch(shortcuts, categories)(query)
}

export function matchesQuery(value: string, query: string): boolean {
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('pt-BR')
  const normalizedQuery = normalize(query.trim())
  return !normalizedQuery || normalize(value).includes(normalizedQuery)
}
