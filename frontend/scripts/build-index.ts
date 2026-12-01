import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createMiniSearchIndex } from '../lib/search'
import {
  categorySchema,
  shortcutSchema,
} from '../lib/schema'

function readData(name: string): unknown {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), 'data', `${name}.json`), 'utf8'),
  )
}

const shortcuts = shortcutSchema.array().parse(readData('shortcuts'))
const categories = categorySchema.array().parse(readData('categories'))
const index = createMiniSearchIndex(shortcuts, categories)

writeFileSync(
  resolve(process.cwd(), 'data', 'search-index.json'),
  `${JSON.stringify(index)}\n`,
)
console.info(`Índice de busca gerado para ${shortcuts.length} atalhos.`)
