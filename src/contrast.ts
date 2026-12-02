// Kanso's contrast targets and the pairs they hold, for the base's tests and
// for defineProductTheme, which holds a product's colours to the same pairs
// the base clears. WCAG 2's ratio, with a translucent colour painted over its
// ground first.

/** WCAG 2's bar for text and the glyphs that carry meaning. */
const TEXT = 4.5
/** WCAG 2's bar for everything else that has to be seen, such as a boundary. */
const NON_TEXT = 3

/** A pair as [foreground, ground, target]. */
type ContrastPair = readonly [
  foreground: string,
  ground: string,
  target: number,
]

type Rgba = readonly [red: number, green: number, blue: number, alpha: number]

/** One scheme's colours, keyed by property, as `light` and `dark` are. */
type SchemeColors = Readonly<Partial<Record<string, string>>>

// The pairs Kanso's usage notes name. A ground written as `a over b` is the
// translucent `a` painted on `b`.
const GROUNDS = ['paper', 'kanso-surface', 'surface-sunken', 'container']
const kansoPairs: readonly ContrastPair[] = [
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
const rolePairs: readonly ContrastPair[] = [
  ...ROLE_GROUNDS.flatMap((ground) => [
    ['on-surface', ground, TEXT] as const,
    ['on-surface-variant', ground, TEXT] as const,
    // A field's resting boundary, a switch's off handle, a checkbox's box.
    ['outline', ground, NON_TEXT] as const,
  ]),
  ...FILLS.map((fill) => [`on-${fill}`, fill, TEXT] as const),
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

/** WCAG 2's contrast ratio between two opaque colours, 1 to 21. */
function contrast(first: Rgba, second: Rgba): number {
  const [lighter = 0, darker = 0] = [
    luminance(first),
    luminance(second),
  ].toSorted((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Whether a value is a colour the contrast check can read. */
function isColor(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    parseColor(value)
    return true
  } catch {
    return false
  }
}

// WCAG 2's relative luminance.
function luminance([red, green, blue]: Rgba): number {
  const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
    const value = channel / 255
    return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** A colour painted over an opaque ground, as the eye sees it. */
function over(color: string, ground: Rgba): Rgba {
  const [red, green, blue, alpha] = parseColor(color)
  const mix = (top: number, bottom: number) =>
    top * alpha + bottom * (1 - alpha)
  return [mix(red, ground[0]), mix(green, ground[1]), mix(blue, ground[2]), 1]
}

/**
 * A `#rrggbb` or `rgba(r, g, b, a)` colour, as the token file writes them, as
 * its channels, 0 to 255, and its alpha. Throws for anything else.
 */
function parseColor(color: string): Rgba {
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
  const rgba =
    /^rgba\((\d{1,3}), (\d{1,3}), (\d{1,3}), (0|1|0?\.\d+|1\.0+)\)$/u.exec(
      color,
    )
  if (rgba) {
    const [, red = '', green = '', blue = '', alpha = ''] = rgba
    const channels = [Number(red), Number(green), Number(blue)]
    if (channels.every((channel) => channel <= 255)) {
      const [r = 0, g = 0, b = 0] = channels
      return [r, g, b, Number(alpha)]
    }
  }
  throw new TypeError(`not a #rrggbb or rgba() colour: ${color}`)
}

/** A pair's ratio in a scheme, its ground resolved first. */
function ratioOf(
  scheme: SchemeColors,
  foreground: string,
  ground: string,
): number {
  const colorOf = (name: string): string => {
    const value = scheme[`--kui-color-${name}`]
    if (value === undefined) throw new Error(`no colour ${name}`)
    return value
  }
  const [top = '', under = top] = ground.split(' over ')
  const base = parseColor(colorOf(under))
  const grounded = top === under ? base : over(colorOf(top), base)
  return contrast(over(colorOf(foreground), grounded), grounded)
}

export type { ContrastPair, Rgba, SchemeColors }
export {
  contrast,
  isColor,
  kansoPairs,
  NON_TEXT,
  over,
  parseColor,
  ratioOf,
  rolePairs,
  TEXT,
}
