#!/usr/bin/env node
// Fails if the built package calls an array method Hermes lacks.
//
// Hermes, the engine React Native runs, has no Array.prototype.toSorted: an app
// that calls it throws "TypeError: undefined is not a function". Of ES2023's
// four change-array-by-copy methods, Hermes registers toReversed, toSpliced and
// with but not toSorted (lib/VM/JSLib/Array.cpp, in Hermes V1 as React Native
// 0.88 pins it, hermes-v260318099.0.5, and in the Hermes React Native 0.82
// shipped). The package uses none of the four, as a set: the line between
// them is one engine release, and a copy first reads the same everywhere.
//
// tsconfig.lib.json already keeps them out of src/ by leaving ES2023's library
// out. This reads dist/ instead, after the build, since what ships is what
// Hermes runs: a dependency bundled into it, or a helper tsdown writes, would
// not pass through that type check.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = new URL('../dist/', import.meta.url).pathname
const BY_COPY = ['toReversed', 'toSorted', 'toSpliced', 'with']

// A property read of one of the names: `.toSorted`, `?.toSorted` or
// `['toSorted']`, in any quote. A bare `with` is a statement, never matched.
const CALL = new RegExp(
  String.raw`(?:\??\.\s*|\[\s*['"\x60])(${BY_COPY.join('|')})\b`,
  'gu',
)

/**
 * Every `.js` file under a directory.
 *
 * @param {string} directory
 * @returns {string[]}
 */
function scripts(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
    .map((entry) => join(entry.parentPath, entry.name))
}

const files = scripts(DIST)
if (files.length === 0) {
  console.error(`No .js files under ${DIST}: run \`npm run build\` first.`)
  process.exit(1)
}

const hits = files.flatMap((file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, index) =>
      [...line.matchAll(CALL)].map(
        ([, name]) => `${relative(process.cwd(), file)}:${index + 1}: ${name}`,
      ),
    ),
)

if (hits.length > 0) {
  console.error(
    `dist/ calls array methods Hermes lacks (${BY_COPY.join(', ')}):\n`,
  )
  for (const hit of hits) console.error(`  ${hit}`)
  console.error(
    '\nCopy the array first instead: [...xs].sort(…), xs.slice().reverse().',
  )
  process.exit(1)
}

console.log(`Checked ${files.length} files in dist/: no ${BY_COPY.join(', ')}.`)
