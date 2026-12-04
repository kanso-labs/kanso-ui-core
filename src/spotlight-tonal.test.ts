import { describe, expect, it } from 'vitest'

import type { KuiTheme } from './tokens/defaults.ts'

import { ratioOf, tonalFill } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// The tonal action inside the spotlight card draws its label, on-spotlight, on
// the tonal fill laid over the spotlight, and its hover and pressed layers in
// that same label colour, as Kanso's state-layer rule says. The label clears
// WCAG 2's 4.5:1 in all three states, in every scheme. These are the ratios
// worked out apart from this code, from WCAG 2's luminance, each layer painted
// over the one below it first.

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
  ['the light base', light, 'rgba(255, 255, 255, 0.16)', [10.59, 8.317, 7.371]],
  ['the dark base', dark, 'rgba(255, 255, 255, 0.14)', [9.049, 7.196, 6.429]],
  [
    'the violet sample in light',
    demoProductThemes.violet.productTheme.light,
    '#7a52a9',
    [5.821, 4.901, 4.503],
  ],
  [
    'the violet sample in dark',
    demoProductThemes.violet.productTheme.dark,
    '#705299',
    [6.258, 5.209, 4.76],
  ],
  [
    'Editorial',
    filled('light', demoThemes.editorial.theme),
    '#a34a2d',
    [5.705, 4.873, 4.501],
  ],
  [
    'Graphite',
    filled('dark', demoThemes.graphite.theme),
    '#8488e0',
    [5.615, 4.939, 4.624],
  ],
  [
    'Marquee',
    filled('dark', demoThemes.marquee.theme),
    '#c68a0b',
    [5.857, 5.158, 4.83],
  ],
  [
    'Neon',
    filled('dark', demoThemes.neon.theme),
    '#dd82c1',
    [5.627, 4.996, 4.699],
  ],
  [
    'Nordic',
    filled('light', demoThemes.nordic.theme),
    '#4060af',
    [5.821, 4.903, 4.505],
  ],
  [
    'Poster',
    filled('light', demoThemes.poster.theme),
    '#c0284e',
    [5.59, 4.969, 4.658],
  ],
  [
    'Terminal',
    filled('dark', demoThemes.terminal.theme),
    '#5bbf6e',
    [6.328, 5.59, 5.243],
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
      [4.42, 3.85, 3.595],
    ],
    ['Nordic', filled('light', demoThemes.nordic.theme), [4.561, 3.935, 3.661]],
    [
      'the violet sample in light',
      demoProductThemes.violet.productTheme.light,
      [5.034, 4.299, 3.978],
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

describe('tonalFill', () => {
  it("mixes in Kanso's 16% of the label where that clears", () => {
    // 16% of white over black: 0.16 × 255 = 40.8, so 41.
    expect(tonalFill('#000000', '#ffffff', 0.12)).toBe('#292929')
  })

  it('mixes in less where 16% would leave the pressed label below 4.5:1', () => {
    expect(tonalFill('#9f4325', '#fefbfa', 0.12)).toBe('#a34a2d')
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
