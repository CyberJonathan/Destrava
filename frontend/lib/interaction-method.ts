import type { Interaction } from './schema'

type KeyFormatter = (key: string, platformId: string) => string

function sameChords(left: string[][], right: string[][]): boolean {
  return (
    left.length === right.length &&
    left.every(
      (chord, chordIndex) =>
        chord.length === right[chordIndex].length &&
        chord.every(
          (key, keyIndex) => key === right[chordIndex][keyIndex],
        ),
    )
  )
}

export function interactionKeyChords(interaction: Interaction): string[][] {
  const structuredChords = interaction.shortcut?.chords
  const legacyKeys = interaction.keys

  if (
    structuredChords &&
    legacyKeys &&
    !sameChords(structuredChords, legacyKeys)
  ) {
    throw new Error(
      `Interaction ${interaction.id} has conflicting keys and shortcut.chords.`,
    )
  }

  return structuredChords ?? legacyKeys ?? []
}

export function interactionClipboardText(
  interaction: Interaction,
  formatKey: KeyFormatter,
): string {
  const chords = interactionKeyChords(interaction)
  if (chords.length > 0) {
    return chords
      .map((chord) =>
        chord
          .map((key) => formatKey(key, interaction.platformId))
          .join('+'),
      )
      .join(' ')
  }

  return interaction.command ?? interaction.gesture ?? ''
}
