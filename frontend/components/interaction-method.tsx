import type { Interaction } from '../lib/schema'
import { interactionKeyChords } from '../lib/interaction-method'

type InteractionMethodProps = {
  interaction: Interaction
  formatKey: (key: string, platformId: string) => string
}

function localizedInstructions(interaction: Interaction): string {
  const instructions = interaction.instructions
  if (!instructions) return ''

  return instructions['pt-BR'] ?? Object.values(instructions)[0] ?? ''
}

export function InteractionInstructions({
  interaction,
}: Pick<InteractionMethodProps, 'interaction'>) {
  const instructions = localizedInstructions(interaction)
  if (!instructions) return null

  return (
    <p className="result-description interaction-instructions">
      <strong>Como fazer:</strong> {instructions}
    </p>
  )
}

export function InteractionPayload({
  interaction,
  formatKey,
}: InteractionMethodProps) {
  const chords = interactionKeyChords(interaction)
  const methodText = interaction.command ?? interaction.gesture

  if (chords.length > 0) {
    return (
      <div
        className="key-sequence"
        role="group"
        aria-label="Atalho de teclado"
      >
        {chords.map((chord, chordIndex) => (
          <span
            className="key-chord"
            key={`${interaction.id}-chord-${chordIndex}`}
          >
            {chord.map((key) => (
              <kbd key={`${interaction.id}-${chordIndex}-${key}`}>
                {formatKey(key, interaction.platformId)}
              </kbd>
            ))}
            {chordIndex < chords.length - 1 && (
              <span className="chord-separator">
                <span aria-hidden="true">→</span>
                <span className="sr-only">depois</span>
              </span>
            )}
          </span>
        ))}
      </div>
    )
  }

  if (!methodText) return null

  return (
    <div className="key-sequence" role="group" aria-label="Interação">
      <span className="key-chord">{methodText}</span>
    </div>
  )
}
