import { describe, expect, it } from 'vitest'

import { kansoAsRole, kansoFromDefault, kansoFromRole } from '../kanso-roles.ts'
import { daily, dark, light } from './defaults.ts'
import source from './design.tokens.json' with { type: 'json' }

// WCAG 2's bars: text and the glyphs that carry meaning, and everything else
// that has to be seen, such as a control's boundary or the focus ring.
const TEXT = 4.5
const NON_TEXT = 3

type Rgba = readonly [red: number, green: number, blue: number, alpha: number]
type Scheme = Readonly<Partial<Record<string, string>>>

// Kanso's colours, by their names in its design system. Its `surface` is
// `kanso-surface` here, since Material Design's `surface` role holds the name.
const KANSO = [
  'paper',
  'kanso-surface',
  'surface-sunken',
  'container',
  'divider',
  'outline',
  'ink',
  'on-ink',
  'ink-muted',
  'accent',
  'on-accent',
  'accent-soft',
  'on-accent-soft',
  'accent-on-ink',
  'spotlight',
  'on-spotlight',
  'on-spotlight-muted',
  'spotlight-button',
  'on-spotlight-button',
  'spotlight-tonal',
  'spotlight-line',
  'positive',
  'positive-soft',
  'on-positive-soft',
  'caution',
  'caution-soft',
  'on-caution-soft',
  'caution-stripe',
  'negative',
  'negative-soft',
  'on-negative-soft',
  'critical',
  'on-critical',
  'critical-soft',
  'on-critical-soft',
  'focus-ring',
  'scrim',
]

// The Material Design role each colour components read today takes, as the
// Kanso token it aliases in the same scheme. AGENTS.md carries the same table.
const REMAP: Readonly<Record<string, string>> = {
  background: 'paper',
  error: 'critical',
  'error-container': 'critical-soft',
  'inverse-on-surface': 'on-ink',
  'inverse-primary': 'accent-on-ink',
  'inverse-surface': 'ink',
  'negative-container': 'negative-soft',
  'on-background': 'ink',
  'on-error': 'on-critical',
  'on-error-container': 'on-critical-soft',
  'on-negative': 'paper',
  'on-negative-container': 'on-negative-soft',
  'on-positive': 'paper',
  'on-positive-container': 'on-positive-soft',
  'on-primary': 'on-accent',
  'on-primary-container': 'on-accent-soft',
  'on-primary-fixed': 'on-accent-soft',
  'on-primary-fixed-variant': 'on-accent-soft',
  'on-secondary': 'on-ink',
  'on-secondary-container': 'ink',
  'on-secondary-fixed': 'on-accent-soft',
  'on-secondary-fixed-variant': 'on-accent-soft',
  'on-surface': 'ink',
  'on-surface-variant': 'ink-muted',
  'on-tertiary': 'on-accent-soft',
  'on-tertiary-container': 'on-accent-soft',
  'on-tertiary-fixed': 'on-accent-soft',
  'on-tertiary-fixed-variant': 'on-accent-soft',
  'outline-variant': 'divider',
  'positive-container': 'positive-soft',
  primary: 'accent',
  'primary-container': 'accent-soft',
  'primary-fixed': 'accent-soft',
  'primary-fixed-dim': 'accent-soft',
  secondary: 'ink',
  'secondary-container': 'container',
  'secondary-fixed': 'accent-soft',
  'secondary-fixed-dim': 'accent-soft',
  surface: 'paper',
  'surface-bright': 'kanso-surface',
  'surface-container': 'kanso-surface',
  'surface-container-high': 'kanso-surface',
  'surface-container-highest': 'surface-sunken',
  'surface-container-low': 'kanso-surface',
  'surface-container-lowest': 'kanso-surface',
  'surface-dim': 'paper',
  'surface-tint': 'accent',
  'surface-variant': 'surface-sunken',
  tertiary: 'accent-soft',
  'tertiary-container': 'accent-soft',
  'tertiary-fixed': 'accent-soft',
  'tertiary-fixed-dim': 'accent-soft',
}

