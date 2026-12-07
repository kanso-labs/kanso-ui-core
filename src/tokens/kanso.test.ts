import { describe, expect, it } from 'vitest'

import type { SchemeColors } from '../contrast.ts'

import {
  contrast,
  kansoPairs,
  over,
  parseColor,
  ratioOf,
  rolePairs,
} from '../contrast.ts'
import {
  kansoAsRole,
  kansoDerived,
  kansoFromDefault,
  kansoFromRole,
} from '../kanso-roles.ts'
import { demoProductThemes } from '../themes.ts'
import { dark, light } from './defaults.ts'
import source from './design.tokens.json' with { type: 'json' }

type Scheme = SchemeColors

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
  // Kanso's `--k-ring`, the ground its avatar stack rings each avatar in,
  // `paper` unless a ground sets it: a badge's mark wears the same ring.
  'ring',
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

// The pairs are src/contrast.ts's: those Kanso's usage notes name, and the
// Material Design pairs kanso-ui's and react-native-kanso-ui's stylesheets
// draw today. defineProductTheme holds a product's colours to the same ones.
const { violet } = demoProductThemes

describe('contrast', () => {
  it('reads 21:1 for black on white, and paints a translucent colour first', () => {
    expect(contrast(parseColor('#000000'), parseColor('#ffffff'))).toBeCloseTo(
      21,
    )
    expect(
      contrast(
        over('rgba(0, 0, 0, 0)', parseColor('#ffffff')),
        parseColor('#ffffff'),
      ),
    ).toBe(1)
  })

  it('reads only #rrggbb and rgba() colours', () => {
    expect(parseColor('rgba(255, 255, 255, 0.8)')).toEqual([255, 255, 255, 0.8])
    for (const value of ['red', '#fff', 'rgba(256, 0, 0, 1)', 'rgb(0, 0, 0)']) {
      expect(() => parseColor(value)).toThrow(TypeError)
    }
  })
})

describe.each([
  ['the light base', light],
  ['the dark base', dark],
])('%s', (_, scheme: Scheme) => {
  it.each(kansoPairs)(
    'draws %s on %s at %d:1 or more',
    (foreground, ground, bar) => {
      expect(ratioOf(scheme, foreground, ground)).toBeGreaterThanOrEqual(bar)
    },
  )

  it.each(rolePairs)(
    'draws the role %s on %s at %d:1 or more',
    (foreground, ground, bar) => {
      expect(ratioOf(scheme, foreground, ground)).toBeGreaterThanOrEqual(bar)
    },
  )
})

// defineProductTheme refuses a palette with these same pairs and ratioOf, so a
// product theme cannot be the proof that ratioOf measures right. These are
// the violet sample's ratios worked out by hand, apart from this code, from
// WCAG 2's luminance, each translucent layer painted over its ground first
// and rounded to 8 bits a channel, as the screen draws it. Its tonal fill is
// the one defineProductTheme works out, #7951a9.
describe('the ratios of the violet sample, worked out by hand', () => {
  it.each([
    ['light', 'on-accent', 'accent', 7.38],
    ['light', 'on-spotlight', 'spotlight-tonal over spotlight', 5.894],
    [
      'light',
      'on-spotlight',
      'on-spotlight at pressed over spotlight-tonal over spotlight',
      4.55,
    ],
    ['light', 'on-spotlight-muted', 'spotlight', 5.393],
    ['light', 'spotlight-line', 'spotlight', 3.77],
    ['dark', 'accent', 'paper', 9.92],
    ['dark', 'accent-on-ink', 'ink', 6.25],
    ['dark', 'spotlight-line', 'spotlight', 4.605],
  ] as const)(
    'reads %s %s on %s at %d:1',
    (scheme, foreground, ground, ratio) => {
      expect(
        ratioOf(violet.productTheme[scheme], foreground, ground),
      ).toBeCloseTo(ratio, 2)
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
      ...kansoDerived,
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
