import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

// Hermes, the engine React Native runs, lacks toSorted, one of ES2023's four
// methods that change an array by copy: calling it throws "undefined is not a
// function". The package uses none of the four. The suite runs in Node, which
// has them, so this file takes them off Array.prototype and loads the modules
// afresh, as an app on Hermes would.
const BY_COPY = ['toReversed', 'toSorted', 'toSpliced', 'with'] as const

const saved = BY_COPY.map(
  (name) =>
    [name, Object.getOwnPropertyDescriptor(Array.prototype, name)] as const,
)

beforeAll(() => {
  for (const name of BY_COPY) Reflect.deleteProperty(Array.prototype, name)
  vi.resetModules()
})

afterAll(() => {
  for (const [name, descriptor] of saved) {
    // Puts back the methods beforeAll took off, as they were.
    // oxlint-disable-next-line no-extend-native
    if (descriptor) Object.defineProperty(Array.prototype, name, descriptor)
  }
})

describe("without ES2023's change-array-by-copy methods", () => {
  it('runs with them removed from Array.prototype', () => {
    for (const name of BY_COPY) expect(name in []).toBe(false)
  })

  it('measures contrast', async () => {
    const { contrast, parseColor } = await import('./contrast.ts')
    expect(contrast(parseColor('#ffffff'), parseColor('#000000'))).toBe(21)
    expect(contrast(parseColor('#000000'), parseColor('#ffffff'))).toBe(21)
  })

  it('shades a status colour', async () => {
    const { statusShade } = await import('./contrast.ts')
    expect(statusShade('#b25b00', ['#e2eefe', '#d8e9ff'])).toBe('#a15200')
  })

  it('builds the demo schemes and a product theme from the main entry', async () => {
    const { demoProductThemes, demoThemes } = await import('./themes.ts')
    const { defineProductTheme } = await import('./index.ts')
    const { palette } = demoProductThemes.violet.productTheme
    const theme = defineProductTheme(palette)
    expect(theme.light['--kui-color-accent']).toBe(palette.light.accent)
    expect(theme.dark['--kui-color-accent']).toBe(palette.dark.accent)
    expect(Object.keys(demoThemes)).toHaveLength(7)
  })
})
