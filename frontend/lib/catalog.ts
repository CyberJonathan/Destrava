import applicationsData from '@/data/applications.json'
import actionsData from '@/data/actions.json'
import accessibilityFeaturesData from '@/data/accessibility-features.json'
import categoriesData from '@/data/categories.json'
import interactionsData from '@/data/interactions.json'
import interactionModesData from '@/data/interaction-modes.json'
import legacyShortcutActionMapData from '@/data/legacy-shortcut-action-map.json'
import platformsData from '@/data/platforms.json'
import shortcutsData from '@/data/shortcuts.json'
import sourcesData from '@/data/sources.json'
import verificationsData from '@/data/verifications.json'
import { migrateLegacyShortcuts } from './migrate-legacy-shortcuts'
import {
  actionSchema,
  accessibilityFeatureSchema,
  applicationSchema,
  categorySchema,
  interactionModeSchema,
  interactionSchema,
  legacyShortcutActionMapSchema,
  platformSchema,
  shortcutSchema,
  sourceSchema,
  verificationRecordSchema,
} from './schema'

export const applications = applicationSchema.array().parse(applicationsData)
export const platforms = platformSchema.array().parse(platformsData)
export const categories = categorySchema.array().parse(categoriesData)
export const interactionModes =
  interactionModeSchema.array().parse(interactionModesData)
export const accessibilityFeatures =
  accessibilityFeatureSchema.array().parse(accessibilityFeaturesData)
export const sources = sourceSchema.array().parse(sourcesData)
export const verifications = verificationRecordSchema
  .array()
  .parse(verificationsData)
export const actions = actionSchema.array().parse(actionsData)
export const shortcuts = shortcutSchema.array().parse(shortcutsData)
export const legacyShortcutActionMap = legacyShortcutActionMapSchema
  .array()
  .parse(legacyShortcutActionMapData)
const migratedInteractions = interactionSchema
  .array()
  .parse(migrateLegacyShortcuts(shortcuts, legacyShortcutActionMap))
const authoredInteractions = interactionSchema
  .array()
  .parse(interactionsData)
export const interactions = interactionSchema
  .array()
  .parse([...migratedInteractions, ...authoredInteractions])