// The pairs Kanso's usage notes name, as [foreground, ground, bar]. A ground
// written as `a over b` is the translucent `a` painted on `b`.
const GROUNDS = ['paper', 'kanso-surface', 'surface-sunken', 'container']
const PAIRS: readonly (readonly [string, string, number])[] = [
  ...GROUNDS.flatMap((ground) => [
    ['ink', ground, TEXT] as const,
    ['ink-muted', ground, TEXT] as const,
  ]),
  ['on-ink', 'ink', TEXT],
  ['accent', 'paper', TEXT],
  ['accent', 'kanso-surface', TEXT],
  ['on-accent', 'accent', TEXT],
  ['on-accent-soft', 'accent-soft', TEXT],
  ['accent-on-ink', 'ink', TEXT],
  ['on-spotlight', 'spotlight', TEXT],
  ['on-spotlight-muted', 'spotlight', TEXT],
  ['on-spotlight', 'spotlight-tonal over spotlight', TEXT],
  ['on-spotlight-button', 'spotlight-button', TEXT],
  ['spotlight-line', 'spotlight', NON_TEXT],
  ['positive', 'paper', TEXT],
  ['positive', 'kanso-surface', TEXT],
  ['on-positive-soft', 'positive-soft', TEXT],
  ['caution', 'paper', TEXT],
  ['caution', 'kanso-surface', TEXT],
  ['caution', 'caution-soft', NON_TEXT],
  ['on-caution-soft', 'caution-soft', TEXT],
  ['negative', 'paper', TEXT],
  ['negative', 'kanso-surface', TEXT],
  ['on-negative-soft', 'negative-soft', TEXT],
  ['critical', 'paper', TEXT],
  ['critical', 'kanso-surface', TEXT],
  ['on-critical', 'critical', TEXT],
  ['on-critical-soft', 'critical-soft', TEXT],
  ['outline', 'paper', NON_TEXT],
  ['outline', 'kanso-surface', NON_TEXT],
  ['focus-ring', 'paper', NON_TEXT],
]

// The Material Design pairs today's components draw, read off kanso-ui's and
// react-native-kanso-ui's stylesheets: text and icons on the grounds and fills
// they sit on, and the boundaries and indicators that have to be seen. The
// roles take Kanso's values, so these are what a component renders in until
// it moves to Kanso's own tokens.
const ROLE_GROUNDS = [
  'surface',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'surface-variant',
]
const FILLS = [
  'primary',
  'primary-container',
  'secondary',
  'secondary-container',
  'tertiary',
  'tertiary-container',
  'error',
  'error-container',
  'positive',
  'positive-container',
  'negative',
  'negative-container',
]
const onOf = (fill: string) => `on-${fill}`
const ROLE_PAIRS: readonly (readonly [string, string, number])[] = [
  ...ROLE_GROUNDS.flatMap((ground) => [
    ['on-surface', ground, TEXT] as const,
    ['on-surface-variant', ground, TEXT] as const,
    // A field's resting boundary, a switch's off handle, a checkbox's box.
    ['outline', ground, NON_TEXT] as const,
  ]),
  ...FILLS.map((fill) => [onOf(fill), fill, TEXT] as const),
  ['inverse-on-surface', 'inverse-surface', TEXT],
  ['inverse-primary', 'inverse-surface', TEXT],
  ['inverse-error', 'inverse-surface', TEXT],
  // Text buttons, links and a selected item's label.
  ['primary', 'surface', TEXT],
  ['primary', 'surface-container-low', TEXT],
  ['primary', 'surface-container-highest', TEXT],
  ['primary', 'primary-container', TEXT],
  ['secondary', 'secondary-container', TEXT],
  // Supporting text under an invalid field, filled or outlined.
  ['error', 'surface', TEXT],
  ['error', 'surface-container-highest', TEXT],
  ['positive', 'surface', TEXT],
  ['negative', 'surface', TEXT],
  // The focus ring kanso-ui draws in secondary.
  ['secondary', 'surface', NON_TEXT],
]

