// Kanso's contrast targets and the pairs they hold, for the base's tests and
// for defineProductTheme, which holds a product's colours to the same pairs
// the base clears. WCAG 2's ratio, with a translucent colour painted over its
// ground first, at 8 bits a channel as the screen draws it. Also the
// spotlight's tonal fill a scheme leaves unset, which is worked out from the
// same ratio.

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
// translucent `a` painted on `b`, and `a at hover` is `a` painted at the
// strength of Kanso's hover state layer, `--kui-state-layer-opacity-kanso-hover`.
// A control's hover and pressed layers are its content colour, so the tonal
// action's label is held under both as well as at rest, and accent-on-ink, a
// snackbar's action on ink, under the pressed layer: the heaviest of a
// control's layers, so the lighter hover and focus layers clear where it does.
// Status text, in positive, caution, negative or critical, sits on paper or
// kanso-surface only, as Kanso's notes say: on surface-sunken or container a
// component uses the -soft pair or ink, so the status colours are held on
// those two grounds.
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
  ['accent-on-ink', 'accent-on-ink at pressed over ink', TEXT],
  ['on-spotlight', 'spotlight', TEXT],
  ['on-spotlight-muted', 'spotlight', TEXT],
  ['on-spotlight', 'spotlight-tonal over spotlight', TEXT],
  [
    'on-spotlight',
    'on-spotlight at hover over spotlight-tonal over spotlight',
    TEXT,
  ],
  [
    'on-spotlight',
    'on-spotlight at pressed over spotlight-tonal over spotlight',
    TEXT,
  ],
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
  // A badge's mark is ink, ringed in the ground it sits on so it stands apart
  // from the icon it overlaps: the mark has to be seen against its ring.
  ['ink', 'ring', NON_TEXT],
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
  // sort() on a fresh literal rather than toSorted(), which Hermes lacks.
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  )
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

/**
 * A colour painted over an opaque ground, as the screen draws it, at
 * `opacity` of its own alpha: a state layer is its colour at the layer's
 * strength. A browser composites each layer into 8 bits a channel, so each
 * channel is rounded, and a stack of layers is rounded at every step: a ratio
 * worked out in floating point can clear 4.5:1 while the colour drawn misses.
 */
function over(color: string, ground: Rgba, opacity = 1): Rgba {
  const [red, green, blue, colorAlpha] = parseColor(color)
  const alpha = colorAlpha * opacity
  const mix = (top: number, bottom: number) =>
    Math.round(top * alpha + bottom * (1 - alpha))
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

/**
 * A pair's ratio in a scheme, its ground resolved first: each layer of
 * `a over b over c` painted from the bottom up, and `a at hover` painted at
 * the strength of Kanso's hover state layer.
 */
function ratioOf(
  scheme: SchemeColors,
  foreground: string,
  ground: string,
): number {
  const valueOf = (property: string): string => {
    const value = scheme[property]
    if (value === undefined) throw new Error(`no ${property}`)
    return value
  }
  const colorOf = (name: string): string => valueOf(`--kui-color-${name}`)
  // reverse() on split()'s fresh array: tsconfig.lib.json leaves ES2023's
  // array methods out, toReversed() among them, since Hermes lacks toSorted().
  const layers = ground.split(' over ').reverse()
  const [bottom = ground, ...above] = layers
  const grounded = above.reduce(
    (under, layer) => {
      const [name = layer, ...state] = layer.split(' at ')
      const opacity = state.reduce(
        (strength, step) =>
          strength * Number(valueOf(`--kui-state-layer-opacity-kanso-${step}`)),
        1,
      )
      return over(colorOf(name), under, opacity)
    },
    parseColor(colorOf(bottom)),
  )
  return contrast(over(colorOf(foreground), grounded), grounded)
}

// Kanso draws the tonal fill as a little of the spotlight's content colour
// laid over the spotlight: 16%, in thousandths.
const TONAL_STRENGTH = 160

// The ratio a search for a colour aims for, above WCAG 2's bar: tonalFill's
// under the pressed layer, and statusShade's on each ground. Browsers differ
// by a step of rounding when they composite a translucent layer, so a colour
// that clears 4.5:1 by a hair here can miss with one channel a step off on
// screen. The pairs still hold every scheme to TEXT.
const AIM = 4.55

// A colour's channels as `#rrggbb`.
function hexOf([red, green, blue]: Rgba): string {
  return `#${[red, green, blue]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * A status colour a scheme inherits, as text on the scheme's own grounds: the
 * colour itself where it clears 4.55:1 on every ground, and otherwise the
 * least shade of it that does, mixed toward black on a ground lighter than
 * the colour and toward white on a darker one, in thousandths, so the hue
 * stays. Where even black or white misses, it is that, and the pairs name
 * the miss.
 */
function statusShade(color: string, grounds: readonly string[]): string {
  const base = parseColor(color)
  const under = grounds.map((ground) => parseColor(ground))
  const toward: Rgba = under.every(
    (ground) => luminance(ground) >= luminance(base),
  )
    ? [0, 0, 0, 1]
    : [255, 255, 255, 1]
  const shadeAt = (thousandths: number): Rgba => {
    const strength = thousandths / 1000
    const mix = (top: number, bottom: number): number =>
      Math.round(top * strength + bottom * (1 - strength))
    return [
      mix(toward[0], base[0]),
      mix(toward[1], base[1]),
      mix(toward[2], base[2]),
      1,
    ]
  }
  const clears = (shade: Rgba): boolean =>
    under.every((ground) => contrast(shade, ground) >= AIM)
  let thousandths = 0
  while (thousandths < 1000 && !clears(shadeAt(thousandths))) thousandths += 1
  return thousandths === 0 ? color : hexOf(shadeAt(thousandths))
}

/**
 * The spotlight's tonal fill for a scheme that sets no fill of its own: as
 * much of `onSpotlight` mixed into `spotlight` as keeps `onSpotlight` at
 * 4.55:1 on it with the pressed state layer, `pressed`, painted over it, up
 * to Kanso's 16%: a margin over 4.5:1 for a browser that rounds a channel a
 * step the other way. The hover layer is lighter than the pressed one, so
 * the label clears it too. Where even the bare spotlight falls short of the
 * aim under the pressed layer, the fill is the spotlight itself, and the
 * pressed pair names a miss of 4.5:1.
 */
function tonalFill(
  spotlight: string,
  onSpotlight: string,
  pressed: number,
): string {
  const ground = parseColor(spotlight)
  const content = over(onSpotlight, ground)
  const fillAt = (thousandths: number): Rgba => {
    const strength = thousandths / 1000
    const mix = (top: number, bottom: number): number =>
      Math.round(top * strength + bottom * (1 - strength))
    return [
      mix(content[0], ground[0]),
      mix(content[1], ground[1]),
      mix(content[2], ground[2]),
      1,
    ]
  }
  const clears = (fill: Rgba): boolean => {
    const layer = over(onSpotlight, fill, pressed)
    return contrast(over(onSpotlight, layer), layer) >= AIM
  }
  let thousandths = TONAL_STRENGTH
  while (thousandths > 0 && !clears(fillAt(thousandths))) thousandths -= 1
  return hexOf(fillAt(thousandths))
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
  statusShade,
  TEXT,
  tonalFill,
}
