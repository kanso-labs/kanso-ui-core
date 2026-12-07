import { describe, expect, it } from 'vitest'

import type { KuiTheme, ProductColors, ProductPalette } from './index.ts'

import { tonalFill } from './contrast.ts'
import {
  defineProductTheme,
  productRoles,
  ProductThemeError,
} from './product-theme.ts'
import { demoProductThemes } from './themes.ts'
import { dark, light, productFollowers } from './tokens/defaults.ts'
import source from './tokens/design.tokens.json' with { type: 'json' }

const { palette } = demoProductThemes.violet.productTheme
const SCHEMES = ['light', 'dark'] as const
const DEFAULTS = { dark, light }

/** The base's own product roles in one scheme: ink and its neutrals. */
function neutral(map: Required<KuiTheme>): ProductColors {
  return {
    accent: map['--kui-color-accent'],
    accentOnInk: map['--kui-color-accent-on-ink'],
    accentSoft: map['--kui-color-accent-soft'],
    onAccent: map['--kui-color-on-accent'],
    onAccentSoft: map['--kui-color-on-accent-soft'],
    onSpotlight: map['--kui-color-on-spotlight'],
    onSpotlightButton: map['--kui-color-on-spotlight-button'],
    onSpotlightMuted: map['--kui-color-on-spotlight-muted'],
    ring: map['--kui-color-ring'],
    spotlight: map['--kui-color-spotlight'],
    spotlightButton: map['--kui-color-spotlight-button'],
    spotlightLine: map['--kui-color-spotlight-line'],
    spotlightTonal: map['--kui-color-spotlight-tonal'],
  }
}

/** What a call throws, or undefined. */
function thrown(call: () => unknown): unknown {
  try {
    call()
  } catch (error) {
    return error
  }
  return undefined
}

/** A theme read by any property name. */
function valueOf(map: KuiTheme, property: string): string | undefined {
  const view: Readonly<Partial<Record<string, string>>> = map
  return view[property]
}

/**
 * The sample's palette with one scheme's colours changed, as JavaScript, which
 * the type does not hold, could write it: what defineProductTheme checks at run
 * time.
 */
function withColors(
  scheme: 'dark' | 'light',
  colors: Readonly<Record<string, unknown>>,
): ProductPalette {
  return { ...palette, [scheme]: { ...palette[scheme], ...colors } }
}

describe('the product roles', () => {
  it("are the accent and the spotlight, each with what is drawn on it, and a badge's ring", () => {
    expect(productRoles).toEqual([
      'accent',
      'onAccent',
      'accentSoft',
      'onAccentSoft',
      'accentOnInk',
      'spotlight',
      'onSpotlight',
      'onSpotlightMuted',
      'spotlightButton',
      'onSpotlightButton',
      'spotlightTonal',
      'spotlightLine',
      'ring',
    ])
    for (const role of productRoles) {
      expect(source.semantic.light).toHaveProperty(role)
      expect(source.semantic.dark).toHaveProperty(role)
    }
  })

  it('carry every Material Design role that aliases one of them', () => {
    for (const scheme of SCHEMES) {
      expect(productFollowers[scheme]).toMatchObject({
        '--kui-color-accent': [scheme, 'accent'],
        '--kui-color-focus-ring': [scheme, 'accent'],
        '--kui-color-inverse-primary': [scheme, 'accentOnInk'],
        '--kui-color-on-primary': [scheme, 'onAccent'],
        '--kui-color-on-primary-container': [scheme, 'onAccentSoft'],
        '--kui-color-on-tertiary': [scheme, 'onAccentSoft'],
        '--kui-color-primary': [scheme, 'accent'],
        '--kui-color-primary-container': [scheme, 'accentSoft'],
        '--kui-color-surface-tint': [scheme, 'accent'],
        '--kui-color-tertiary': [scheme, 'accentSoft'],
      })
      // The neutrals the base fills the roles from stay the base's.
      expect(Object.keys(productFollowers[scheme])).not.toContain(
        '--kui-color-ink',
      )
      expect(Object.keys(productFollowers[scheme])).not.toContain(
        '--kui-color-secondary',
      )
    }
  })
})