function contrast(first: Rgba, second: Rgba): number {
  const [lighter = 0, darker = 0] = [
    luminance(first),
    luminance(second),
  ].toSorted((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

// WCAG 2's relative luminance.
function luminance([red, green, blue]: Rgba): number {
  const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
    const value = channel / 255
    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// A colour painted over an opaque ground, as the eye sees it.
function over(color: string, ground: Rgba): Rgba {
  const [red, green, blue, alpha] = parse(color)
  const mix = (top: number, bottom: number) =>
    top * alpha + bottom * (1 - alpha)
  return [mix(red, ground[0]), mix(green, ground[1]), mix(blue, ground[2]), 1]
}

// A `#rrggbb` or `rgba()` colour as its channels, 0 to 255, and its alpha.
function parse(color: string): Rgba {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu.exec(color)
  if (hex) {
    const [, red = '', green = '', blue = ''] = hex
    return [
      Number.parseInt(red, 16),
      Number.parseInt(green, 16),
      Number.parseInt(blue, 16),
      1,
    ]
  }
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/u.exec(color)
  if (rgba) {
    const [, red = '', green = '', blue = '', alpha = ''] = rgba
    return [Number(red), Number(green), Number(blue), Number(alpha)]
  }
  throw new Error(`not a colour this test reads: ${color}`)
}

/** A pair's ratio in a scheme, its ground resolved first. */
function ratioOf(scheme: Scheme, foreground: string, ground: string): number {
  const colorOf = (name: string): string => {
    const value = scheme[`--kui-color-${name}`]
    if (value === undefined) throw new Error(`no colour ${name}`)
    return value
  }
  const [top = '', under = top] = ground.split(' over ')
  const base = parse(colorOf(under))
  const grounded = top === under ? base : over(colorOf(top), base)
  return contrast(over(colorOf(foreground), grounded), grounded)
}

describe('contrast', () => {
  it('reads 21:1 for black on white, and paints a translucent colour first', () => {
    expect(contrast(parse('#000000'), parse('#ffffff'))).toBeCloseTo(21)
    expect(
      contrast(over('rgba(0, 0, 0, 0)', parse('#ffffff')), parse('#ffffff')),
    ).toBe(1)
  })
})

describe.each([
  ['the light base', light],
  ['the dark base', dark],
  ["Daily's light theme", daily.light],
  ["Daily's dark theme", daily.dark],
])('%s', (_, scheme: Scheme) => {
  it.each(PAIRS)(
    'draws %s on %s at %d:1 or more',
    (foreground, ground, bar) => {
      expect(ratioOf(scheme, foreground, ground)).toBeGreaterThanOrEqual(bar)
    },
  )

  it.each(ROLE_PAIRS)(
    'draws the role %s on %s at %d:1 or more',
    (foreground, ground, bar) => {
      expect(ratioOf(scheme, foreground, ground)).toBeGreaterThanOrEqual(bar)
    },
  )
})

// The demo schemes read each Kanso colour off a Material Design role, the
// remap backwards: a Kanso colour taken from a role the remap sends elsewhere
// would draw a demo scheme's component in the wrong colour.
describe('the roles the demo schemes read Kanso off', () => {
  it('are the remap, read backwards', () => {
    expect(
      Object.entries(kansoFromRole).filter(
        ([kanso, role]) => REMAP[role] !== kanso,
      ),
    ).toEqual([])
  })

  it('cover every Kanso colour a role does not share a name with', () => {
    // The names a Material Design role holds already, at Kanso's value.
    const shared = new Set(['negative', 'outline', 'positive', 'scrim'])
    const covered = [
      ...Object.keys(kansoFromRole),
      ...Object.keys(kansoAsRole),
      ...kansoFromDefault,
    ]

    expect(covered.toSorted()).toEqual(
      KANSO.filter((name) => !shared.has(name)).toSorted(),
    )
  })
})

// A token file key as the name its property takes: `onAccentSoft` is
// `on-accent-soft`, and Kanso's `surface`, `kansoSurface`, is `kanso-surface`.
function nameOf(key: string): string {
  return key.replaceAll(/[A-Z]/gu, (m) => `-${m.toLowerCase()}`)
}

// The roles kanso-ui and react-native-kanso-ui read keep their names and take
// Kanso's values: each aliases a Kanso token in its own scheme, so a value
// changed there reaches every role that reads it.
describe('the default theme', () => {
  it.each(['light', 'dark'] as const)(
    'has a Kanso value for every colour in %s',
    (theme) => {
      const values = Object.fromEntries(
        Object.entries(source.semantic[theme]).map(([key, token]) => [
          nameOf(key),
          token.$value,
        ]),
      )
      const aliases = Object.fromEntries(
        Object.entries(values).flatMap(([key, value]) => {
          const match = new RegExp(
            String.raw`^\{semantic\.${theme}\.(\w+)\}$`,
            'u',
          ).exec(value)
          return match?.[1] === undefined || KANSO.includes(key)
            ? []
            : [[key, nameOf(match[1])]]
        }),
      )
      const other = theme === 'light' ? 'dark' : 'light'

      expect(
        Object.keys(values)
          .filter((key) => !KANSO.includes(key))
          .toSorted(),
      ).toEqual([...Object.keys(REMAP), 'inverse-error', 'shadow'].toSorted())
      expect(aliases).toEqual(REMAP)
      expect(values['inverse-error']).toBe(`{semantic.${other}.critical}`)
      expect(KANSO.filter((key) => !(key in values))).toEqual([])
    },
  )

  it.each([
    ['light', light],
    ['dark', dark],
  ] as const)(
    'draws every role in %s at the value of its Kanso token',
    (_, scheme: Scheme) => {
      const roles = Object.entries(REMAP)

      expect(
        Object.fromEntries(
          roles.map(([role]) => [role, scheme[`--kui-color-${role}`]]),
        ),
      ).toEqual(
        Object.fromEntries(
          roles.map(([role, token]) => [role, scheme[`--kui-color-${token}`]]),
        ),
      )
    },
  )

  // `shadow`, the colour elevation is drawn in, has no Kanso token of its own:
  // it is black, the colour of every layer of Kanso's shadows.
  it('draws its shadows in black, the shadow colour', () => {
    const layers = Object.values(source.shadow.kanso).flatMap((scheme) =>
      Object.values(scheme).flatMap((token) => token.$value),
    )

    expect(layers.length).toBeGreaterThan(0)
    expect(
      layers.filter((layer) => !layer.color.startsWith('rgba(0, 0, 0,')),
    ).toEqual([])
    expect([light['--kui-color-shadow'], dark['--kui-color-shadow']]).toEqual([
      '#000000',
      '#000000',
    ])
  })
})
