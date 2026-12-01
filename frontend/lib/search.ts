import MiniSearch, { type Options } from 'minisearch'
import type { Category, Shortcut } from './schema'

export type SearchableShortcut = Shortcut & {
  searchableText: string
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
