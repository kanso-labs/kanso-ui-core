import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { breakpoints, dark, light } from './defaults.ts'
import source from './design.tokens.json' with { type: 'json' }

// The declarations in one block of the generated tokens.css. The formatter
// breaks a long value over lines, so whitespace is folded back to what the
// value says.
function declarations(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/(--kui-[\w-]+):([^;]+);/gu)].map(([, name, value]) => [
      name,
      value
        .replaceAll(/\s+/gu, ' ')
        .replaceAll('( ', '(')
        .replaceAll(' )', ')')
        .trim(),
    ]),
  )
}

const css = readFileSync(
  new URL('design.tokens.css', import.meta.url),
  'utf8',
).replaceAll(/\/\*[\s\S]*?\*\//gu, '')

// Each selector's declarations at the top level and under the dark scheme's
// media query, in the order the stylesheet writes them.
const DARK = '@media (prefers-color-scheme: dark)'
const blocks = [
  ...css.matchAll(
    /(@media \(prefers-color-scheme: dark\)\s*\{\s*)?([:.][\w-]+)\s*\{([^}]*)\}/gu,
  ),
].map(([whole, , selector = '', body = '']) => ({
  dark: whole.startsWith(DARK),
  declarations: declarations(body),
  selector,
}))

/** The declarations of one selector, at the top level or in the dark. */
function blockOf(selector: string, inDark: boolean): Record<string, string> {
  const found = blocks.find((b) => b.selector === selector && b.dark === inDark)
  if (!found)
    throw new Error(`no ${selector} block${inDark ? ' in the dark' : ''}`)
  return found.declarations
}

const root = blockOf(':root', false)
const darkRoot = blockOf(':root', true)

// `light` and `dark` are typed `Required<KuiTheme>`, so the type-checker holds
// the type to exactly the keys each map has, and these hold the maps to
// exactly the properties the stylesheet declares. Between them, `KuiTheme`
// names what tokens.css lists and nothing else.
describe('the token defaults', () => {
  it('declare every property tokens.css does, at its light value', () => {
    expect(Object.keys(root).length).toBeGreaterThan(0)
    expect(light).toEqual(root)
  })

  it('take the dark colours and shadows tokens.css declares under a dark scheme', () => {
    expect(Object.keys(darkRoot).length).toBeGreaterThan(0)
    expect(
      Object.keys(darkRoot).filter(
        (name) =>
          !name.startsWith('--kui-color-') && !name.startsWith('--kui-shadow-'),
      ),
    ).toEqual([])
    expect(dark).toEqual({ ...root, ...darkRoot })
  })

  it('declare nothing but the two scheme blocks', () => {
    expect(
      blocks.map(({ dark: inDark, selector }) =>
        inDark ? `${DARK} ${selector}` : selector,
      ),
    ).toEqual([':root', `${DARK} :root`])
  })

  // The inverse error is the other scheme's critical, the way the inverse
  // primary is the other scheme's accent.
  it("take the other scheme's critical as the inverse error", () => {
    expect(light['--kui-color-inverse-error']).toBe(
      dark['--kui-color-critical'],
    )
    expect(dark['--kui-color-inverse-error']).toBe(
      light['--kui-color-critical'],
    )
    expect(light['--kui-color-inverse-error']).toBe('#f2b8b5')
    expect(dark['--kui-color-inverse-error']).toBe('#b3261e')
  })

  // The icon steps are the sizes Material Design's pages draw an icon at, and
  // both libraries and the apps size an icon's slot by name, so a step that
  // moves or disappears is a change to every one of them.
  it("give the icon steps Material Design's sizes", () => {
    expect({
      lg: light['--kui-sizing-icon-lg'],
      md: light['--kui-sizing-icon-md'],
      sm: light['--kui-sizing-icon-sm'],
      xl: light['--kui-sizing-icon-xl'],
      xs: light['--kui-sizing-icon-xs'],
    }).toEqual({ lg: '24px', md: '20px', sm: '18px', xl: '40px', xs: '16px' })
  })

  it('carry the breakpoints in px, as tokens.json gives them', () => {
    const expected = Object.fromEntries(
      Object.entries(source.layout.breakpoint).flatMap(([key, token]) =>
        typeof token === 'object'
          ? [[key, Number.parseFloat(token.$value)]]
          : [],
      ),
    )

    expect(Object.keys(expected).length).toBeGreaterThan(0)
    expect(breakpoints).toEqual(expected)
  })
})

// The spacing steps in the order of the scale, the two steps between steps
// included, at the values the token source gives them.
describe('the spacing scale', () => {
  it('states every step in order, 6px and 20px between the steps around them', () => {
    const steps = [
      light['--kui-spacing-xxs'],
      light['--kui-spacing-xs'],
      light['--kui-spacing-xs-plus'],
      light['--kui-spacing-sm'],
      light['--kui-spacing-md'],
      light['--kui-spacing-lg'],
      light['--kui-spacing-lg-plus'],
      light['--kui-spacing-xl'],
      light['--kui-spacing-xxl'],
      light['--kui-spacing-xxxl'],
    ]

    expect(steps).toEqual([
      '2px',
      '4px',
      '6px',
      '8px',
      '12px',
      '16px',
      '20px',
      '24px',
      '32px',
      '40px',
    ])
  })
})

// The hero figure styles set a large figure whose digits must not shift as it
// changes: the mono face, so every digit takes one width, at 64/72 and, for a
// wide window, 76/84. Each library reads them by name, so a step that moves is
// a change to both.
describe('the hero figure styles', () => {
  const mono = /^var\(--kui-typography-font-family-mono, 'Roboto Mono',/u
  const regular = 'var(--kui-typography-weight-regular, 400)'

  it('set t-figure-hero in the mono face at 64px on 72px', () => {
    expect(light['--kui-typography-t-figure-hero-font']).toMatch(mono)
    expect({
      lineHeight: light['--kui-typography-t-figure-hero-line-height'],
      size: light['--kui-typography-t-figure-hero-size'],
      tracking: light['--kui-typography-t-figure-hero-tracking'],
      weight: light['--kui-typography-t-figure-hero-weight'],
    }).toEqual({
      lineHeight: '72px',
      size: '64px',
      tracking: '-1px',
      weight: regular,
    })
  })

  it('set t-figure-hero-large in the mono face at 76px on 84px', () => {
    expect(light['--kui-typography-t-figure-hero-large-font']).toMatch(mono)
    expect({
      lineHeight: light['--kui-typography-t-figure-hero-large-line-height'],
      size: light['--kui-typography-t-figure-hero-large-size'],
      tracking: light['--kui-typography-t-figure-hero-large-tracking'],
      weight: light['--kui-typography-t-figure-hero-large-weight'],
    }).toEqual({
      lineHeight: '84px',
      size: '76px',
      tracking: '-1px',
      weight: regular,
    })
  })
})
