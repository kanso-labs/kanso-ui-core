import { describe, expect, it } from 'vitest'

import type { KuiTheme } from './tokens/defaults.ts'

import { ratioOf, statusShade } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// Kanso draws status text, such as a meter's late caption or a negative
// balance, in positive, caution, negative or critical, on paper or
// kanso-surface; on any other ground a component uses the -soft pair. Each
// status colour clears WCAG 2's 4.5:1 as text on both grounds in every
// scheme, and so does each on-…-soft on its -soft fill. A demo scheme states
// positive, negative and critical through its roles, and leaves caution to
// the default, which statusShade shades where it misses on the scheme's own
// paper. These are the ratios worked out apart from this code, from WCAG 2's
// luminance at 8 bits a channel.

const STATUS = ['positive', 'caution', 'negative', 'critical'] as const

/** A scheme's map over the defaults of the scheme it is drawn in. */
function filled(scheme: 'dark' | 'light', theme: KuiTheme): KuiTheme {
  return { ...(scheme === 'dark' ? dark : light), ...theme }
}

/** Each status colour on paper and kanso-surface, and its -soft pair. */
function ratiosOf(theme: KuiTheme): number[][] {
  return STATUS.map((status) => [
    ratioOf(theme, status, 'paper'),
    ratioOf(theme, status, 'kanso-surface'),
    ratioOf(theme, `on-${status}-soft`, `${status}-soft`),
  ])
}

// Every scheme, with its caution and, for positive, caution, negative and
// critical in turn, the ratio on paper, on kanso-surface and of the soft pair.
const SCHEMES = [
  [
    'the light base',
    light,
    '#b25b00',
    [
      [6.268, 6.543, 10.93],
      [4.584, 4.784, 9.51],
      [6.197, 6.469, 10.814],
      [6.262, 6.536, 10.697],
    ],
  ],
  [
    'the dark base',
    dark,
    '#ffb870',
    [
      [10.914, 9.928, 10.312],
      [11.01, 10.016, 10.014],
      [10.968, 9.978, 11.194],
      [10.972, 9.981, 11.352],
    ],
  ],
  [
    'the violet sample in light',
    demoProductThemes.violet.productTheme.light,
    '#b25b00',
    [
      [6.268, 6.543, 10.93],
      [4.584, 4.784, 9.51],
      [6.197, 6.469, 10.814],
      [6.262, 6.536, 10.697],
    ],
  ],
  [
    'the violet sample in dark',
    demoProductThemes.violet.productTheme.dark,
    '#ffb870',
    [
      [10.914, 9.928, 10.312],
      [11.01, 10.016, 10.014],
      [10.968, 9.978, 11.194],
      [10.972, 9.981, 11.352],
    ],
  ],
  [
    'Editorial',
    filled('light', demoThemes.editorial.theme),
    '#af5900',
    [
      [6.045, 5.85, 11.417],
      [4.718, 4.565, 9.51],
      [6.091, 5.894, 11.311],
      [6.329, 6.125, 11.42],
    ],
  ],
  [
    'Graphite',
    filled('dark', demoThemes.graphite.theme),
    '#ffb870',
    [
      [9.569, 9.146, 7.16],
      [11.712, 11.194, 10.014],
      [9.333, 8.92, 7.042],
      [8.357, 7.987, 6.792],
    ],
  ],
  [
    'Marquee',
    filled('dark', demoThemes.marquee.theme),
    '#ffb870',
    [
      [8.371, 8.828, 6.286],
      [9.798, 10.333, 10.014],
      [8.104, 8.547, 6.619],
      [8.491, 8.955, 6.87],
    ],
  ],
  [
    'Neon',
    filled('dark', demoThemes.neon.theme),
    '#ffb870',
    [
      [10.821, 10.182, 6.234],
      [11.11, 10.454, 10.014],
      [9.738, 9.163, 6.543],
      [9.662, 9.091, 6.746],
    ],
  ],
  [
    'Nordic',
    filled('light', demoThemes.nordic.theme),
    '#a15200',
    [
      [5.775, 5.492, 11.341],
      [4.807, 4.572, 9.51],
      [5.725, 5.445, 11.315],
      [5.741, 5.46, 11.389],
    ],
  ],
  [
    'Poster',
    filled('light', demoThemes.poster.theme),
    '#a05200',
    [
      [6.072, 5.723, 10.798],
      [4.85, 4.571, 9.51],
      [5.976, 5.632, 10.152],
      [5.949, 5.607, 10.022],
    ],
  ],
  [
    'Terminal',
    filled('dark', demoThemes.terminal.theme),
    '#ffb870',
    [
      [10.666, 10.041, 6.178],
      [11.032, 10.386, 10.014],
      [9.742, 9.171, 6.416],
      [9.595, 9.033, 6.746],
    ],
  ],
] as const

describe.each(SCHEMES)('%s', (_, theme, caution, ratios) => {
  it(`draws caution in ${caution}`, () => {
    expect(theme['--kui-color-caution']).toBe(caution)
  })

  it('draws its status text at 4.5:1 or more on paper and kanso-surface', () => {
    const measured = ratiosOf(theme)

    measured.forEach((row, status) => {
      row.forEach((ratio, ground) => {
        expect(ratio).toBeCloseTo(ratios[status]?.[ground] ?? 0, 2)
      })
    })
    expect(measured.flat().filter((ratio) => ratio < 4.5)).toEqual([])
  })
})

// The base's caution, #b25b00, is drawn for the base's near-white paper. On a
// light scheme's own tinted paper it falls below 4.5:1: the miss the shade
// closes.
describe("the base's caution, on paper it was not drawn for", () => {
  it.each([
    ['Editorial', filled('light', demoThemes.editorial.theme), [4.57, 4.422]],
    ['Nordic', filled('light', demoThemes.nordic.theme), [4.077, 3.877]],
    ['Poster', filled('light', demoThemes.poster.theme), [4.09, 3.855]],
  ] as const)('falls below 4.5:1 in %s', (_, theme, ratios) => {
    const inherited = {
      ...theme,
      '--kui-color-caution': light['--kui-color-caution'],
    }
    const measured = ['paper', 'kanso-surface'].map((ground) =>
      ratioOf(inherited, 'caution', ground),
    )

    measured.forEach((ratio, index) => {
      expect(ratio).toBeCloseTo(ratios[index] ?? 0, 2)
    })
    expect(measured.some((ratio) => ratio < 4.5)).toBe(true)
  })
})

// A status colour a scheme states is its own, and is kept even where the
// default would have been shaded.
describe('a status colour a scheme states', () => {
  it.each([
    ['positive', '--kui-color-positive'],
    ['negative', '--kui-color-negative'],
    ['critical', '--kui-color-error'],
  ] as const)('keeps Poster’s own %s', (status, stated) => {
    const poster: Partial<Record<string, string>> = demoThemes.poster.theme

    expect(poster[`--kui-color-${status}`]).toBe(poster[stated])
  })
})

describe('statusShade', () => {
  it('keeps a colour that clears 4.55:1 on every ground', () => {
    expect(statusShade('#b25b00', ['#fafafa', '#ffffff'])).toBe('#b25b00')
  })

  it('mixes in the least black that clears 4.55:1 on a light ground', () => {
    expect(statusShade('#b25b00', ['#e2eefe', '#d8e9ff'])).toBe('#a15200')
  })

  it('mixes in the least white that clears 4.55:1 on a dark ground', () => {
    expect(statusShade('#b25b00', ['#121212'])).toBe('#b96a17')
  })

  it('is black where even black misses', () => {
    expect(statusShade('#333333', ['#404040'])).toBe('#000000')
  })
})
