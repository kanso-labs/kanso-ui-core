import { describe, expect, it } from 'vitest'

import type { KuiTheme } from './tokens/defaults.ts'

import { NON_TEXT, ratioOf } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// A badge's mark is ink, and wears a 2px ring in `ring`, the ground it sits
// on, so it stands apart from the icon it overlaps. The mark has to be seen
// against its ring, WCAG 2's 3:1 for what is not text. The ring is paper
// unless a container or a product sets it, so in every scheme here it is the
// scheme's own paper. These are the ratios worked out apart from this code,
// from WCAG 2's luminance.

/** A scheme's map over the defaults of the scheme it is drawn in. */
function filled(scheme: 'dark' | 'light', theme: KuiTheme): KuiTheme {
  return { ...(scheme === 'dark' ? dark : light), ...theme }
}

const { violet } = demoProductThemes

// Every scheme: the base, the violet sample and the seven demo schemes, each
// with its ring and the ratio of ink on it.
const SCHEMES = [
  ['the light base', light, '#fafafa', 16.675],
  ['the dark base', dark, '#121212', 15.858],
  ['the violet sample in light', violet.productTheme.light, '#fafafa', 16.675],
  ['the violet sample in dark', violet.productTheme.dark, '#121212', 15.858],
  ['Editorial', filled('light', demoThemes.editorial.theme), '#fef9f3', 15.79],
  ['Graphite', filled('dark', demoThemes.graphite.theme), '#08090a', 18.73],
  ['Marquee', filled('dark', demoThemes.marquee.theme), '#1e1e1e', 13.358],
  ['Neon', filled('dark', demoThemes.neon.theme), '#130f1a', 14.864],
  ['Nordic', filled('light', demoThemes.nordic.theme), '#e2eefe', 13.208],
  ['Poster', filled('light', demoThemes.poster.theme), '#ffedab', 14.803],
  ['Terminal', filled('dark', demoThemes.terminal.theme), '#0e130f', 14.878],
] as const

describe.each(SCHEMES)('%s', (_, theme, ring, ratio) => {
  const colors: Readonly<Partial<Record<string, string>>> = theme

  it(`rings a badge in its paper, ${ring}`, () => {
    expect(colors['--kui-color-ring']).toBe(ring)
    expect(colors['--kui-color-ring']).toBe(colors['--kui-color-paper'])
  })

  it(`draws the ink mark on its ring at ${ratio}:1, above 3:1`, () => {
    expect(ratioOf(theme, 'ink', 'ring')).toBeCloseTo(ratio, 3)
    expect(ratio).toBeGreaterThanOrEqual(NON_TEXT)
  })
})

it('covers every demo scheme', () => {
  expect(SCHEMES.length).toBe(4 + Object.keys(demoThemes).length)
})
