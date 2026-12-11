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
  type: z
    .enum([
      'official',
      'documentation',
      'community',
      'article',
      'video',
      'other',
    ])
    .optional(),
  url: z.string().url(),
  official: z.boolean().optional(),
}).superRefine((source, context) => {
  if (!source.type && source.official === undefined) {
    context.addIssue({
      code: 'custom',
      path: ['type'],
      message: 'A fonte precisa informar seu tipo.',
    })
  }
})

export const localizedTextSchema = z.record(
  z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/),
  z.string().min(1),
)

const localizedAliasesSchema = z.record(
  z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/),
  aliases,
)

export const actionSchema = z
  .object({
    id,
    titles: localizedTextSchema,
    descriptions: localizedTextSchema,
    aliases: localizedAliasesSchema,
    categoryIds: z.array(id).min(1),
  })
  .superRefine((action, context) => {
    const locales = Object.keys(action.titles)
    const descriptionLocales = Object.keys(action.descriptions)
    const aliasLocales = Object.keys(action.aliases)
    if (
      locales.length === 0 ||
      locales.length !== descriptionLocales.length ||
      locales.length !== aliasLocales.length ||
      locales.some(
        (locale) =>
          !descriptionLocales.includes(locale) || !aliasLocales.includes(locale),
      )
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Títulos, descrições e aliases devem usar os mesmos idiomas.',
      })
    }
  })

const verificationFieldsSchema = z.object({
  lastVerified: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(
      (value) =>
        !Number.isNaN(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value,
    )
    .nullable(),
  version: z.string().min(1).optional(),
  verifiedBy: z.string().min(1).optional(),
  notes: z.string().min(1).optional(),
})

export const verificationSchema = verificationFieldsSchema.extend({
  id: id.optional(),
  status: z.enum(['official', 'community', 'pending']),
})

export const verificationRecordSchema = verificationFieldsSchema.extend({
  id,
  status: z.enum([
    'official',
    'community',
    'pending',
    'unverified',
    'needs-review',
  ]),
})

const shortcutDetailsSchema = z.object({
  chords: z.array(z.array(z.string().min(1)).min(1)).min(1),
})

export const interactionSchema = z
  .object({
    id,
    actionId: id,
    applicationId: id,
    platformId: id,
    interactionModeId: id,
    kind: z.enum(['keys', 'gesture', 'command', 'voice']),
    instructions: localizedTextSchema.optional(),
    shortcut: shortcutDetailsSchema.optional(),
    keys: z.array(z.array(z.string().min(1)).min(1)).min(1).optional(),
    command: z.string().min(1).optional(),
    gesture: z.string().min(1).optional(),
    accessibility: z.boolean(),
    accessibilityFeatureIds: z.array(id).optional(),
    notes: z.string().optional(),
    version: z.string().optional(),
    sources: z
      .array(
        z.object({
          sourceId: id,
          url: z.string().url().optional(),
        }),
      )
      .min(1),
    verificationId: id.optional(),
    verification: verificationSchema.optional(),
  })
  .superRefine((interaction, context) => {
    if (!interaction.verificationId && !interaction.verification) {
      context.addIssue({
        code: 'custom',
        path: ['verificationId'],
        message: 'A interação precisa referenciar uma verificação.',
      })
    }
    if (
      interaction.kind === 'keys' &&
      !interaction.keys?.length &&
      !interaction.shortcut?.chords.length
    ) {
      context.addIssue({
        code: 'custom',
        path: ['keys'],
        message: 'Interações do tipo keys precisam informar as teclas.',
      })
    }
  })

export const legacyShortcutActionMapSchema = z.object({
  shortcutId: id,
  actionId: id,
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
export type Action = z.infer<typeof actionSchema>
export type Interaction = z.infer<typeof interactionSchema>
export type Verification = z.infer<typeof verificationRecordSchema>
export type LegacyShortcutActionMap = z.infer<
  typeof legacyShortcutActionMapSchema
>
export type Shortcut = z.infer<typeof shortcutSchema>

export const dataSchemas = {
  applications: applicationSchema,
  platforms: platformSchema,
  categories: categorySchema,
  interactionModes: interactionModeSchema,
  accessibilityFeatures: accessibilityFeatureSchema,
  sources: sourceSchema,
  actions: actionSchema,
  interactions: interactionSchema,
  verifications: verificationRecordSchema,
  legacyShortcutActionMap: legacyShortcutActionMapSchema,
  shortcuts: shortcutSchema,
} as const
