import { describe, expect, it } from 'vitest'
import {
  interactionSchema,
  type Action,
  type Category,
  type Interaction,
  type Shortcut,
  verificationRecordSchema,
} from './schema'
import { migrateLegacyShortcuts } from './migrate-legacy-shortcuts'
import {
  interactionClipboardText,
  interactionKeyChords,
} from './interaction-method'
import {
  createMiniSearchIndex,
  createInteractionMiniSearchIndex,
  createInteractionSearchFromIndex,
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

const actions: Action[] = [
  {
    id: 'open-settings',
    titles: { 'pt-BR': 'Abrir configurações', en: 'Open settings' },
    descriptions: {
      'pt-BR': 'Abre as configurações do aplicativo.',
      en: 'Opens application settings.',
    },
    aliases: {
      'pt-BR': ['preferências', 'configurar aplicativo'],
      en: ['preferences'],
    },
    categoryIds: ['navigation'],
  },
]

const interactions: Interaction[] = [
  {
    id: 'open-settings-by-command',
    actionId: 'open-settings',
    applicationId: 'vscode',
    platformId: 'windows',
    interactionModeId: 'keyboard',
    kind: 'command',
    command: 'Preferences: Open Settings',
    accessibility: false,
    sources: [
      { sourceId: 'docs' },
      { sourceId: 'community', url: 'https://example.com/settings' },
    ],
    verification: { status: 'community', lastVerified: null },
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

describe('interaction search', () => {
  it('keeps the legacy record ID when its Action association changes', () => {
    const firstMigration = migrateLegacyShortcuts([shortcuts[0]], [
      { shortcutId: shortcuts[0].id, actionId: 'go-to-line-start' },
    ])
    const updatedMigration = migrateLegacyShortcuts([shortcuts[0]], [
      { shortcutId: shortcuts[0].id, actionId: 'move-cursor-to-line-start' },
    ])

    expect(firstMigration[0].id).toBe(shortcuts[0].id)
    expect(updatedMigration[0].id).toBe(firstMigration[0].id)
  })

  it('searches localized actions and returns interactions without keys', () => {
    const serializedIndex = JSON.stringify(
      createInteractionMiniSearchIndex(
        interactions,
        actions,
        categories,
      ),
    )
    const search = createInteractionSearchFromIndex(
      interactions,
      actions,
      serializedIndex,
    )

    expect(search('preferencias')).toEqual([
      { interaction: interactions[0], action: actions[0] },
    ])
    expect(search('')).toHaveLength(1)
    expect(interactions[0].keys).toBeUndefined()
    expect(interactions[0].sources).toHaveLength(2)
    expect(interactionSchema.parse(interactions[0])).toEqual(interactions[0])
  })

  it('searches localized instructions and structured shortcut chords', () => {
    const structuredInteraction: Interaction = {
      ...interactions[0],
      id: 'open-settings-by-shortcut',
      kind: 'keys',
      command: undefined,
      shortcut: { chords: [['Ctrl', 'F12']] },
      instructions: {
        'pt-BR': 'Abra as configurações avançadas do aplicativo.',
      },
    }
    const serializedIndex = JSON.stringify(
      createInteractionMiniSearchIndex(
        [structuredInteraction],
        actions,
        categories,
      ),
    )
    const search = createInteractionSearchFromIndex(
      [structuredInteraction],
      actions,
      serializedIndex,
    )

    expect(search('avançadas')).toEqual([
      { interaction: structuredInteraction, action: actions[0] },
    ])
    expect(search('F12')).toEqual([
      { interaction: structuredInteraction, action: actions[0] },
    ])
  })

  it('continues indexing chords from migrated legacy shortcuts', () => {
    const migratedInteraction = migrateLegacyShortcuts([shortcuts[0]], [
      { shortcutId: shortcuts[0].id, actionId: actions[0].id },
    ])
    const serializedIndex = JSON.stringify(
      createInteractionMiniSearchIndex(
        migratedInteraction,
        actions,
        categories,
      ),
    )
    const search = createInteractionSearchFromIndex(
      migratedInteraction,
      actions,
      serializedIndex,
    )

    expect(search('Home')).toEqual([
      { interaction: migratedInteraction[0], action: actions[0] },
    ])
  })

  it('uses identical structured and legacy chords once and reports conflicts', () => {
    const matchingRepresentations: Interaction = {
      ...interactions[0],
      kind: 'keys',
      command: undefined,
      keys: [['Ctrl', 'K']],
      shortcut: { chords: [['Ctrl', 'K']] },
    }
    const conflictingRepresentations: Interaction = {
      ...matchingRepresentations,
      keys: [['Ctrl', 'J']],
    }

    expect(interactionKeyChords(matchingRepresentations)).toEqual([
      ['Ctrl', 'K'],
    ])
    expect(
      interactionClipboardText(
        matchingRepresentations,
        (key) => key,
      ),
    ).toBe('Ctrl+K')
    expect(() => interactionKeyChords(conflictingRepresentations)).toThrow(
      'conflicting keys and shortcut.chords',
    )
  })

  it('copies structured and legacy keyboard interactions with platform formatting', () => {
    const structuredInteraction: Interaction = {
      ...interactions[0],
      kind: 'keys',
      command: undefined,
      shortcut: { chords: [['Cmd', 'K'], ['Cmd', 'S']] },
      platformId: 'macos',
    }
    const legacyInteraction = migrateLegacyShortcuts([shortcuts[0]], [
      { shortcutId: shortcuts[0].id, actionId: actions[0].id },
    ])[0]
    const formatKey = (key: string, platformId: string) =>
      platformId === 'macos' && key === 'Cmd' ? '⌘' : key

    expect(interactionClipboardText(structuredInteraction, formatKey)).toBe(
      '⌘+K ⌘+S',
    )
    expect(interactionClipboardText(legacyInteraction, formatKey)).toBe('Home')
  })

  it('accepts localized instructions, a structured shortcut, and verification metadata', () => {
    const newInteraction = interactionSchema.parse({
      ...interactions[0],
      id: 'open-settings-by-shortcut',
      kind: 'keys',
      keys: undefined,
      shortcut: { chords: [['Ctrl', 'K']] },
      instructions: { 'pt-BR': 'Abra as preferências do aplicativo.' },
      verificationId: 'vscode-settings-check',
      verification: undefined,
    })
    const verification = verificationRecordSchema.parse({
      id: 'vscode-settings-check',
      status: 'official',
      lastVerified: '2026-12-01',
      version: '1.108',
      verifiedBy: 'editorial',
      notes: 'Confirmado na documentação oficial.',
    })

    expect(newInteraction.keys).toBeUndefined()
    expect(newInteraction.shortcut?.chords).toEqual([['Ctrl', 'K']])
    expect(newInteraction.instructions?.['pt-BR']).toContain('preferências')
    expect(newInteraction.verificationId).toBe(verification.id)
    expect(newInteraction.verification).toBeUndefined()
  })
})
