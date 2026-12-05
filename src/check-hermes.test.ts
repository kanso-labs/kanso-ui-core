import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'

// `npm run hermes:check` reads dist/, which the tests never build, so these
// run the same script on directories of fixtures instead: one it must fail on,
// naming each file, and one it must pass. A change that left it matching
// nothing would pass a dist/ that calls toSorted, and fails here.
const SCRIPT = fileURLToPath(
  new URL('../scripts/check-hermes.mjs', import.meta.url),
)

/** Each file the scan must report, with the line and the name it reports. */
const FLAGGED = {
  'bracket-double.js': [
    'export const f = (xs) => xs["toSorted"]()',
    1,
    'toSorted',
  ],
  'bracket-single.js': [
    "export const f = (xs) => xs['toSpliced'](0, 1)",
    1,
    'toSpliced',
  ],
  'bracket-template.js': [
    'export const f = (xs) => xs[`with`](0, 1)',
    1,
    'with',
  ],
  'chain-broken.js': [
    'export const f = (xs) =>\n  xs\n    .toReversed()',
    3,
    'toReversed',
  ],
  'concatenated-key.js': [
    "export const f = (xs) => xs['to' + 'Sorted']()",
    1,
    'toSorted',
  ],
  'destructured-renamed.js': [
    'const { toReversed: r } = Array.prototype\nexport { r }',
    1,
    'toReversed',
  ],
  'destructured.js': [
    'const { toSorted } = Array.prototype\nexport { toSorted }',
    1,
    'toSorted',
  ],
  'dot-broken.js': [
    'export const f = (xs) => xs.\n  toSorted()',
    2,
    'toSorted',
  ],
  'dot.js': [
    'export const f = (xs) => xs.toSorted((a, b) => a - b)',
    1,
    'toSorted',
  ],
  'minified.js': [
    'export const f=a=>a.slice(1).toSorted((b,c)=>b-c).at(0)',
    1,
    'toSorted',
  ],
  'nested/chunk.mjs': ['export const f = (xs) => xs.with(0, 1)', 1, 'with'],
  'optional.js': ['export const f = (xs) => xs?.toReversed()', 1, 'toReversed'],
  'prototype-call.js': [
    'export const f = (xs) => Array.prototype.toSorted.call(xs)',
    1,
    'toSorted',
  ],
  'reflect-get.js': [
    "export const f = (xs) => Reflect.get(xs, 'toSorted')",
    1,
    'toSorted',
  ],
  'typed-array.js': [
    'export const f = () => new Uint8Array(2).toSorted()',
    1,
    'toSorted',
  ],
  'variable-key.js': [
    "const key = 'toSorted'\nexport const f = (xs) => xs[key]()",
    1,
    'toSorted',
  ],
} as const satisfies Record<string, readonly [string, number, string]>

/** Files the scan must pass: the names in prose, and look-alikes. */
const PASSED = {
  'comments.js': [
    '/** A colour, e.g. with an alpha channel. */',
    '// fine. with spaces, and a note on .toSorted()',
    '/* xs.toReversed() would crash Hermes */',
    'export const f = (xs) => [...xs].sort((a, b) => a - b)',
  ].join('\n'),
  'copies.js': 'export const f = (xs) => xs.slice().reverse()',
  'look-alikes.js': [
    "export const a = (s) => s.startsWith('x') && s.endsWith('y')",
    'export const b = (o) => o.toSortedBy() + o.withAlpha',
    'export const c = { toSorted: 1, with: 2 }',
    'export const d = /\\.toSorted\\(/u',
  ].join('\n'),
  'prose.js': [
    "export const a = 'fine. with spaces'",
    'export const b = `e.g. with ${a}`',
    "export const c = 'xs.toSorted() is ES2023'",
  ].join('\n'),
} as const satisfies Record<string, string>

const roots: string[] = []

/**
 * Writes files into a new directory and runs the scan on it.
 *
 * @param files Each file's path under the directory, and its source.
 */
function scan(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'check-hermes-'))
  roots.push(root)
  for (const [path, source] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true })
    writeFileSync(join(root, path), source)
  }
  const run = spawnSync(process.execPath, [SCRIPT, root], {
    cwd: root,
    encoding: 'utf8',
  })
  return { output: run.stdout + run.stderr, status: run.status }
}

afterAll(() => {
  for (const root of roots) rmSync(root, { force: true, recursive: true })
})

describe('scripts/check-hermes.mjs', () => {
  it('fails on every way of naming the methods it can see', () => {
    const { output, status } = scan(
      Object.fromEntries(
        Object.entries(FLAGGED).map(([path, [source]]) => [path, source]),
      ),
    )

    expect(status).toBe(1)
    for (const [path, [, line, name]] of Object.entries(FLAGGED)) {
      expect(output).toContain(`${path}:${String(line)}: ${name}\n`)
    }
    // Once each: a string joined from others is named as the whole.
    expect(output.match(/^ {2}\S+:\d+: \w+$/gmu)).toHaveLength(
      Object.keys(FLAGGED).length,
    )
  })

  it('passes prose, copies and names that only look alike', () => {
    const { output, status } = scan(PASSED)

    expect(output).toContain(
      `Checked ${String(Object.keys(PASSED).length)} files in .:`,
    )
    expect(status).toBe(0)
  })

  it('fails on a file it cannot parse rather than clearing it', () => {
    const { output, status } = scan({ 'broken.js': 'export const = ;' })

    expect(output).toContain('broken.js: cannot be parsed')
    expect(status).toBe(1)
  })

  it('fails when there is nothing to check', () => {
    expect(scan({}).status).toBe(1)
    expect(scan({ 'types.d.ts': 'export {}' }).status).toBe(1)
  })
})
