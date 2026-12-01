import applicationsData from '@/data/applications.json'
import accessibilityFeaturesData from '@/data/accessibility-features.json'
import categoriesData from '@/data/categories.json'
import interactionModesData from '@/data/interaction-modes.json'
import platformsData from '@/data/platforms.json'
import shortcutsData from '@/data/shortcuts.json'
import sourcesData from '@/data/sources.json'
import {
  accessibilityFeatureSchema,
  applicationSchema,
  categorySchema,
  interactionModeSchema,
  platformSchema,
  shortcutSchema,
  sourceSchema,
} from './schema'

export const applications = applicationSchema.array().parse(applicationsData)
export const platforms = platformSchema.array().parse(platformsData)
export const categories = categorySchema.array().parse(categoriesData)
export const interactionModes =
  interactionModeSchema.array().parse(interactionModesData)
export const accessibilityFeatures =
  accessibilityFeatureSchema.array().parse(accessibilityFeaturesData)
export const sources = sourceSchema.array().parse(sourcesData)
export const shortcuts = shortcutSchema.array().parse(shortcutsData)
