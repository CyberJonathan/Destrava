import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { migrateLegacyShortcuts } from '../lib/migrate-legacy-shortcuts'
import { createInteractionMiniSearchIndex } from '../lib/search'
import {
  actionSchema,
  categorySchema,
  interactionSchema,
  legacyShortcutActionMapSchema,
  shortcutSchema,
} from '../lib/schema'

function readData(name: string): unknown {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), 'data', `${name}.json`), 'utf8'),
  )
}

const shortcuts = shortcutSchema.array().parse(readData('shortcuts'))
const actions = actionSchema.array().parse(readData('actions'))
const actionMap = legacyShortcutActionMapSchema
  .array()
  .parse(readData('legacy-shortcut-action-map'))
const interactions = interactionSchema
  .array()
  .parse([
    ...migrateLegacyShortcuts(shortcuts, actionMap),
    ...interactionSchema.array().parse(readData('interactions')),
  ])
const categories = categorySchema.array().parse(readData('categories'))
const index = createInteractionMiniSearchIndex(
  interactions,
  actions,
  categories,
)

writeFileSync(
  resolve(process.cwd(), 'data', 'search-index.json'),
  `${JSON.stringify(index)}\n`,
)
console.info(`Índice de busca gerado para ${interactions.length} interações.`)
