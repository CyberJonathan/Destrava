import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { dataSchemas } from '../lib/schema'

function readData(name: string): unknown {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), 'data', `${name}.json`), 'utf8'),
  )
}

const records = {
  applications: dataSchemas.applications.array().parse(readData('applications')),
  platforms: dataSchemas.platforms.array().parse(readData('platforms')),
  categories: dataSchemas.categories.array().parse(readData('categories')),
  interactionModes: dataSchemas.interactionModes
    .array()
    .parse(readData('interaction-modes')),
  accessibilityFeatures: dataSchemas.accessibilityFeatures
    .array()
    .parse(readData('accessibility-features')),
  sources: dataSchemas.sources.array().parse(readData('sources')),
  shortcuts: dataSchemas.shortcuts.array().parse(readData('shortcuts')),
}

function ids(items: readonly { id: string }[], label: string): Set<string> {
  const values = items.map((item) => item.id)
  if (new Set(values).size !== values.length) {
    throw new Error(`IDs duplicados em ${label}.`)
  }
  return new Set(values)
}

const applications = ids(records.applications, 'applications')
const platforms = ids(records.platforms, 'platforms')
const categories = ids(records.categories, 'categories')
const interactionModes = ids(records.interactionModes, 'interaction-modes')
const accessibilityFeatures = ids(
  records.accessibilityFeatures,
  'accessibility-features',
)
const sources = ids(records.sources, 'sources')
ids(records.shortcuts, 'shortcuts')

for (const application of records.applications) {
  const iconPath = resolve(
    process.cwd(),
    'public',
    application.icon.slice(1),
  )
  if (!existsSync(iconPath)) {
    throw new Error(`Ícone inexistente para o aplicativo ${application.id}.`)
  }

  for (const platformId of application.platforms) {
    if (!platforms.has(platformId)) {
      throw new Error(
        `Aplicativo ${application.id} referencia plataforma inexistente: ${platformId}.`,
      )
    }
  }
}

for (const shortcut of records.shortcuts) {
  if (!applications.has(shortcut.applicationId)) {
    throw new Error(`Atalho ${shortcut.id} referencia aplicativo inexistente.`)
  }
  if (!platforms.has(shortcut.platformId)) {
    throw new Error(`Atalho ${shortcut.id} referencia plataforma inexistente.`)
  }
  if (
    !records.applications
      .find((application) => application.id === shortcut.applicationId)
      ?.platforms.includes(shortcut.platformId)
  ) {
    throw new Error(
      `Atalho ${shortcut.id} usa uma plataforma não listada no aplicativo.`,
    )
  }
  if (!interactionModes.has(shortcut.interactionModeId)) {
    throw new Error(`Atalho ${shortcut.id} referencia interação inexistente.`)
  }
  if (!sources.has(shortcut.sourceId)) {
    throw new Error(`Atalho ${shortcut.id} referencia fonte inexistente.`)
  }
  if (shortcut.categoryIds.some((id) => !categories.has(id))) {
    throw new Error(`Atalho ${shortcut.id} referencia categoria inexistente.`)
  }
  if (shortcut.kind === 'keys' && !shortcut.keys?.length) {
    throw new Error(`Atalho ${shortcut.id} precisa informar suas teclas.`)
  }
  if (
    shortcut.accessibilityFeatureIds?.some(
      (id) => !accessibilityFeatures.has(id),
    )
  ) {
    throw new Error(
      `Atalho ${shortcut.id} referencia recurso de acessibilidade inexistente.`,
    )
  }
  if (
    shortcut.verification.status === 'official' &&
    (!records.sources.find((source) => source.id === shortcut.sourceId)
      ?.official ||
      !shortcut.verification.lastVerified)
  ) {
    throw new Error(
      `Atalho ${shortcut.id} não pode ser oficial sem fonte oficial e data de verificação.`,
    )
  }
}

console.info(
  `Dados válidos: ${records.shortcuts.length} atalhos, ${records.applications.length} aplicativo(s), ${records.platforms.length} plataformas.`,
)
