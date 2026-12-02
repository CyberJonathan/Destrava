import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const aliases = z.array(z.string().min(1))

export const applicationSchema = z.object({
  id,
  name: z.string().min(1),
  shortName: z.string().min(1),
  aliases,
  description: z.string().min(1),
  icon: z
    .string()
    .regex(/^\/(?:app-icons\/[a-z0-9-]+\.svg|img\/[a-z0-9-]+\.png)$/),
  platforms: z.array(id).min(1),
  website: z.string().url().optional(),
})

export const platformSchema = z.object({
  id,
  name: z.string().min(1),
  aliases,
})

export const categorySchema = z.object({
  id,
  name: z.string().min(1),
  aliases,
})

export const interactionModeSchema = z.object({
  id,
  name: z.string().min(1),
  aliases,
})

export const accessibilityFeatureSchema = z.object({
  id,
  name: z.string().min(1),
  aliases,
})

export const sourceSchema = z.object({
  id,
  name: z.string().min(1),
  url: z.string().url(),
  official: z.boolean(),
})

export const shortcutSchema = z.object({
  id,
  applicationId: id,
  platformId: id,
  categoryIds: z.array(id).min(1),
  interactionModeId: id,
  kind: z.enum(['keys', 'gesture', 'command', 'voice']),
  title: z.string().min(1),
  keys: z.array(z.array(z.string().min(1)).min(1)).min(1).optional(),
  command: z.string().min(1).optional(),
  description: z.string().min(1),
  accessibility: z.boolean(),
  accessibilityFeatureIds: z.array(id).optional(),
  notes: z.string().optional(),
  version: z.string().optional(),
  sourceId: id,
  sourceUrl: z.string().url().optional(),
  verification: z.object({
    status: z.enum(['official', 'community', 'pending']),
    lastVerified: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine(
        (value) =>
          !Number.isNaN(Date.parse(value)) &&
          new Date(value).toISOString().slice(0, 10) === value,
      )
      .nullable(),
  }),
})

export type Application = z.infer<typeof applicationSchema>
export type Platform = z.infer<typeof platformSchema>
export type Category = z.infer<typeof categorySchema>
export type InteractionMode = z.infer<typeof interactionModeSchema>
export type AccessibilityFeature = z.infer<typeof accessibilityFeatureSchema>
export type Source = z.infer<typeof sourceSchema>
export type Shortcut = z.infer<typeof shortcutSchema>

export const dataSchemas = {
  applications: applicationSchema,
  platforms: platformSchema,
  categories: categorySchema,
  interactionModes: interactionModeSchema,
  accessibilityFeatures: accessibilityFeatureSchema,
  sources: sourceSchema,
  shortcuts: shortcutSchema,
} as const
