import { describe, expect, it } from 'vitest'

import type { KuiTheme } from './tokens/defaults.ts'

import { ratioOf, tonalFill } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// The tonal action inside the spotlight card draws its label, on-spotlight, on
// the tonal fill laid over the spotlight, and its hover and pressed layers in
// that same label colour, as Kanso's state-layer rule says. The label clears
// WCAG 2's 4.5:1 in all three states, in every scheme, and a fill worked out
// by tonalFill keeps it at 4.55:1 or more when pressed, a margin for a browser
// that rounds a channel a step the other way. These are the ratios
// worked out apart from this code, from WCAG 2's luminance, each layer painted
// over the one below it first and rounded to 8 bits a channel, as a browser
// composites it: the colour on screen, not a floating-point blend.

const REST = 'spotlight-tonal over spotlight'
const HOVER = `on-spotlight at hover over ${REST}`
const PRESSED = `on-spotlight at pressed over ${REST}`

/** A scheme's map over the defaults of the scheme it is drawn in. */
function filled(scheme: 'dark' | 'light', theme: KuiTheme): KuiTheme {
  return { ...(scheme === 'dark' ? dark : light), ...theme }
}

/** The label's ratio at rest, under hover and when pressed. */
function ratiosOf(theme: KuiTheme): number[] {
  return [REST, HOVER, PRESSED].map((ground) =>
    ratioOf(theme, 'on-spotlight', ground),
  )
}

// Every scheme with a spotlight: the base, the violet sample and the seven
// demo schemes, each with its fill and its ratios at rest, hover and pressed.
const SCHEMES = [
  ['the light base', light, 'rgba(255, 255, 255, 0.16)', [10.531, 8.321, 7.34]],
  ['the dark base', dark, 'rgba(255, 255, 255, 0.14)', [9.003, 7.114, 6.386]],
  [
    'the violet sample in light',
    demoProductThemes.violet.productTheme.light,
    '#7951a9',
    [5.894, 4.947, 4.55],
  ],
  [
    'the violet sample in dark',
    demoProductThemes.violet.productTheme.dark,
    '#705299',
    [6.258, 5.211, 4.755],
  ],
  [
    'Editorial',
    filled('light', demoThemes.editorial.theme),
    '#a2492c',
    [5.784, 4.955, 4.569],
  ],
  [
    'Graphite',
    filled('dark', demoThemes.graphite.theme),
    '#8488e0',
    [5.616, 4.922, 4.64],
  ],
  [
    'Marquee',
    filled('dark', demoThemes.marquee.theme),
    '#c68a0b',
    [5.858, 5.164, 4.809],
  ],
  [
    'Neon',
    filled('dark', demoThemes.neon.theme),
    '#dd82c1',
    [5.627, 5.008, 4.7],
  ],
  [
    'Nordic',
    filled('light', demoThemes.nordic.theme),
    '#3f5fae',
    [5.906, 4.95, 4.556],
  ],
  [
    'Poster',
    filled('light', demoThemes.poster.theme),
    '#af284a',
    [6.335, 5.536, 5.128],
  ],
  [
    'Terminal',
    filled('dark', demoThemes.terminal.theme),
    '#5bbf6e',
    [6.328, 5.586, 5.238],
  ],
] as const

describe.each(SCHEMES)('%s', (_, theme, fill, ratios) => {
  it(`fills the tonal action with ${fill}`, () => {
    expect(theme['--kui-color-spotlight-tonal']).toBe(fill)
  })

  it('draws its label at 4.5:1 or more at rest, under hover and when pressed', () => {
    const measured = ratiosOf(theme)

    measured.forEach((ratio, index) => {
      expect(ratio).toBeCloseTo(ratios[index] ?? 0, 2)
    })
    expect(measured.filter((ratio) => ratio < 4.5)).toEqual([])
  })
})

// The default fill, translucent white, is drawn for the base's deep neutral
// spotlight. Over a scheme's own spotlight it leaves the label below 4.5:1,
// at rest in Editorial and under the state layers in Nordic and the violet
// sample's light: the miss the worked-out fill closes.
describe('the default fill, over a spotlight it was not drawn for', () => {
  it.each([
    [
      'Editorial',
      filled('light', demoThemes.editorial.theme),
      [4.43, 3.875, 3.611],
    ],
    ['Nordic', filled('light', demoThemes.nordic.theme), [4.556, 3.932, 3.638]],
    [
      'the violet sample in light',
      demoProductThemes.violet.productTheme.light,
      [5.018, 4.283, 3.974],
    ],
  ] as const)('leaves the label below 4.5:1 in %s', (_, theme, ratios) => {
    const measured = ratiosOf({
      ...theme,
      '--kui-color-spotlight-tonal': light['--kui-color-spotlight-tonal'],
    })

    measured.forEach((ratio, index) => {
      expect(ratio).toBeCloseTo(ratios[index] ?? 0, 2)
    })
    expect(measured.some((ratio) => ratio < 4.5)).toBe(true)
  })
})

// A browser composites each layer into 8 bits a channel, so the label is held
// to the colour drawn rather than a floating-point blend. #7a52a9, the violet
// sample's fill when the layers were blended in floating point, keeps the
// pressed label at 4.5025:1 there, but on screen the pressed layer is
// #8a67b3 and the label 4.495:1.
describe('the composite, at 8 bits a channel', () => {
  const violet = demoProductThemes.violet.productTheme.light

  it('reads the pressed label on a fill a floating-point blend passes as below 4.5:1', () => {
    const ratio = ratioOf(
      { ...violet, '--kui-color-spotlight-tonal': '#7a52a9' },
      'on-spotlight',
      PRESSED,
    )

    expect(ratio).toBeCloseTo(4.495, 3)
    expect(ratio).toBeLessThan(4.5)
  })

  it('works out a fill whose pressed label clears 4.5:1 as drawn', () => {
    expect(tonalFill('#6b3fa0', '#ffffff', 0.12)).toBe('#7951a9')
  })
})

describe('tonalFill', () => {
  it("mixes in Kanso's 16% of the label where that clears", () => {
    // 16% of white over black: 0.16 × 255 = 40.8, so 41.
    expect(tonalFill('#000000', '#ffffff', 0.12)).toBe('#292929')
  })

  it('mixes in less where 16% would leave the pressed label below 4.55:1', () => {
    expect(tonalFill('#9f4325', '#fefbfa', 0.12)).toBe('#a2492c')
  })

  it('reads a translucent label as it is drawn on the spotlight', () => {
    // 80% white over black is #cccccc, and 16% of that over black is #212121.
    expect(tonalFill('#000000', 'rgba(255, 255, 255, 0.8)', 0.12)).toBe(
      '#212121',
    )
  })

  it('is the spotlight itself where even the bare spotlight misses when pressed', () => {
    expect(tonalFill('#767676', '#ffffff', 0.12)).toBe('#767676')
  })
})
