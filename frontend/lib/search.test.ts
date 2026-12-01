import { describe, expect, it } from 'vitest'
import type { Category, Shortcut } from './schema'
import {
  createMiniSearchIndex,
  createShortcutSearchFromIndex,
  searchShortcuts,
} from './search'

const categories: Category[] = [
  { id: 'navigation', name: 'Navegação', aliases: ['navegar', 'linha'] },
]

const shortcuts: Shortcut[] = [
  {
    id: 'line-start',
    applicationId: 'vscode',
    platformId: 'windows',
    categoryIds: ['navigation'],
    interactionModeId: 'keyboard',
    kind: 'keys',
    title: 'Ir ao início da linha',
    keys: [['Home']],
    description: 'Move o cursor para o início da linha atual.',
    accessibility: true,
    sourceId: 'docs',
    verification: { status: 'official', lastVerified: '2026-12-01' },
  },
  {
    id: 'undo',
    applicationId: 'vscode',
    platformId: 'windows',
    categoryIds: ['navigation'],
    interactionModeId: 'keyboard',
    kind: 'keys',
    title: 'Desfazer',
    keys: [['Ctrl', 'Z']],
    description: 'Desfaz a última alteração.',
    accessibility: false,
    sourceId: 'docs',
    verification: { status: 'official', lastVerified: '2026-12-01' },
  },
]

describe('searchShortcuts', () => {
  it('finds a result by a word in its description', () => {
    expect(searchShortcuts(shortcuts, categories, 'cursor')).toEqual([
      shortcuts[0],
    ])
  })

  it('returns all records for an empty query and tolerates accents', () => {
    expect(searchShortcuts(shortcuts, categories, '')).toHaveLength(2)
    expect(searchShortcuts(shortcuts, categories, 'navegacao')).toHaveLength(2)
  })

  it('loads the build-time index and returns the best match first', () => {
    const serializedIndex = JSON.stringify(
      createMiniSearchIndex(shortcuts, categories),
    )
    const search = createShortcutSearchFromIndex(shortcuts, serializedIndex)

    expect(search('início da linha')[0]?.id).toBe('line-start')
  })
})
