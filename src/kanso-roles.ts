// The Material Design role a demo scheme's Kanso colour is read from, for
// src/themes.ts. A scheme states the Material Design roles, so each Kanso
// colour takes the role the base maps onto it: the remap in AGENTS.md, read
// backwards. src/tokens/kanso.test.ts holds this to that table.
//
// The spotlight family and the focus ring have no role of their own; a scheme
// draws them as it draws its primary. A badge's ring has none either, and is
// the scheme's paper, its background, as the base's ring is paper. The
// spotlight's tonal fill is worked out from the spotlight and its content
// colour, by tonalFill in src/contrast.ts, so that its label clears 4.5:1
// under the pressed state layer. Caution has neither, and takes the default
// of the scheme a scheme is drawn in, shaded where it misses as text on the
// scheme's own paper or kanso-surface.

/** Kanso colour → the Material Design role the base aliases to it. */
const kansoFromRole = {
  accent: 'primary',
  'accent-on-ink': 'inverse-primary',
  'accent-soft': 'primary-container',
  container: 'secondary-container',
  critical: 'error',
  'critical-soft': 'error-container',
  divider: 'outline-variant',
  ink: 'on-surface',
  'ink-muted': 'on-surface-variant',
  'kanso-surface': 'surface-container-low',
  'negative-soft': 'negative-container',
  'on-accent': 'on-primary',
  'on-accent-soft': 'on-primary-container',
  'on-critical': 'on-error',
  'on-critical-soft': 'on-error-container',
  'on-ink': 'inverse-on-surface',
  'on-negative-soft': 'on-negative-container',
  'on-positive-soft': 'on-positive-container',
  paper: 'background',
  'positive-soft': 'positive-container',
  'surface-sunken': 'surface-variant',
} as const

/** Kanso colour → the role a scheme draws it as, with no remap behind it. */
const kansoAsRole = {
  'focus-ring': 'primary',
  'on-spotlight': 'on-primary',
  'on-spotlight-button': 'primary',
  'on-spotlight-muted': 'on-primary',
  ring: 'background',
  spotlight: 'primary',
  'spotlight-button': 'on-primary',
  'spotlight-line': 'on-primary',
} as const

/** Kanso colours with no Material Design counterpart. */
const kansoFromDefault = [
  'caution',
  'caution-soft',
  'caution-stripe',
  'on-caution-soft',
] as const

/**
 * Kanso's status colours → the property a scheme states each as. One a scheme
 * leaves out is the default's, shaded by statusShade in src/contrast.ts until
 * it clears 4.55:1 as text on the scheme's paper and kanso-surface.
 */
const statusFrom = {
  caution: 'caution',
  critical: 'error',
  negative: 'negative',
  positive: 'positive',
} as const

/** Kanso colours worked out from the others a scheme draws. */
const kansoDerived = ['spotlight-tonal'] as const

export {
  kansoAsRole,
  kansoDerived,
  kansoFromDefault,
  kansoFromRole,
  statusFrom,
}
