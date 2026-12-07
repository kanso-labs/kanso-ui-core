import type { KuiTheme, ProductRole } from './tokens/defaults.ts'

import {
  isColor,
  kansoPairs,
  ratioOf,
  rolePairs,
  tonalFill,
} from './contrast.ts'
import {
  dark,
  light,
  productFollowers,
  productRoles,
} from './tokens/defaults.ts'

// A product's own colour. Kanso's brand is ink and paper with no colour of its
// own, so the base fills the product roles from the neutrals, and a product
// brings its own for them: the accent and the spotlight, each with what is
// drawn on it, in light and in dark. The palette stays in the product's own
// package as data; defineProductTheme turns it into the maps both libraries'
// `ThemeScope` is to take, and refuses one that misses Kanso's contrast targets.
// The spotlight's tonal fill may be left out: it is then worked out from the
// spotlight and its content colour, as the demo schemes' is. So may the ring
// round a badge's mark, which is then paper, as the base's is: the ring is the
// ground a mark sits on, which a container that hosts one sets to its own
// fill, so a theme that names none leaves that to the container. It is in
// `changes` only for a palette that sets it, so a product scope inside a
// container keeps the ring the container set.

/** A pair a product's colours draw below its target. */
type ContrastFailure = {
  /** The colour drawn, by its name without `--kui-color-`, such as `on-accent`. */
  readonly foreground: string
  /**
   * The colour the foreground is drawn on: `a over b` for a translucent `a`
   * painted on `b`, and `a at pressed` for `a` at the strength of Kanso's
   * pressed state layer, as a control's hover and pressed states are drawn.
   */
  readonly ground: string
  /** The ratio it is drawn at. */
  readonly ratio: number
  /** The scheme the pair is drawn in. */
  readonly scheme: Scheme
  /** WCAG 2's bar: 4.5 for text, 3 for everything else. */
  readonly target: number
}

/** The product roles a palette may leave for defineProductTheme to fill. */
type OptionalRole = 'ring' | 'spotlightTonal'

/**
 * One scheme's product colours: a `#rrggbb` or `rgba()` value for every role.
 * `spotlightTonal` may be left out, and is then as much of `onSpotlight` mixed
 * into `spotlight`, up to Kanso's 16%, as keeps `onSpotlight` at 4.5:1 on it
 * under the pressed state layer. `ring`, the ring round a badge's mark, may be
 * left out too, and is then `paper`.
 */
type ProductColors = {
  readonly [Role in Exclude<ProductRole, OptionalRole>]: string
} & { readonly [Role in OptionalRole]?: string }

/** A product's colours in each scheme: what a product keeps as data. */
type ProductPalette = {
  readonly dark: ProductColors
  readonly light: ProductColors
}

/** A product's theme, as {@link defineProductTheme} builds it. */
type ProductTheme = {
  /**
   * Every colour that follows a product role, with the same properties in both
   * schemes, each at its value in that scheme. It lists a colour the product
   * leaves at its default too, so a scope declaring it replaces whatever
   * product is set around it rather than only the colours this one moves.
   * The ring is listed only when the palette sets it, since a container, not
   * a product, sets the ring for the marks inside it.
   */
  readonly changes: { readonly dark: KuiTheme; readonly light: KuiTheme }
  /** Every property at its value in the dark scheme, the product's colours in. */
  readonly dark: Required<KuiTheme>
  /** Every property at its value in the light scheme, the product's colours in. */
  readonly light: Required<KuiTheme>
  /** The palette the theme was built from. */
  readonly palette: ProductPalette
}

/** A colour scheme, as a product's palette and theme are keyed by it. */
type Scheme = 'dark' | 'light'

/** Thrown by {@link defineProductTheme} for a palette below a contrast target. */
class ProductThemeError extends Error {
  /** Every pair below its target, in light and then in dark. */
  readonly failures: readonly ContrastFailure[]

  constructor(failures: readonly ContrastFailure[]) {
    super(
      [
        'The product colours miss these contrast targets:',
        ...failures.map(
          ({ foreground, ground, ratio, scheme, target }) =>
            `  ${scheme}: ${foreground} on ${ground} at ${ratio.toFixed(2)}:1, below ${target}:1`,
        ),
      ].join('\n'),
    )
    this.name = 'ProductThemeError'
    this.failures = failures
  }
}

const DEFAULTS: Readonly<Record<Scheme, Required<KuiTheme>>> = { dark, light }

/** A theme read by any property name, as the contrast pairs name them. */
function read(map: KuiTheme): Readonly<Partial<Record<string, string>>> {
  return map
}
const SCHEMES: readonly Scheme[] = ['light', 'dark']
const OPTIONAL_ROLES: readonly string[] = [
  'ring',
  'spotlightTonal',
] satisfies readonly OptionalRole[]

