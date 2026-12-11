import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { migrateLegacyShortcuts } from '../lib/migrate-legacy-shortcuts'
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
  verifications: dataSchemas.verifications
    .array()
    .parse(readData('verifications')),
  actions: dataSchemas.actions.array().parse(readData('actions')),
  shortcuts: dataSchemas.shortcuts.array().parse(readData('shortcuts')),
  legacyShortcutActionMap: dataSchemas.legacyShortcutActionMap
    .array()
    .parse(readData('legacy-shortcut-action-map')),
}
const migratedInteractions = dataSchemas.interactions
  .array()
  .parse(
    migrateLegacyShortcuts(
      records.shortcuts,
      records.legacyShortcutActionMap,
    ),
  )
const interactions = dataSchemas.interactions
  .array()
  .parse([
    ...migratedInteractions,
    ...dataSchemas.interactions.array().parse(readData('interactions')),
  ])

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
const verifications = ids(records.verifications, 'verifications')
const actions = ids(records.actions, 'actions')
const shortcuts = ids(records.shortcuts, 'shortcuts')
const mappedShortcutIds = ids(
  records.legacyShortcutActionMap.map(({ shortcutId }) => ({
    id: shortcutId,
  })),
  'legacy-shortcut-action-map',
)
ids(interactions, 'interactions')

function sourceIsOfficial(sourceId: string): boolean {
  const source = records.sources.find((item) => item.id === sourceId)
  return source?.official ?? source?.type === 'official'
}

if (mappedShortcutIds.size !== shortcuts.size) {
  throw new Error(
    'Cada atalho legado deve ter exatamente uma Action associada.',
  )
}
for (const shortcutId of mappedShortcutIds) {
  if (!shortcuts.has(shortcutId)) {
    throw new Error(
      `Mapeamento legado referencia atalho inexistente: ${shortcutId}.`,
    )
  }
}
for (const mapping of records.legacyShortcutActionMap) {
  const action = records.actions.find((item) => item.id === mapping.actionId)
  if (!action) {
    throw new Error(
      `Atalho legado ${mapping.shortcutId} referencia Action inexistente.`,
    )
  }
  const shortcut = records.shortcuts.find(
    (item) => item.id === mapping.shortcutId,
  )
  if (
    shortcut &&
    (shortcut.title !== action.titles['pt-BR'] ||
      shortcut.description !== action.descriptions['pt-BR'] ||
      shortcut.categoryIds.length !== action.categoryIds.length ||
      shortcut.categoryIds.some((id) => !action.categoryIds.includes(id)))
  ) {
    throw new Error(
      `Action ${action.id} não preserva título, descrição e categorias do atalho legado ${mapping.shortcutId}.`,
    )
  }
}
for (const action of records.actions) {
  if (action.categoryIds.some((id) => !categories.has(id))) {
    throw new Error(`Action ${action.id} referencia categoria inexistente.`)
  }
}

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
    (!sourceIsOfficial(shortcut.sourceId) ||
      !shortcut.verification.lastVerified)
  ) {
    throw new Error(
      `Atalho ${shortcut.id} não pode ser oficial sem fonte oficial e data de verificação.`,
    )
  }
}

for (const interaction of interactions) {
  if (!actions.has(interaction.actionId)) {
    throw new Error(`Interação ${interaction.id} referencia Action inexistente.`)
  }
  if (!applications.has(interaction.applicationId)) {
    throw new Error(
      `Interação ${interaction.id} referencia aplicativo inexistente.`,
    )
  }
  if (!platforms.has(interaction.platformId)) {
    throw new Error(
      `Interação ${interaction.id} referencia plataforma inexistente.`,
    )
  }
  if (
    !records.applications
      .find((application) => application.id === interaction.applicationId)
      ?.platforms.includes(interaction.platformId)
  ) {
    throw new Error(
      `Interação ${interaction.id} usa uma plataforma não listada no aplicativo.`,
    )
  }
  if (!interactionModes.has(interaction.interactionModeId)) {
    throw new Error(
      `Interação ${interaction.id} referencia modo inexistente.`,
    )
  }
  if (interaction.sources.some(({ sourceId }) => !sources.has(sourceId))) {
    throw new Error(
      `Interação ${interaction.id} referencia fonte inexistente.`,
    )
  }
  if (
    interaction.verificationId &&
    !verifications.has(interaction.verificationId)
  ) {
    throw new Error(
      `Interação ${interaction.id} referencia verificação inexistente.`,
    )
  }
  if (
    interaction.accessibilityFeatureIds?.some(
      (id) => !accessibilityFeatures.has(id),
    )
  ) {
    throw new Error(
      `Interação ${interaction.id} referencia recurso de acessibilidade inexistente.`,
    )
  }
  const verification =
    interaction.verification ??
    records.verifications.find((item) => item.id === interaction.verificationId)
  if (!verification) {
    throw new Error(
      `Interação ${interaction.id} não tem uma verificação disponível.`,
    )
  }
  if (
    verification.status === 'official' &&
    (!interaction.sources.some(
      ({ sourceId }) => sourceIsOfficial(sourceId),
    ) ||
      !verification.lastVerified)
  ) {
    throw new Error(
      `Interação ${interaction.id} não pode ser oficial sem fonte oficial e data de verificação.`,
    )
  }
}

console.info(
  `Dados válidos: ${records.actions.length} Actions, ${interactions.length} Interactions (compatíveis com ${records.shortcuts.length} atalhos legados), ${records.applications.length} aplicativo(s), ${records.platforms.length} plataformas.`,
)