describe('defineProductTheme', () => {
  const theme = defineProductTheme(palette)

  it("puts the product's colours over the defaults, in each scheme", () => {
    expect(theme.light).toEqual({ ...light, ...theme.changes.light })
    expect(theme.dark).toEqual({ ...dark, ...theme.changes.dark })
    for (const scheme of SCHEMES) {
      const followers = Object.entries(productFollowers[scheme])

      expect(followers.length).toBeGreaterThan(0)
      expect(
        followers.filter(
          ([property, [from, role]]) =>
            valueOf(theme[scheme], property) !==
            (palette[from][role] ??
              (role === 'ring'
                ? DEFAULTS[from]['--kui-color-paper']
                : theme[from]['--kui-color-spotlight-tonal'])),
        ),
      ).toEqual([])
    }
  })

  it('works out the tonal fill a palette leaves out, from the spotlight and its label', () => {
    expect(palette.light.spotlightTonal).toBeUndefined()
    expect(palette.dark.spotlightTonal).toBeUndefined()
    for (const scheme of SCHEMES) {
      const { onSpotlight, spotlight } = palette[scheme]

      expect(theme[scheme]['--kui-color-spotlight-tonal']).toBe(
        tonalFill(spotlight, onSpotlight, 0.12),
      )
    }
    expect(theme.light['--kui-color-spotlight-tonal']).toBe('#7951a9')
    expect(theme.dark['--kui-color-spotlight-tonal']).toBe('#705299')
  })

  it('keeps a tonal fill the palette sets', () => {
    const own = defineProductTheme(
      withColors('light', { spotlightTonal: '#7249a5' }),
    )

    expect(own.light['--kui-color-spotlight-tonal']).toBe('#7249a5')
    expect(own.dark['--kui-color-spotlight-tonal']).toBe('#705299')
  })

  it('rejects a tonal fill whose label misses 4.5:1 under the state layers', () => {
    const error = thrown(() =>
      defineProductTheme(
        withColors('light', { spotlightTonal: 'rgba(255, 255, 255, 0.16)' }),
      ),
    )
    if (!(error instanceof ProductThemeError)) throw error

    expect(
      error.failures.map(({ foreground, ground, scheme }) => [
        scheme,
        foreground,
        ground,
      ]),
    ).toEqual([
      [
        'light',
        'on-spotlight',
        'on-spotlight at hover over spotlight-tonal over spotlight',
      ],
      [
        'light',
        'on-spotlight',
        'on-spotlight at pressed over spotlight-tonal over spotlight',
      ],
    ])
  })

  it("rejects an accent-on-ink that clears 4.5:1 on ink but not under a snackbar action's pressed layer", () => {
    // #7a4bb0 is 5.14:1 on dark ink at rest and 4.38:1 under the 12% layer.
    const error = thrown(() =>
      defineProductTheme(withColors('dark', { accentOnInk: '#7a4bb0' })),
    )
    if (!(error instanceof ProductThemeError)) throw error

    expect(
      error.failures.map(({ foreground, ground, scheme }) => [
        scheme,
        foreground,
        ground,
      ]),
    ).toEqual([['dark', 'accent-on-ink', 'accent-on-ink at pressed over ink']])
  })

  it('moves the accent and every role that reads it', () => {
    for (const scheme of SCHEMES) {
      const { accent } = palette[scheme]

      expect(accent).not.toBe(
        (scheme === 'dark' ? dark : light)['--kui-color-accent'],
      )
      expect(theme[scheme]['--kui-color-accent']).toBe(accent)
      expect(theme[scheme]['--kui-color-primary']).toBe(accent)
      expect(theme[scheme]['--kui-color-focus-ring']).toBe(accent)
    }
  })

  it('lists as changes every colour that follows a product role, the same ones in both schemes', () => {
    const names = Object.keys(theme.changes.light)
    // The sample sets no ring, which a container sets rather than a product.
    const followers = new Set(
      SCHEMES.flatMap((scheme) => Object.keys(productFollowers[scheme])),
    )
    followers.delete('--kui-color-ring')

    expect(names.toSorted()).toEqual([...followers].toSorted())
    expect(Object.keys(theme.changes.dark)).toEqual(names)
    expect(names.filter((name) => !name.startsWith('--kui-color-'))).toEqual([])
    for (const scheme of SCHEMES) {
      expect(
        names.filter(
          (name) =>
            valueOf(theme.changes[scheme], name) !==
            valueOf(theme[scheme], name),
        ),
      ).toEqual([])
    }
  })

  it('lists a colour the product leaves at its default, so a scope replaces the product around it', () => {
    // A second product, differing from the sample only in a role the sample
    // leaves at the base's value.
    const outer = defineProductTheme({
      ...palette,
      light: { ...palette.light, spotlightButton: '#f3ecfb' },
    })
    const button = '--kui-color-spotlight-button'

    expect(palette.light.spotlightButton).toBe(light[button])
    expect(outer.light[button]).not.toBe(light[button])
    for (const scheme of SCHEMES) {
      // The sample declared inside the other, over what the other resolves to.
      const nested = { ...outer[scheme], ...theme.changes[scheme] }

      expect(nested).toEqual(theme[scheme])
    }
  })

  it("draws a badge's ring in paper for a palette that leaves it out, and leaves it out of changes", () => {
    expect(palette.light.ring).toBeUndefined()
    expect(palette.dark.ring).toBeUndefined()
    for (const scheme of SCHEMES) {
      expect(theme[scheme]['--kui-color-ring']).toBe(
        DEFAULTS[scheme]['--kui-color-paper'],
      )
      expect(theme.changes[scheme]).not.toHaveProperty('--kui-color-ring')
    }
  })

  it('keeps the ring a container sets around a product scope that names none', () => {
    const card = '#f2f2f2'

    for (const scheme of SCHEMES) {
      const inside = {
        ...DEFAULTS[scheme],
        '--kui-color-ring': card,
        ...theme.changes[scheme],
      }

      expect(inside['--kui-color-ring']).toBe(card)
    }
  })

  it('keeps a ring the palette sets, and lists it as a change in both schemes', () => {
    const ringed = defineProductTheme(withColors('light', { ring: '#f3ecfb' }))

    expect(ringed.light['--kui-color-ring']).toBe('#f3ecfb')
    expect(ringed.dark['--kui-color-ring']).toBe(dark['--kui-color-paper'])
    expect(ringed.changes.light['--kui-color-ring']).toBe('#f3ecfb')
    expect(ringed.changes.dark['--kui-color-ring']).toBe(
      dark['--kui-color-paper'],
    )
    // Nothing else moves with it.
    expect({
      ...ringed.light,
      '--kui-color-ring': theme.light['--kui-color-ring'],
    }).toEqual(theme.light)
  })

  it("rejects a ring a badge's ink mark cannot be seen against", () => {
    const error = thrown(() =>
      defineProductTheme(withColors('light', { ring: '#4a4a4a' })),
    )
    if (!(error instanceof ProductThemeError)) throw error

    expect(
      error.failures.map(({ foreground, ground, scheme, target }) => [
        scheme,
        foreground,
        ground,
        target,
      ]),
    ).toEqual([['light', 'ink', 'ring', 3]])
  })

  it('keeps a frozen copy of the palette it was built from', () => {
    expect(theme.palette).toEqual(palette)
    expect(Object.isFrozen(theme.palette.light)).toBe(true)
    expect(Object.isFrozen(theme.light)).toBe(true)
  })

  it('takes the base itself, which clears every target, and moves nothing', () => {
    const base = defineProductTheme({
      dark: neutral(dark),
      light: neutral(light),
    })

    expect(base.light).toEqual(light)
    expect(base.dark).toEqual(dark)
    expect({ ...light, ...base.changes.light }).toEqual(light)
    expect({ ...dark, ...base.changes.dark }).toEqual(dark)
  })

  it('rejects a palette below a contrast target, naming every pair it misses', () => {
    const error = thrown(() =>
      defineProductTheme(withColors('dark', { onAccent: '#9a80c0' })),
    )
    if (!(error instanceof ProductThemeError)) throw error

    expect(
      error.failures.map(({ foreground, ground, scheme, target }) => [
        scheme,
        foreground,
        ground,
        target,
      ]),
    ).toEqual([
      ['dark', 'on-accent', 'accent', 4.5],
      ['dark', 'on-primary', 'primary', 4.5],
    ])
    expect(error.failures.filter(({ ratio }) => ratio >= 4.5)).toEqual([])
    expect(error.message).toContain('dark: on-accent on accent at')
  })

  it('rejects a spotlight line that cannot be seen', () => {
    expect(() =>
      defineProductTheme(
        withColors('light', { spotlightLine: 'rgba(255, 255, 255, 0.2)' }),
      ),
    ).toThrow(/light: spotlight-line on spotlight at [\d.]+:1, below 3:1/u)
  })

  it('rejects a palette missing a scheme, a role, naming one it lacks, or holding a value it cannot read', () => {
    for (const scheme of SCHEMES) {
      for (const missing of [undefined, null, 'violet']) {
        const without: ProductPalette = { ...palette, [scheme]: missing }

        expect(() => defineProductTheme(without)).toThrow(
          new TypeError(`the palette has no ${scheme} colours`),
        )
      }
    }
    expect(() =>
      defineProductTheme(withColors('light', { accent: undefined })),
    ).toThrow(/light\.accent takes a #rrggbb or rgba\(\) colour/u)
    expect(() =>
      defineProductTheme(withColors('dark', { primary: '#000000' })),
    ).toThrow(/dark has no product role primary/u)
    expect(() =>
      defineProductTheme(withColors('light', { accent: 'indigo' })),
    ).toThrow(TypeError)
    expect(() =>
      defineProductTheme(withColors('dark', { spotlightTonal: 'indigo' })),
    ).toThrow(/dark\.spotlightTonal takes a #rrggbb or rgba\(\) colour/u)
    expect(() =>
      defineProductTheme(withColors('light', { ring: 'white' })),
    ).toThrow(/light\.ring takes a #rrggbb or rgba\(\) colour/u)
  })
})
