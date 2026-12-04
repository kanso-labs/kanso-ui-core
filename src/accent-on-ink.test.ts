import { describe, expect, it } from 'vitest'

import type { KuiTheme } from './tokens/defaults.ts'

import { ratioOf } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// A snackbar draws its action's label in accent-on-ink on ink, and its hover,
// focus and pressed layers in that same label colour, at Kanso's state-layer
// strengths: 8%, 10% and 12%. The label clears WCAG 2's 4.5:1 in all four
// states, in every scheme, and every demo scheme keeps it at 4.55:1 or more
// when pressed, the margin tonalFill aims for, for a browser that rounds a
// channel a step the other way. These are the ratios worked out apart from
// this code, from WCAG 2's luminance, the layer painted over ink first and
// rounded to 8 bits a channel, as a browser composites it.

const STATES = [
  'ink',
  'accent-on-ink at hover over ink',
  'accent-on-ink at focus over ink',
  'accent-on-ink at pressed over ink',
]

/** A scheme's map over the defaults of the scheme it is drawn in. */
function filled(scheme: 'dark' | 'light', theme: KuiTheme): KuiTheme {
  return { ...(scheme === 'dark' ? dark : light), ...theme }
}

/** The label's ratio at rest, under hover, under focus and when pressed. */
function ratiosOf(theme: KuiTheme): number[] {
  return STATES.map((ground) => ratioOf(theme, 'accent-on-ink', ground))
}

// Every scheme: the base, the violet sample and the seven demo schemes, each
// with its accent-on-ink and its ratios at rest, hover, focus and pressed.
const SCHEMES = [
  ['the light base', light, '#fafafa', [16.675, 13.38, 12.645, 11.752]],
  ['the dark base', dark, '#121212', [15.858, 13.531, 12.89, 12.391]],
  [
    'the violet sample in light',
    demoProductThemes.violet.productTheme.light,
    '#c9a8f0',
    [8.572, 7.442, 7.125, 6.822],
  ],
  [
    'the violet sample in dark',
    demoProductThemes.violet.productTheme.dark,
    '#6b3fa0',
    [6.251, 5.565, 5.412, 5.241],
  ],
  [
    'Editorial',
    filled('light', demoThemes.editorial.theme),
    '#fea387',
    [8.504, 7.248, 6.998, 6.685],
  ],
  [
    'Graphite',
    filled('dark', demoThemes.graphite.theme),
    '#4a49c4',
    [6.49, 5.767, 5.619, 5.426],
  ],
  [
    'Marquee',
    filled('dark', demoThemes.marquee.theme),
    '#7a5500',
    [5.381, 4.814, 4.712, 4.58],
  ],
  [
    'Neon',
    filled('dark', demoThemes.neon.theme),
    '#a40384',
    [5.646, 4.92, 4.759, 4.58],
  ],
  [
    'Nordic',
    filled('light', demoThemes.nordic.theme),
    '#9ebdff',
    [8.249, 7, 6.709, 6.409],
  ],
  [
    'Poster',
    filled('light', demoThemes.poster.theme),
    '#ff9f9f',
    [8.832, 7.588, 7.333, 6.986],
  ],
  [
    'Terminal',
    filled('dark', demoThemes.terminal.theme),
    '#046928',
    [5.446, 4.862, 4.712, 4.597],
  ],
] as const

describe.each(SCHEMES)('%s', (_, theme, color, ratios) => {
  it(`draws a snackbar's action in ${color}`, () => {
    expect(theme['--kui-color-accent-on-ink']).toBe(color)
  })

  it('draws it at 4.5:1 or more at rest and under every state layer', () => {
    const measured = ratiosOf(theme)

    measured.forEach((ratio, index) => {
      expect(ratio).toBeCloseTo(ratios[index] ?? 0, 2)
    })
    expect(measured.filter((ratio) => ratio < 4.5)).toEqual([])
  })
})

// Neon's and Terminal's accent-on-ink cleared 4.5:1 at rest but not when
// pressed, and Terminal's not under hover or focus either. Each was darkened
// the least, toward black in thousandths of the way so the hue stays, that
// brings the pressed label to 4.55:1: #aa0389 to #a40384 and #04702b to
// #046928. inverse-primary, the Material Design role a snackbar reads today,
// is the same colour, so it moved with them.
describe.each([
  [
    'Neon',
    demoThemes.neon.theme,
    '#aa0389',
    [5.355, 4.67, 4.528, 4.358],
    ['#a50385', 4.538],
  ],
  [
    'Terminal',
    demoThemes.terminal.theme,
    '#04702b',
    [4.957, 4.428, 4.321, 4.215],
    ['#046a29', 4.534],
  ],
] as const)('%s before', (_, theme, before, ratios, [lesser, pressed]) => {
  it('left the label below 4.5:1 when pressed', () => {
    const measured = ratiosOf({
      ...filled('dark', theme),
      '--kui-color-accent-on-ink': before,
    })

    measured.forEach((ratio, index) => {
      expect(ratio).toBeCloseTo(ratios[index] ?? 0, 2)
    })
    expect(measured.at(-1)).toBeLessThan(4.5)
  })

  it(`stops short of 4.55:1 when pressed one thousandth lighter, at ${lesser}`, () => {
    const ratio = ratioOf(
      { ...filled('dark', theme), '--kui-color-accent-on-ink': lesser },
      'accent-on-ink',
      'accent-on-ink at pressed over ink',
    )

    expect(ratio).toBeCloseTo(pressed, 3)
    expect(ratio).toBeLessThan(4.55)
  })

  it('draws inverse-primary in the same colour as accent-on-ink', () => {
    expect(theme['--kui-color-inverse-primary']).toBe(
      theme['--kui-color-accent-on-ink'],
    )
  })
})
