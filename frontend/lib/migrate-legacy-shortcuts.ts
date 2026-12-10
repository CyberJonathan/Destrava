import type {
  Interaction,
  LegacyShortcutActionMap,
  Shortcut,
} from './schema'

export function migrateLegacyShortcuts(
  shortcuts: Shortcut[],
  actionMap: LegacyShortcutActionMap[],
): Interaction[] {
  const actionIdByShortcutId = new Map(
    actionMap.map(({ shortcutId, actionId }) => [shortcutId, actionId]),
  )

  return shortcuts.map((shortcut) => {
    const actionId = actionIdByShortcutId.get(shortcut.id)
    if (!actionId) {
      throw new Error(
        `Atalho legado ${shortcut.id} não tem uma Action associada.`,
      )
    }

    return {
      id: shortcut.id,
      actionId,
      applicationId: shortcut.applicationId,
      platformId: shortcut.platformId,
      interactionModeId: shortcut.interactionModeId,
      kind: shortcut.kind,
      ...(shortcut.keys ? { keys: shortcut.keys } : {}),
      ...(shortcut.command ? { command: shortcut.command } : {}),
      accessibility: shortcut.accessibility,
      ...(shortcut.accessibilityFeatureIds
        ? { accessibilityFeatureIds: shortcut.accessibilityFeatureIds }
        : {}),
      ...(shortcut.notes ? { notes: shortcut.notes } : {}),
      ...(shortcut.version ? { version: shortcut.version } : {}),
      sources: [
        {
          sourceId: shortcut.sourceId,
          ...(shortcut.sourceUrl ? { url: shortcut.sourceUrl } : {}),
        },
      ],
      verification: shortcut.verification,
    }
  })
}
