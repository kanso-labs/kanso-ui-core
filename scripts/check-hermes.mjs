#!/usr/bin/env node
// Fails if the built package names an array method Hermes lacks.
//
// Hermes, the engine React Native runs, has no Array.prototype.toSorted: an app
// that calls it throws "TypeError: undefined is not a function". Of ES2023's
// four change-array-by-copy methods, Hermes registers toReversed, toSpliced and
// with but not toSorted (lib/VM/JSLib/Array.cpp, in Hermes V1 as React Native
// 0.88.1 pins it, hermes-v260318099.0.5, and in the Hermes React Native 0.82
// shipped). The package uses none of the four, as a set: the line between
// them is one engine release, and a copy first reads the same everywhere.
//
// tsconfig.lib.json already keeps them out of src/ by leaving ES2023's library
// out, and tsc rejects every way of reaching them there, since none of the
// four is a property of an array's type. This reads dist/ instead, after the
// build, since what ships is what Hermes runs: a dependency bundled into it, or
// a helper tsdown writes, would not pass through that type check.
//
// It parses each file rather than searching its text, so a comment or a string
// of prose that survives into dist/, such as "e.g. with", is not a call. It
// reports a name:
//
// - read as a property, `xs.toSorted`, `xs?.toSorted` or `Array.prototype
//   .toSorted`, on any receiver and wherever the lines break;
// - taken out by destructuring, `const { toSorted } = Array.prototype`;
// - written as a string, `xs['toSorted']`, `` xs[`toSorted`] ``,
//   `Reflect.get(xs, 'toSorted')` or `const key = 'toSorted'; xs[key]()`;
// - or spelled out by joining strings, `xs['to' + 'Sorted']`.
//
// What it cannot see in dist/ is a name only built at run time, such as
// `'to' + suffix` or `String.fromCharCode(…)`, code run through `eval` or
// `Function`, and a method reached without naming it, such as by walking
// `Object.getOwnPropertyNames(Array.prototype)`. The package declares no
// dependencies, so dist/ holds only its own code and tsdown's output.
//
// Run it on another directory with `node scripts/check-hermes.mjs <directory>`;
// src/check-hermes.test.ts does, on files it must flag and files it must pass.
import { parse } from 'acorn'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../dist/', import.meta.url))
const BY_COPY = new Set(['toReversed', 'toSorted', 'toSpliced', 'with'])
const NAMES = [...BY_COPY].join(', ')

/** @typedef {import('acorn').AnyNode} AnyNode */

/**
 * The child nodes of a node, in source order.
 *
 * @param {AnyNode} node
 * @returns {AnyNode[]}
 */
function children(node) {
  return Object.values(node)
    .flat()
    .filter(
      /** @returns {value is AnyNode} */
      (/** @type {unknown} */ value) =>
        typeof value === 'object' &&
        value !== null &&
        'type' in value &&
        typeof value.type === 'string',
    )
}

/**
 * The name a node reads or spells, where it is one the scan reports: a
 * property read, a destructured key, or a string. A string joined from others
 * is reported once, as the whole, rather than for each piece. `at` is the
 * node holding the name, so a property is reported on its own line rather
 * than its receiver's where a chain breaks.
 *
 * @param {AnyNode} node
 * @param {AnyNode | undefined} parent
 * @returns {{ at: import('acorn').Node, name: string } | undefined}
 */
function nameAt(node, parent) {
  if (
    node.type === 'MemberExpression' &&
    !node.computed &&
    node.property.type === 'Identifier'
  ) {
    return { at: node.property, name: node.property.name }
  }
  if (
    node.type === 'Property' &&
    parent?.type === 'ObjectPattern' &&
    !node.computed &&
    node.key.type === 'Identifier'
  ) {
    return { at: node.key, name: node.key.name }
  }
  if (parent !== undefined && stringOf(parent) !== undefined) return undefined
  const name = stringOf(node)
  return name === undefined ? undefined : { at: node, name }
}

/**
 * Every place a file names one of the methods.
 *
 * @param {string} source
 * @returns {{ line: number, name: string }[]}
 */
function namesIn(source) {
  const program = parse(source, {
    ecmaVersion: 'latest',
    locations: true,
    sourceType: 'module',
  })
  /** @type {{ line: number, name: string }[]} */
  const found = []
  /**
   * @param {AnyNode} node
   * @param {AnyNode | undefined} parent
   */
  const visit = (node, parent) => {
    const named = nameAt(node, parent)
    if (named !== undefined && BY_COPY.has(named.name)) {
      found.push({ line: named.at.loc?.start.line ?? 0, name: named.name })
    }
    for (const child of children(node)) visit(child, node)
  }
  visit(program, undefined)
  return found
}

/**
 * Every script under a directory.
 *
 * @param {string} directory
 * @returns {string[]}
 */
function scripts(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.[cm]?js$/u.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
}

/**
 * The value of a string the source spells out: a literal, a template without
 * substitutions, or strings joined with `+`.
 *
 * @param {AnyNode} node
 * @returns {string | undefined}
 */
function stringOf(node) {
  if (node.type === 'Literal') {
    return typeof node.value === 'string' ? node.value : undefined
  }
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    const left = stringOf(node.left)
    const right = stringOf(node.right)
    return left === undefined || right === undefined ? undefined : left + right
  }
  return undefined
}

const files = existsSync(DIST) ? scripts(DIST) : []
if (files.length === 0) {
  console.error(`No scripts under ${DIST}: run \`npm run build\` first.`)
  process.exit(1)
}

const hits = files.flatMap((file) => {
  const path = relative(process.cwd(), file)
  try {
    return namesIn(readFileSync(file, 'utf8')).map(
      ({ line, name }) => `${path}:${line}: ${name}`,
    )
  } catch (error) {
    // A file the scan cannot read is a file it cannot clear.
    return [`${path}: cannot be parsed, ${String(error)}`]
  }
})

if (hits.length > 0) {
  console.error(`dist/ calls array methods Hermes lacks (${NAMES}):\n`)
  for (const hit of hits) console.error(`  ${hit}`)
  console.error(
    '\nCopy the array first instead: [...xs].sort(…), xs.slice().reverse().',
  )
  process.exit(1)
}

console.log(
  `Checked ${files.length} files in ${relative(process.cwd(), DIST) || '.'}: no ${NAMES}.`,
)
