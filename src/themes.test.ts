import { describe, expect, it } from 'vitest'

import { kansoPairs, ratioOf, rolePairs } from './contrast.ts'
import { demoProductThemes, demoThemes } from './themes.ts'
import { dark, light } from './tokens/defaults.ts'

// The bar for text and for a glyph that carries meaning, such as the warning
// a failed action's snackbar leads with.
const AA = 4.5

// `light` is held to exactly the properties tokens.css declares by
// src/tokens/defaults.test.ts, so it stands for the stylesheet here. The
// colours and the shadows take a value per scheme.
const THEMED = Object.keys(light).filter(
  (property) =>
    property.startsWith('--kui-color-') || property.startsWith('--kui-shadow-'),
)

// The spacing steps in the order of the scale, which a scheme stating them
// keeps: a step named for more room than the one before it never gives less.
const SPACING = [
  'xxs',
  'xs',
  'xs-plus',
  'sm',
  'md',
  'lg',
  'lg-plus',
  'xl',
  'xxl',
  'xxxl',
].map((step) => `--kui-spacing-${step}`)

// WCAG 2's contrast ratio between two `#rrggbb` colours, 1 to 21.
function contrast(first: string, second: string): number {
  const [lighter = 0, darker = 0] = [
    luminance(first),
    luminance(second),
  ].toSorted((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

// WCAG 2's relative luminance of a `#rrggbb` colour.
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const [red = 0, green = 0, blue = 0] = channels
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

describe('contrast', () => {
  it('reads 21:1 for black on white and 1:1 for a colour on itself', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21)
    expect(contrast('#b3261e', '#b3261e')).toBe(1)
  })
})

// A scheme's own error is drawn for its own surface, so on the inverse surface
// it falls to 2:1 or below. The inverse error is the colour that clears AA
// there, as the inverse primary is for the primary. The defaults are held
// here too, since every scheme is measured against the same bar.
describe.each([
  ['light', light],
  ['dark', dark],
])('the %s default', (_, theme) => {
  it('draws its inverse error at AA on its inverse surface', () => {
    expect(
      contrast(
        theme['--kui-color-inverse-error'],
        theme['--kui-color-inverse-surface'],
      ),
    ).toBeGreaterThanOrEqual(AA)
  })
})

// The values a theme gives the spacing steps, in pixels, in the scale's order.
function spacingOf(theme: Partial<Record<string, string>>): number[] {
  return SPACING.map((property) => Number.parseFloat(theme[property] ?? ''))
}

describe('the demo schemes', () => {
  it('are the seven both Storybooks render', () => {
    expect(Object.values(demoThemes).map(({ label }) => label)).toEqual([
      'Editorial',
      'Graphite',
      'Marquee',
      'Neon',
      'Nordic',
      'Poster',
      'Terminal',
    ])
  })

  // A dialog or a sheet lays the scrim over the page, which an opaque scrim
  // hides. Each scheme takes Kanso's, translucent black, at the strength
  // Kanso gives the scheme it is drawn in: 40% in light and 60% in dark.
  it("draw Kanso's translucent scrim for the scheme each is drawn in", () => {
    expect(
      Object.fromEntries(
        Object.entries(demoThemes).map(([name, { theme }]) => [
          name,
          theme['--kui-color-scrim'],
        ]),
      ),
    ).toEqual({
      editorial: light['--kui-color-scrim'],
      graphite: dark['--kui-color-scrim'],
      marquee: dark['--kui-color-scrim'],
      neon: dark['--kui-color-scrim'],
      nordic: light['--kui-color-scrim'],
      poster: light['--kui-color-scrim'],
      terminal: dark['--kui-color-scrim'],
    })
    expect(light['--kui-color-scrim']).toBe('rgba(0, 0, 0, 0.4)')
    expect(dark['--kui-color-scrim']).toBe('rgba(0, 0, 0, 0.6)')
  })
})

// The sample product colour is named for its colour, never after a product.
describe('the sample product colours', () => {
  it('are violet alone', () => {
    expect(
      Object.entries(demoProductThemes).map(([name, { label }]) => [
        name,
        label,
      ]),
    ).toEqual([['violet', 'Violet']])
  })
})

// Pairs Graphite, Marquee and Poster draw in colours they set themselves, at
// the least change of one colour of the pair, mixed away from the other, that
// reaches 4.55:1 at 8 bits a channel: Graphite's and Marquee's
// primary-container deepened, Poster's primary and secondary darkened.
describe.each([
  ['graphite', 'primary', 'primary-container', 4.562],
  ['marquee', 'primary', 'primary-container', 4.565],
  ['poster', 'primary', 'primary-container', 4.568],
  ['poster', 'secondary', 'secondary-container', 4.551],
] as const)('%s', (scheme, text, fill, ratio) => {
  it(`draws ${text} on ${fill} at ${ratio}:1`, () => {
    const colors: Readonly<Partial<Record<string, string>>> =
      demoThemes[scheme].theme

    expect(
      contrast(
        colors[`--kui-color-${text}`] ?? '',
        colors[`--kui-color-${fill}`] ?? '',
      ),
    ).toBeCloseTo(ratio, 3)
  })
})

describe.each(Object.entries(demoThemes))('the %s scheme', (_, { theme }) => {
  // A colour or a shadow a scheme leaves out falls back to the library's
  // default in the scheme around it, so the page would draw it in its light
  // value on a light device and its dark value on a dark one.
  it('states every colour and every shadow', () => {
    expect(THEMED.length).toBeGreaterThan(0)
    expect(THEMED.filter((property) => !(property in theme))).toEqual([])
  })

  // Kanso's text on Kanso's grounds, read off the scheme's own roles: what a
  // component that has moved to Kanso draws in this scheme.
  it.each(
    ['ink', 'ink-muted'].flatMap((text) =>
      ['paper', 'kanso-surface', 'surface-sunken', 'container'].map(
        (ground) => [text, ground] as const,
      ),
    ),
  )('draws Kanso %s on %s at AA', (text, ground) => {
    const colors: Readonly<Partial<Record<string, string>>> = theme
    const foreground = colors[`--kui-color-${text}`]
    const background = colors[`--kui-color-${ground}`]

    expect(foreground).toMatch(/^#[\da-f]{6}$/u)
    expect(background).toMatch(/^#[\da-f]{6}$/u)
    expect(contrast(foreground ?? '', background ?? '')).toBeGreaterThanOrEqual(
      AA,
    )
  })

  // Every pair Kanso's usage notes name, the ones defineProductTheme holds a
  // product to: each status colour as text on paper and kanso-surface among
  // them. The state layers' strengths are the same in both schemes, and the
  // scheme states every colour, so the light defaults fill in only those.
  it("clears every pair Kanso's usage notes name", () => {
    const colors = { ...light, ...theme }

    expect(kansoPairs.length).toBeGreaterThan(0)
    expect(
      kansoPairs
        .map(([foreground, ground, target]) => ({
          foreground,
          ground,
          ratio: ratioOf(colors, foreground, ground),
          target,
        }))
        .filter(({ ratio, target }) => ratio < target),
    ).toEqual([])
  })

  // The Material Design pairs today's components draw, the ones the base and
  // a product are held to as well: primary on primary-container and secondary
  // on secondary-container among them, in colours the scheme sets itself.
  it('clears every Material Design pair the components draw', () => {
    const colors = { ...light, ...theme }

    expect(rolePairs.length).toBeGreaterThan(0)
    expect(
      rolePairs
        .map(([foreground, ground, target]) => ({
          foreground,
          ground,
          ratio: ratioOf(colors, foreground, ground),
          target,
        }))
        .filter(({ ratio, target }) => ratio < target),
    ).toEqual([])
  })

  it('draws its inverse error at AA on its inverse surface', () => {
    const error = theme['--kui-color-inverse-error']
    const surface = theme['--kui-color-inverse-surface']

    expect(error).toMatch(/^#[\da-f]{6}$/u)
    expect(surface).toMatch(/^#[\da-f]{6}$/u)
    expect(contrast(error ?? '', surface ?? '')).toBeGreaterThanOrEqual(AA)
  })

  // A scheme restates the spacing scale at its own sizes, so it states the
  // steps between steps too, and keeps them in order: left out, 6px and
  // 20px would sit inside a scale whose steps either side had moved.
  it('states every spacing step, each larger than the last', () => {
    const steps = spacingOf(theme)

    expect(steps.every((step) => Number.isFinite(step))).toBe(true)
    expect(
      steps.every(
        (step, index) => index === 0 || step > (steps[index - 1] ?? 0),
      ),
    ).toBe(true)
  })

  // A property tokens.css does not declare is read by nothing, so a misspelt
  // key would leave its role at the default with nothing on screen to say so.
  it('sets only properties tokens.css declares', () => {
    expect(
      Object.keys(theme).filter((property) => !(property in light)),
    ).toEqual([])
  })
})
