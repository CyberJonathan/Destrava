import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Interaction } from '../lib/schema'
import {
  InteractionInstructions,
  InteractionPayload,
} from './interaction-method'

describe('InteractionMethod', () => {
  it('renders localized instructions and structured chords accessibly', () => {
    const interaction: Interaction = {
      id: 'open-settings-by-shortcut',
      actionId: 'open-settings',
      applicationId: 'vscode',
      platformId: 'windows',
      interactionModeId: 'keyboard',
      kind: 'keys',
      shortcut: { chords: [['Ctrl', 'K'], ['Ctrl', 'S']] },
      instructions: {
        'pt-BR': 'Abra as configurações do aplicativo.',
      },
      accessibility: false,
      sources: [{ sourceId: 'docs' }],
      verification: { status: 'community', lastVerified: null },
    }
    const markup = renderToStaticMarkup(
      createElement(
        'div',
        null,
        createElement(InteractionInstructions, { interaction }),
        createElement(InteractionPayload, {
          interaction,
          formatKey: (key: string) => key,
        }),
      ),
    )

    expect(markup).toContain('Como fazer:')
    expect(markup).toContain('Abra as configurações do aplicativo.')
    expect(markup).toContain('role="group" aria-label="Atalho de teclado"')
    expect(markup).toContain('<kbd>Ctrl</kbd>')
    expect(markup).toContain('<kbd>S</kbd>')
    expect(markup).toContain('depois')
  })

  it('preserves the legacy keyboard representation', () => {
    const interaction: Interaction = {
      id: 'go-to-line-start',
      actionId: 'go-to-line-start',
      applicationId: 'vscode',
      platformId: 'windows',
      interactionModeId: 'keyboard',
      kind: 'keys',
      keys: [['Home']],
      accessibility: false,
      sources: [{ sourceId: 'docs' }],
      verification: { status: 'community', lastVerified: null },
    }
    const markup = renderToStaticMarkup(
      createElement(InteractionPayload, {
        interaction,
        formatKey: (key: string) => key,
      }),
    )

    expect(markup).toContain('role="group" aria-label="Atalho de teclado"')
    expect(markup).toContain('<kbd>Home</kbd>')
  })
})