/**
 * Builds a product's theme from its colours: every colour that follows a
 * product role takes the product's value of it, `primary`, `focus-ring` and
 * the other Material Design roles that alias the accent included, and
 * everything else keeps its default.
 *
 * A palette that leaves out `spotlightTonal` has it worked out: as much of
 * `onSpotlight` mixed into `spotlight`, up to Kanso's 16%, as keeps
 * `onSpotlight` at 4.5:1 on it under the pressed state layer. One that leaves
 * out `ring` draws a badge's ring in `paper`, as the base does, and leaves it
 * out of `changes`, so the ring a container sets around the scope stays.
 *
 * The colours are held to Kanso's contrast targets, WCAG 2's 4.5:1 for text
 * and 3:1 for the rest, in both schemes, over the same pairs the base clears:
 * those Kanso's usage notes name and those both libraries draw. A palette
 * below one throws a {@link ProductThemeError} naming every pair; one missing
 * a scheme or a role, naming one it does not have, or holding a value that is not a
 * `#rrggbb` or `rgba()` colour throws a `TypeError`.
 *
 * Build it once, as a constant: both libraries' `ThemeScope` is to keep what
 * it resolves for each theme object it is handed.
 *
 * ```ts
 * const productTheme = defineProductTheme({ dark: { accent: '#cdb0f5', … }, light: { accent: '#6b3fa0', … } })
 *
 * <ThemeScope productTheme={productTheme}>…</ThemeScope>
 * ```
 */
function defineProductTheme(palette: ProductPalette): ProductTheme {
  for (const scheme of SCHEMES) {
    const given: unknown = palette[scheme]
    if (typeof given !== 'object' || given === null) {
      throw new TypeError(`the palette has no ${scheme} colours`)
    }
    const colors: ReadonlyMap<string, unknown> = new Map(Object.entries(given))
    const roles: readonly string[] = productRoles
    const unknown = [...colors.keys()].filter((role) => !roles.includes(role))
    if (unknown.length > 0) {
      throw new TypeError(
        `${scheme} has no product role ${unknown.join(', ')}; the roles are ${roles.join(', ')}`,
      )
    }
    for (const role of productRoles) {
      if (OPTIONAL_ROLES.includes(role) && colors.get(role) === undefined) {
        continue
      }
      if (!isColor(colors.get(role))) {
        throw new TypeError(
          `${scheme}.${role} takes a #rrggbb or rgba() colour, not ${String(colors.get(role))}`,
        )
      }
    }
  }
  const filled = (scheme: Scheme): Required<ProductColors> => {
    const colors = palette[scheme]
    return {
      ...colors,
      ring: colors.ring ?? DEFAULTS[scheme]['--kui-color-ring'],
      spotlightTonal:
        colors.spotlightTonal ??
        tonalFill(
          colors.spotlight,
          colors.onSpotlight,
          Number(DEFAULTS[scheme]['--kui-state-layer-opacity-kanso-pressed']),
        ),
    }
  }
  const resolved = { dark: filled('dark'), light: filled('light') }
  const followed = (scheme: Scheme): Required<KuiTheme> => ({
    ...DEFAULTS[scheme],
    ...Object.fromEntries(
      Object.entries(productFollowers[scheme]).map(([property, from]) => [
        property,
        resolved[from[0]][from[1]],
      ]),
    ),
  })
  const maps = { dark: followed('dark'), light: followed('light') }
  const failures = SCHEMES.flatMap((scheme) =>
    [...kansoPairs, ...rolePairs].flatMap(([foreground, ground, target]) => {
      const ratio = ratioOf(maps[scheme], foreground, ground)
      return ratio < target
        ? [{ foreground, ground, ratio, scheme, target }]
        : []
    }),
  )
  if (failures.length > 0) throw new ProductThemeError(failures)
  // Every follower, not only those this palette moves: a product scope inside
  // another has to set each colour the outer one may have moved, or it keeps
  // the outer product's value wherever its own equals the default.
  // The ring is the exception: it is the ground a badge's mark sits on, which
  // a container sets, so a palette that names no ring leaves it out and a
  // scope declaring these keeps the ring set around it.
  const setsRing = SCHEMES.some((scheme) => palette[scheme].ring !== undefined)
  const following = Object.keys(maps.light).filter(
    (property) =>
      (setsRing || property !== '--kui-color-ring') &&
      SCHEMES.some((scheme) =>
        Object.hasOwn(productFollowers[scheme], property),
      ),
  )
  const changesIn = (scheme: Scheme): KuiTheme =>
    Object.freeze(
      Object.fromEntries(
        following.map((property) => [property, read(maps[scheme])[property]]),
      ),
    )
  return Object.freeze({
    changes: Object.freeze({
      dark: changesIn('dark'),
      light: changesIn('light'),
    }),
    dark: Object.freeze(maps.dark),
    light: Object.freeze(maps.light),
    palette: Object.freeze({
      dark: Object.freeze({ ...palette.dark }),
      light: Object.freeze({ ...palette.light }),
    }),
  })
}

export type {
  ContrastFailure,
  ProductColors,
  ProductPalette,
  ProductRole,
  ProductTheme,
  Scheme,
}
export { defineProductTheme, productRoles, ProductThemeError }
