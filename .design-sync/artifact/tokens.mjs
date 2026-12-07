// Maps src/tokens/design.tokens.json to the Design System artifact's
// project/tokens.json and back. README.md beside this file is the procedure
// this serves.
//
//   node .design-sync/artifact/tokens.mjs build <out.json> [--ref main@<sha>] [--ui <kanso-ui checkout> --ui-ref main@<sha>]
//       Writes the artifact's tokens.json from the repository. --ui names a
//       checkout of kanso-labs/kanso-ui, whose components the file's meta
//       lists, and --ui-ref the kanso-ui commit the same sync brings into
//       the artifact.
//   node .design-sync/artifact/tokens.mjs pull <artifact tokens.json> [--base <sha>]
//       Applies the edits made in the artifact since <base> (default: the sha
//       in the file's meta.ref, a commit of this repository) to
//       design.tokens.json and notes.json, and prints what it changed, what
//       clashed with a repository edit, and what it could not map.
//   node .design-sync/artifact/tokens.mjs check
//       Proves the two directions agree: a pull of an unedited build changes
//       nothing, and one edit of each kind lands where it should.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const ROOT = new URL('../..', import.meta.url).pathname;
const HERE = new URL('.', import.meta.url).pathname;
const REPO = 'kanso-labs/kanso-ui-core';
const UI_REPO = 'kanso-labs/kanso-ui';
const TOKENS_PATH = `${ROOT}src/tokens/design.tokens.json`;
const NOTES_PATH = `${HERE}notes.json`;

// The order the artifact lists the colours in: Kanso's own first, as its
// design system lists them, then the Material Design roles in Material
// Design's order, which keeps a role beside its on-colour. A colour the token
// file gains goes last.
const KANSO_ORDER = [
  'paper', 'kansoSurface', 'surfaceSunken', 'container', 'divider', 'outline', 'ink', 'onInk', 'inkMuted',
  'accent', 'onAccent', 'accentSoft', 'onAccentSoft', 'accentOnInk',
  'spotlight', 'onSpotlight', 'onSpotlightMuted', 'spotlightButton', 'onSpotlightButton', 'spotlightTonal', 'spotlightLine',
  'positive', 'positiveSoft', 'onPositiveSoft', 'caution', 'cautionSoft', 'onCautionSoft', 'cautionStripe',
  'negative', 'negativeSoft', 'onNegativeSoft', 'critical', 'onCritical', 'criticalSoft', 'onCriticalSoft', 'focusRing', 'scrim', 'ring',
];
const ROLE_ORDER = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer', 'primaryFixed', 'primaryFixedDim', 'onPrimaryFixed', 'onPrimaryFixedVariant', 'inversePrimary',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer', 'secondaryFixed', 'secondaryFixedDim', 'onSecondaryFixed', 'onSecondaryFixedVariant',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer', 'tertiaryFixed', 'tertiaryFixedDim', 'onTertiaryFixed', 'onTertiaryFixedVariant',
  'error', 'onError', 'errorContainer', 'onErrorContainer', 'inverseError', 'positive', 'onPositive', 'positiveContainer', 'onPositiveContainer', 'negative', 'onNegative', 'negativeContainer', 'onNegativeContainer',
  'surface', 'onSurface', 'surfaceVariant', 'onSurfaceVariant', 'surfaceDim', 'surfaceBright', 'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest', 'surfaceTint',
  'background', 'onBackground', 'inverseSurface', 'inverseOnSurface', 'outline', 'outlineVariant', 'scrim', 'shadow',
];
const TYPE_GROUPS = ['display', 'headline', 'title', 'body', 'label'];
const SPACING_STEPS = ['xxs', 'xs', 'xsPlus', 'sm', 'md', 'lg', 'lgPlus', 'xl', 'xxl', 'xxxl'];
const RADIUS_STEPS = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'pill', 'circle'];
const FONTS = [
  { family: 'Roboto Flex', file: 'fonts/roboto-flex-latin-opsz-normal.woff2', style: 'normal', weight: '100 1000' },
  { family: 'Roboto Serif', file: 'fonts/roboto-serif-latin-opsz-normal.woff2', style: 'normal', weight: '100 900' },
  { family: 'Roboto Mono', file: 'fonts/roboto-mono-latin-wght-normal.woff2', style: 'normal', weight: '100 700' },
];

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const own = (o) => Object.keys(o).filter((k) => !k.startsWith('$'));
const leaf = (ref) => ref.replace(/^\{|\}$/g, '').split('.').at(-1);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const clone = (o) => structuredClone(o);

function paletteName(ref) {
  const m = /^\{color\.(\w+)\.(\d+)\}$/.exec(ref);
  if (!m) throw new Error(`not a palette reference: ${ref}`);
  return `color-${kebab(m[1])}-${m[2]}`;
}

function stack(list) {
  return list.map((f) => (f.includes(' ') ? `'${f}'` : f)).join(', ');
}

function unstack(s) {
  return s.split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
}

function shadowCss(layers) {
  return layers.map((l) => `${l.offsetX} ${l.offsetY} ${l.blur} ${l.spread} ${l.color}`).join(', ');
}

function unshadow(css) {
  const layers = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= css.length; i++) {
    const c = css[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if ((c === ',' && depth === 0) || i === css.length) {
      const parts = css.slice(start, i).trim().match(/(?:[^\s(]+(?:\([^)]*\))?)/g) ?? [];
      if (parts.length !== 5) return null;
      const [offsetX, offsetY, blur, spread, color] = parts;
      layers.push({ color, offsetX, offsetY, blur, spread });
      start = i + 1;
    }
  }
  return layers;
}

/** Each public component of a kanso-ui checkout by its export name, with its entry: the folder's name in PascalCase. */
export function componentPaths(ui) {
  const dirs = readdirSync(`${ui}/src/components`).filter((d) => existsSync(`${ui}/src/components/${d}/index.tsx`));
  return Object.fromEntries(dirs.sort().map((d) => [d.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join(''), `src/components/${d}/index.tsx`]));
}

const paletteUsage = (notes, palette, tone) =>
  `${notes.palettes?.[palette] ?? palette}, tone ${tone}. Reference tier: reach for a \`kui-color-*\` role instead.`;

// A colour's value in the artifact, one scheme of it: a literal, or a
// reference to another of the artifact's colours, as `{kui-color-ink}`. A
// role aliasing a colour of the other scheme, such as the inverse error, has
// no such reference, so it goes out as the literal it resolves to.
function colorValue(src, theme, key) {
  const v = src.semantic[theme][key].$value;
  const palette = /^\{color\.(\w+)\.(\d+)\}$/.exec(v);
  if (palette) return `{${paletteName(v)}}`;
  const m = /^\{semantic\.(light|dark)\.(\w+)\}$/.exec(v);
  if (!m) return v;
  return m[1] === theme ? `{kui-color-${kebab(m[2])}}` : resolveColor(src, m[1], m[2]);
}

function resolveColor(src, theme, key) {
  const v = src.semantic[theme][key].$value;
  const m = /^\{semantic\.(light|dark)\.(\w+)\}$/.exec(v);
  return m ? resolveColor(src, m[1], m[2]) : v;
}

// A shadow token's layers, following an alias to the token it names.
function shadowAt(src, ref) {
  let v = ref;
  while (typeof v === 'string') {
    const path = v.replace(/^\{|\}$/g, '').split('.');
    v = path.reduce((o, k) => o[k], src).$value;
  }
  return v;
}

// In the order Kanso's design system lists them: one group per face.
const KANSO_GROUPS = [['voice', 'Voice'], ['plain', 'Interface'], ['mono', 'Figures']];

/** The artifact's tokens.json for a token file and its notes. */
export function toArtifact(src, notes, meta = {}, { lenient = false } = {}) {
  const usage = (name, fallback) => notes.tokens[name] ?? fallback;
  const light = src.semantic.light;
  const roles = [
    ...KANSO_ORDER.filter((r) => r in light && !ROLE_ORDER.includes(r)),
    ...ROLE_ORDER.filter((r) => r in light),
    ...own(light).filter((r) => !ROLE_ORDER.includes(r) && !KANSO_ORDER.includes(r)).sort(),
  ];
  const color = roles.map((r) => {
    const name = `kui-color-${kebab(r)}`;
    return { name, usage: usage(name, ''), value: { dark: colorValue(src, 'dark', r), light: colorValue(src, 'light', r) } };
  });
  for (const palette of own(src.color ?? {})) {
    for (const tone of own(src.color[palette])) {
      const name = `color-${kebab(palette)}-${tone}`;
      color.push({ name, usage: usage(name, paletteUsage(notes, palette, tone)), value: src.color[palette][tone].$value.toLowerCase() });
    }
  }
  // A token file from before the product colours moved out to each product's
  // own package holds them under product.*. Built as a pull's base, it lists
  // them as the artifact did then, so a pull finds them unedited; today's file
  // has none, and one that gains the group again is a mistake worth stopping on.
  if (src.product && !lenient) throw new Error('the token file has a product group: a product keeps its colours in its own package');
  for (const product of own(src.product ?? {})) {
    for (const r of own(src.product[product].light)) {
      const name = `${product}-${kebab(r)}`;
      color.push({ name, usage: usage(name, ''), value: { dark: src.product[product].dark[r].$value, light: src.product[product].light[r].$value } });
    }
  }

  const weights = Object.fromEntries(own(src.typography.fontWeight).map((k) => [k, src.typography.fontWeight[k].$value]));
  const styleOf = (name, s) => ({
    family: leaf(s.font.$value),
    fontSize: s.size.$value,
    fontWeight: weights[leaf(s.weight.$value)],
    letterSpacing: s.tracking.$value,
    lineHeight: s.lineHeight.$value,
    name,
    sample: notes.styles[name].sample,
    usage: notes.styles[name].usage,
  });
  const scale = src.typography.scale;
  const groups = TYPE_GROUPS.map((g) => {
    const styles = ['Large', 'Medium', 'Small'].map((size) => styleOf(g + size, scale[g + size]));
    return { family: styles[0].family, name: g[0].toUpperCase() + g.slice(1), styles };
  });
  // Kanso's own styles, in the groups its design system lists them in: one
  // per face.
  const kansoStyles = own(src.typography.style ?? {}).map((k) => styleOf(kebab(k), src.typography.style[k]));
  for (const [family, name] of KANSO_GROUPS) {
    const styles = kansoStyles.filter((s) => s.family === family);
    if (styles.length) groups.push({ family, name, styles });
  }
  const families = Object.fromEntries(['brand', 'plain', 'mono', 'voice'].filter((k) => k in src.typography.fontFamily).map((k) => [k, stack(src.typography.fontFamily[k].$value)]));

  const dims = (group, prefix, steps) => [
    // A token file from before a step was added lacks it. Built as a pull's
    // base, it builds without it; today's file has every step, or it is a
    // mistake worth stopping on.
    ...steps.filter((k) => {
      if (k in src[group].component) return true;
      if (lenient) return false;
      throw new Error(`the token file has no ${group}.component.${k}`);
    }).map((k) => {
      const name = `${prefix}-${kebab(k)}`;
      return { name, usage: usage(name, ''), value: src[group].primitive[leaf(src[group].component[k].$value)].$value };
    }),
    ...own(src[group].kanso ?? {}).map((k) => {
      const name = `${prefix}-kanso-${kebab(k)}`;
      return { name, usage: usage(name, ''), value: src[group].primitive[leaf(src[group].kanso[k].$value)].$value };
    }),
  ];
  // A shadow is one value in a file from before the shadows took one per
  // scheme, and a pair after.
  const shadowValue = (lightRef, darkRef) => (darkRef === undefined ? shadowCss(shadowAt(src, lightRef)) : { dark: shadowCss(shadowAt(src, darkRef)), light: shadowCss(shadowAt(src, lightRef)) });
  const shadow = [
    ...[1, 2, 3, 4, 5].map((i) => {
      const name = `kui-shadow-elevation${i}`;
      return { name, usage: usage(name, ''), value: shadowValue(src.shadow[String(i)].$value, src.shadow.dark?.[String(i)].$value) };
    }),
    ...own(src.shadow.kanso?.light ?? {}).map((k) => {
      const name = `kui-shadow-kanso-${k}`;
      return { name, usage: usage(name, ''), value: shadowValue(src.shadow.kanso.light[k].$value, src.shadow.kanso.dark[k].$value) };
    }),
  ];
  const opacity = [
    ...own(src.stateLayerOpacity)
      .filter((k) => k !== 'kanso')
      .map((k) => {
        const name = `kui-state-layer-opacity-${kebab(k)}`;
        return { name, usage: usage(name, ''), value: String(src.stateLayerOpacity[k].$value) };
      }),
    ...own(src.stateLayerOpacity.kanso ?? {}).map((k) => {
      const name = `kui-state-layer-opacity-kanso-${kebab(k)}`;
      return { name, usage: usage(name, ''), value: String(src.stateLayerOpacity.kanso[k].$value) };
    }),
  ];

  return {
    name: 'Kanso UI',
    version: 1,
    color: { themes: [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }], tokens: color },
    type: { fonts: FONTS, families, groups },
    spacing: { note: notes.families.spacing, tokens: dims('spacing', 'kui-spacing', SPACING_STEPS) },
    radius: { note: notes.families.radius, tokens: dims('radii', 'kui-radius', RADIUS_STEPS) },
    shadow: { note: notes.families.shadow, tokens: shadow },
    sizing: { note: notes.families.sizing, tokens: dims('sizing', 'kui-sizing', own(src.sizing.component)) },
    opacity: { note: notes.families.opacity, tokens: opacity },
    // Two repositories feed the artifact. The tokens are this one's, so
    // `repo`, `ref` and `paths` name it, and `ref` is the commit a pull
    // merges against. The components, the fonts and the bundle are
    // kanso-ui's, so `components` holds paths in that repository, and
    // `refs` records the kanso-ui commit beside this one's: the commit
    // kanso-ui's half of the sync diffs against to find the previews to
    // update.
    meta: {
      source: 'github',
      repo: REPO,
      ref: meta.ref ?? 'main',
      package: '.',
      paths: { tokens: ['src/tokens/design.tokens.json'], fonts: [], assets: [], docs: ['README.md', 'AGENTS.md'] },
      components: meta.components ?? {},
      refs: { [REPO]: meta.ref ?? 'main', ...(meta.uiRef ? { [UI_REPO]: meta.uiRef } : {}) },
      synced: meta.synced ?? new Date().toISOString().slice(0, 10),
    },
  };
}

// Flattens an artifact tokens.json into "<kind> <name> <field>" -> value, the
// unit the three-way comparison works in.
function flatten(t) {
  const out = new Map();
  const put = (key, v) => out.set(key, JSON.stringify(v));
  for (const tok of t.color?.tokens ?? []) {
    const v = tok.value;
    if (typeof v === 'string') put(`color ${tok.name} value`, { dark: v, light: v });
    else put(`color ${tok.name} value`, { dark: v.dark ?? v.light, light: v.light });
    put(`color ${tok.name} usage`, tok.usage ?? '');
  }
  for (const g of t.type?.groups ?? []) {
    for (const s of g.styles) {
      for (const f of ['family', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'sample', 'usage']) put(`style ${s.name} ${f}`, s[f] ?? (f === 'family' ? g.family : undefined));
    }
  }
  for (const [k, v] of Object.entries(t.type?.families ?? {})) put(`family ${k} value`, v);
  for (const fam of ['spacing', 'radius', 'shadow', 'sizing', 'opacity']) {
    put(`note ${fam} value`, t[fam]?.note ?? '');
    for (const tok of t[fam]?.tokens ?? []) {
      put(`${fam} ${tok.name} value`, tok.value);
      put(`${fam} ${tok.name} usage`, tok.usage ?? '');
    }
  }
  return out;
}

function findPrimitive(group, value, src) {
  const prims = src[group].primitive;
  const hit = own(prims).find((k) => prims[k].$value === value);
  if (hit) return hit;
  const px = /^(\d+)px$/.exec(value);
  if (px && !(px[1] in prims)) {
    prims[px[1]] = { $value: value };
    return px[1];
  }
  return null;
}

// A colour as a token file value: a literal the libraries can draw, or a
// reference to another colour of the same scheme.
const LITERAL = /^(#[0-9a-f]{3,8}|(rgba?|hsla?)\([^()]*\))$/i;

// The type style an artifact name stands for: a Material Design role by its
// own name, a Kanso style by Kanso's (`t-hero` is typography.style.tHero).
const styleOf = (src, name) => src.typography.scale[name] ?? (name.startsWith('t-') ? src.typography.style?.[camel(name)] : undefined);

// Applies one artifact field to the token file or the notes; returns null when
// it landed, or why it could not.
function apply(key, raw, src, notes) {
  const [kind, name, field] = key.split(' ');
  const value = raw === undefined ? undefined : JSON.parse(raw);
  if (value === undefined) return 'removed in the artifact';
  if (field === 'usage') {
    if (kind === 'style') return (notes.styles[name].usage = value), null;
    notes.tokens[name] = value;
    return null;
  }
  if (kind === 'note') return (notes.families[name] = value), null;
  if (kind === 'style') {
    const s = styleOf(src, name);
    if (!s) return 'a type style the token file does not have';
    if (field === 'sample') return (notes.styles[name].sample = value), null;
    if (field === 'family') {
      if (!(value in src.typography.fontFamily)) return `no font family "${value}"`;
      return (s.font.$value = `{typography.fontFamily.${value}}`), null;
    }
    if (field === 'fontWeight') {
      const w = own(src.typography.fontWeight).find((k) => String(src.typography.fontWeight[k].$value) === String(value));
      if (!w) return `no font weight token is ${value}`;
      return (s.weight.$value = `{typography.fontWeight.${w}}`), null;
    }
    const target = { fontSize: 'size', letterSpacing: 'tracking', lineHeight: 'lineHeight' }[field];
    return (s[target].$value = value), null;
  }
  if (kind === 'family') {
    if (!(name in src.typography.fontFamily)) return 'a font family the token file does not have';
    return (src.typography.fontFamily[name].$value = unstack(value)), null;
  }
  if (kind === 'color') {
    const role = /^kui-color-([a-z0-9-]+)$/.exec(name);
    if (!role || !(camel(role[1]) in src.semantic.light)) return 'a colour the token file does not have';
    const r = camel(role[1]);
    // Only the scheme the artifact changed is written, so the other keeps the
    // alias it had, a cross-scheme one such as the inverse error's included.
    const next = {};
    for (const theme of ['light', 'dark']) {
      const v = value[theme];
      if (v === colorValue(src, theme, r)) continue;
      const ref = /^\{kui-color-([a-z0-9-]+)\}$/.exec(v);
      if (ref && camel(ref[1]) in src.semantic[theme]) next[theme] = `{semantic.${theme}.${camel(ref[1])}}`;
      else if (LITERAL.test(v)) next[theme] = v;
      else return `a colour is a literal or another colour; ${theme} is ${v}`;
    }
    for (const [theme, v] of Object.entries(next)) src.semantic[theme][r].$value = v;
    return null;
  }
  if (kind === 'opacity') {
    const step = name.replace(/^kui-state-layer-opacity-/, '');
    const kanso = /^kanso-(.+)$/.exec(step);
    const group = kanso ? src.stateLayerOpacity.kanso : src.stateLayerOpacity;
    const k = camel(kanso ? kanso[1] : step);
    if (!group || k === 'kanso' || !(k in group)) return 'an opacity the token file does not have';
    const n = Number(value);
    if (!(n >= 0 && n <= 1)) return `an opacity is a number from 0 to 1, not ${value}`;
    return (group[k].$value = n), null;
  }
  if (kind === 'shadow') {
    const level = /^kui-shadow-elevation(\d)$/.exec(name)?.[1];
    const kanso = /^kui-shadow-kanso-(\w+)$/.exec(name)?.[1];
    const at = level && src.shadow[level] ? { dark: src.shadow.dark?.[level], light: src.shadow[level] } : kanso && src.shadow.kanso?.light[kanso] ? { dark: src.shadow.kanso.dark[kanso], light: src.shadow.kanso.light[kanso] } : null;
    if (!at) return 'a shadow the token file does not have';
    const sides = typeof value === 'string' ? { dark: value, light: value } : value;
    const next = {};
    for (const theme of ['light', 'dark']) {
      if (!at[theme]) continue;
      if (sides[theme] === shadowCss(shadowAt(src, at[theme].$value))) continue;
      const layers = unshadow(sides[theme] ?? '');
      if (!layers) return `a shadow is layers of "x y blur spread colour", not ${sides[theme]}`;
      next[theme] = layers;
    }
    for (const [theme, layers] of Object.entries(next)) at[theme].$value = layers;
    return null;
  }
  const group = { radius: 'radii', sizing: 'sizing', spacing: 'spacing' }[kind];
  if (!group) return `a ${kind} token the token file does not have`;
  const step = name.replace(`kui-${kind}-`, '');
  const kanso = /^kanso-(.+)$/.exec(step);
  const steps = kanso ? src[group].kanso : src[group].component;
  const k = camel(kanso ? kanso[1] : step);
  if (!steps || !(k in steps)) return `a ${kind} token the token file does not have`;
  const prim = findPrimitive(group, value, src);
  if (!prim) return `no ${group} primitive is ${value}, and only an Npx value can add one`;
  steps[k].$value = `{${group}.primitive.${prim}}`;
  return null;
}

/**
 * Applies the artifact's edits since `base` to `head`. A field the artifact
 * left as it was at base is the repository's to keep; a field it changed wins,
 * and if the repository also changed it the clash is reported.
 */
export function pull({ artifact, base, head }) {
  const src = clone(head.src);
  const notes = clone(head.notes);
  const was = flatten(toArtifact(base.src, base.notes, {}, { lenient: true }));
  const repo = flatten(toArtifact(head.src, head.notes));
  const now = flatten(artifact);
  const changed = [];
  const clashes = [];
  const unmapped = [];
  for (const key of new Set([...was.keys(), ...now.keys()])) {
    if (now.get(key) === was.get(key)) continue;
    if (!was.has(key)) {
      const token = key.split(' ').slice(0, 2).join(' ');
      if (!unmapped.some((u) => u.key === token)) unmapped.push({ key: token, reason: 'added in the artifact', value: now.get(key) });
      continue;
    }
    // A token the repository has removed since base, such as a product colour
    // that moved to the product's own package, stays removed: an edit the
    // artifact made to it, its usage note included, is a person's to decide.
    if (!repo.has(key)) {
      unmapped.push({ key, reason: 'removed in the repository', value: now.get(key) });
      continue;
    }
    if (repo.get(key) !== was.get(key) && repo.get(key) !== now.get(key)) clashes.push({ artifact: now.get(key), key, repository: repo.get(key) });
    const reason = apply(key, now.get(key), src, notes);
    if (reason) unmapped.push({ key, reason, value: now.get(key) });
    else changed.push({ from: repo.get(key), key, to: now.get(key) });
  }
  return { changed, clashes, notes, src, unmapped };
}

// The commit of this repository whose build the artifact is closest to: the
// one an artifact written from another repository was last synced from, with
// only the artifact's own edits between them. The newest wins a tie.
//
// It refuses rather than guess. In a shallow clone the commit the artifact
// came from is missing, and the closest left would be the head itself, so a
// pull would take the artifact's stale values for edits. Commits up to the
// artifact's own `meta.synced` date come first. A file older than this
// repository's history has none: the live artifact's, which kanso-ui wrote on
// 2026-10-15, matches 20201bd, committed here on 2026-10-21, when the tokens
// moved. For such a file every commit is a candidate. Either way a best match
// that differs in more than MAX_BASE_DIFFERENCES fields is no base at all.
const MAX_BASE_DIFFERENCES = 50;

export function findBase(artifact, fallbackNotes, root = ROOT) {
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
    throw new Error('this clone is shallow, so the commit the artifact was synced from may be missing: fetch full history (git fetch --unshallow) or pass --base');
  }
  const synced = /^\d{4}-\d{2}-\d{2}$/.test(artifact.meta?.synced ?? '') ? artifact.meta.synced : undefined;
  const log = (...until) => git('log', '--format=%H', ...until, '--', 'src/tokens/design.tokens.json', '.design-sync/artifact/notes.json').split('\n').filter(Boolean);
  const before = synced ? log(`--until=${synced} 23:59:59`) : [];
  const shas = before.length ? before : log();
  const now = flatten(artifact);
  let best;
  for (const sha of shas) {
    const src = atRef(sha, 'src/tokens/design.tokens.json', undefined, root);
    if (!src) continue;
    let built;
    try {
      built = flatten(toArtifact(src, atRef(sha, '.design-sync/artifact/notes.json', fallbackNotes, root), {}, { lenient: true }));
    } catch {
      continue;
    }
    let differences = 0;
    for (const key of new Set([...built.keys(), ...now.keys()])) if (built.get(key) !== now.get(key)) differences++;
    if (!best || differences < best.differences) best = { differences, sha: sha.slice(0, 7) };
  }
  if (!best) throw new Error('no commit of this repository builds an artifact: pass --base');
  if (best.differences > MAX_BASE_DIFFERENCES) {
    throw new Error(`the closest commit, ${best.sha}, differs from the artifact in ${best.differences} fields, more than the ${MAX_BASE_DIFFERENCES} an artifact's own edits could explain: pass --base`);
  }
  return best;
}

function atRef(sha, path, fallback, root = ROOT) {
  try {
    return JSON.parse(execFileSync('git', ['-C', root, 'show', `${sha}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    return fallback;
  }
}

// The token file keeps its own key order and escapes, and a JavaScript object
// would not: integer-like keys such as palette tones jump ahead of
// "$description". So a pull edits the file's text in place, value by value,
// and lets oxfmt rewrap what it touched.
function spans(text) {
  const map = new Map();
  let i = 0;
  const ws = () => {
    while (/\s/.test(text[i])) i++;
  };
  const str = () => {
    const s = i++;
    while (text[i] !== '"') i += text[i] === '\\' ? 2 : 1;
    i++;
    return JSON.parse(text.slice(s, i));
  };
  const value = (path) => {
    ws();
    const start = i;
    const node = { children: [], start };
    if (text[i] === '{') {
      i++;
      ws();
      while (text[i] !== '}') {
        ws();
        const keyStart = i;
        const key = str();
        ws();
        i++; // the colon
        const child = value([...path, key]);
        node.children.push({ end: child.end, key, keyStart });
        ws();
        if (text[i] === ',') i++;
        ws();
      }
      i++;
    } else if (text[i] === '[') {
      i++;
      ws();
      let n = 0;
      while (text[i] !== ']') {
        value([...path, n++]);
        ws();
        if (text[i] === ',') i++;
        ws();
      }
      i++;
    } else if (text[i] === '"') {
      str();
    } else {
      while (i < text.length && !/[\s,\]}]/.test(text[i])) i++;
    }
    node.end = i;
    map.set(JSON.stringify(path), node);
    return node;
  };
  value([]);
  return map;
}

function edits(a, b, path = [], out = []) {
  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  if (isObj(a) && isObj(b)) {
    for (const key of Object.keys(b)) {
      if (!(key in a)) out.push({ key, path, type: 'insert', value: b[key] });
      else edits(a[key], b[key], [...path, key], out);
    }
  } else if (JSON.stringify(a) !== JSON.stringify(b)) {
    out.push({ path, type: 'replace', value: b });
  }
  return out;
}

export function patchText(text, before, after) {
  const map = spans(text);
  const ops = [];
  for (const e of edits(before, after)) {
    const node = map.get(JSON.stringify(e.path));
    if (e.type === 'replace') {
      ops.push({ at: node.start, end: node.end, text: JSON.stringify(e.value) });
      continue;
    }
    // A new key goes before the first sibling that sorts after it, numerically
    // where both are numbers, so a new primitive lands in its place on the scale.
    const later = node.children.find((c) => !c.key.startsWith('$') && (/^\d+$/.test(c.key) && /^\d+$/.test(e.key) ? Number(c.key) > Number(e.key) : c.key > e.key));
    const entry = `${JSON.stringify(e.key)}: ${JSON.stringify(e.value, null, 2)}`;
    if (later) ops.push({ at: later.keyStart, end: later.keyStart, text: `${entry}, ` });
    else if (node.children.length) ops.push({ at: node.children.at(-1).end, end: node.children.at(-1).end, text: `, ${entry}` });
    else ops.push({ at: node.start + 1, end: node.start + 1, text: entry });
  }
  ops.sort((x, y) => y.at - x.at);
  let out = text;
  for (const op of ops) out = out.slice(0, op.at) + op.text + out.slice(op.end);
  return out;
}

function sortKeys(o) {
  if (Array.isArray(o)) return o.map(sortKeys);
  if (o && typeof o === 'object') return Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])]));
  return o;
}

function check() {
  const src = readJson(TOKENS_PATH);
  const notes = readJson(NOTES_PATH);
  const head = { notes, src };
  const built = toArtifact(src, notes, { ref: 'main@check' });
  const same = pull({ artifact: built, base: head, head });
  const fail = [];
  if (same.changed.length || same.unmapped.length) fail.push(`an unedited build pulled changes: ${JSON.stringify([...same.changed, ...same.unmapped].slice(0, 3))}`);
  const edit = (fn) => {
    const a = clone(built);
    fn(a);
    return pull({ artifact: a, base: head, head });
  };
  const tok = (a, fam, name) => (fam === 'color' ? a.color.tokens : a[fam].tokens).find((t) => t.name === name);
  const style = (a, name) => a.type.groups.flatMap((g) => g.styles).find((s) => s.name === name);
  const layer = { color: 'rgba(0, 0, 0, 0.2)', offsetX: '0px', offsetY: '2px', blur: '4px', spread: '0px' };
  const cases = [
    ['role', (a) => (tok(a, 'color', 'kui-color-primary').value.light = '{kui-color-container}'), (r) => r.src.semantic.light.primary.$value === '{semantic.light.container}' && r.src.semantic.dark.primary.$value === src.semantic.dark.primary.$value],
    ['kanso colour', (a) => (tok(a, 'color', 'kui-color-paper').value.light = '#fbfbfb'), (r) => r.src.semantic.light.paper.$value === '#fbfbfb' && r.src.semantic.dark.paper.$value === src.semantic.dark.paper.$value],
    ['a colour with alpha', (a) => (tok(a, 'color', 'kui-color-scrim').value.dark = 'rgba(0, 0, 0, 0.5)'), (r) => r.src.semantic.dark.scrim.$value === 'rgba(0, 0, 0, 0.5)'],
    ['a cross-scheme alias kept', (a) => (tok(a, 'color', 'kui-color-inverse-error').value.light = '#ffb4ab'), (r) => r.src.semantic.light.inverseError.$value === '#ffb4ab' && r.src.semantic.dark.inverseError.$value === src.semantic.dark.inverseError.$value],
    ['usage', (a) => (tok(a, 'color', 'kui-color-surface').usage = 'Edited.'), (r) => r.notes.tokens['kui-color-surface'] === 'Edited.'],
    ['spacing', (a) => (tok(a, 'spacing', 'kui-spacing-lg').value = '20px'), (r) => r.src.spacing.component.lg.$value === '{spacing.primitive.20}'],
    ['a step between steps', (a) => (tok(a, 'spacing', 'kui-spacing-xs-plus').value = '8px'), (r) => r.src.spacing.component.xsPlus.$value === '{spacing.primitive.8}'],
    ['kanso spacing', (a) => (tok(a, 'spacing', 'kui-spacing-kanso-xl').value = '24px'), (r) => r.src.spacing.kanso.xl.$value === '{spacing.primitive.24}' && r.src.spacing.component.xl.$value === src.spacing.component.xl.$value],
    ['new primitive', (a) => (tok(a, 'radius', 'kui-radius-md').value = '10px'), (r) => r.src.radii.component.md.$value === '{radii.primitive.10}' && r.src.radii.primitive['10'].$value === '10px'],
    ['kanso radius', (a) => (tok(a, 'radius', 'kui-radius-kanso-2xl').value = '32px'), (r) => r.src.radii.kanso['2xl'].$value === '{radii.primitive.32}' && r.src.radii.primitive['32'].$value === '32px'],
    ['sizing', (a) => (tok(a, 'sizing', 'kui-sizing-control-sm').value = '48px'), (r) => r.src.sizing.component.controlSm.$value === '{sizing.primitive.48}'],
    ['kanso sizing', (a) => (tok(a, 'sizing', 'kui-sizing-kanso-row-compact').value = '48px'), (r) => r.src.sizing.kanso.rowCompact.$value === '{sizing.primitive.48}'],
    ['shadow', (a) => (tok(a, 'shadow', 'kui-shadow-elevation1').value.light = '0px 2px 4px 0px rgba(0, 0, 0, 0.2)'), (r) => JSON.stringify(r.src.shadow['1'].$value) === JSON.stringify([layer]) && r.src.shadow.dark['1'].$value === src.shadow.dark['1'].$value],
    ['kanso shadow', (a) => (tok(a, 'shadow', 'kui-shadow-kanso-2').value.dark = '0px 2px 4px 0px rgba(0, 0, 0, 0.2)'), (r) => JSON.stringify(r.src.shadow.kanso.dark['2'].$value) === JSON.stringify([layer]) && JSON.stringify(r.src.shadow.kanso.light['2'].$value) === JSON.stringify(src.shadow.kanso.light['2'].$value)],
    ['opacity', (a) => (tok(a, 'opacity', 'kui-state-layer-opacity-hover').value = '0.12'), (r) => r.src.stateLayerOpacity.hover.$value === 0.12],
    ['kanso opacity', (a) => (tok(a, 'opacity', 'kui-state-layer-opacity-kanso-pressed').value = '0.16'), (r) => r.src.stateLayerOpacity.kanso.pressed.$value === 0.16],
    ['type size', (a) => (style(a, 'bodyLarge').fontSize = '17px'), (r) => r.src.typography.scale.bodyLarge.size.$value === '17px'],
    ['type weight', (a) => (style(a, 'bodyLarge').fontWeight = 500), (r) => r.src.typography.scale.bodyLarge.weight.$value === '{typography.fontWeight.medium}'],
    ['kanso style', (a) => (style(a, 't-hero').fontSize = '56px'), (r) => r.src.typography.style.tHero.size.$value === '56px'],
    ['kanso style weight', (a) => (style(a, 't-section').fontWeight = 400), (r) => r.src.typography.style.tSection.weight.$value === '{typography.fontWeight.regular}'],
    ['family', (a) => (a.type.families.plain = "'Inter', system-ui, sans-serif"), (r) => JSON.stringify(r.src.typography.fontFamily.plain.$value) === '["Inter","system-ui","sans-serif"]'],
    ['unmapped', (a) => a.color.tokens.push({ name: 'brand-accent', value: '#ff0000' }), (r) => r.unmapped.length === 1 && r.changed.length === 0],
  ];
  for (const [label, fn, ok] of cases) {
    const r = edit(fn);
    if (!ok(r)) fail.push(`${label}: ${JSON.stringify({ changed: r.changed, unmapped: r.unmapped })}`);
  }
  // The text patch reproduces the object edit without reordering the file.
  const text = readFileSync(TOKENS_PATH, 'utf8');
  for (const [label, fn] of cases.filter(([label]) => !['usage', 'unmapped'].includes(label))) {
    const r = edit(fn);
    const patched = patchText(text, src, r.src);
    if (JSON.stringify(sortKeys(JSON.parse(patched))) !== JSON.stringify(sortKeys(r.src))) fail.push(`${label}: the text patch disagrees with the edit`);
  }
  if (patchText(text, src, src) !== text) fail.push('an empty patch changed the text');
  // A repository edit the artifact never touched survives a pull.
  const moved = clone(src);
  moved.semantic.light.paper.$value = '#000001';
  const kept = pull({ artifact: built, base: head, head: { notes, src: moved } });
  if (kept.src.semantic.light.paper.$value !== '#000001' || kept.changed.length) fail.push('a repository edit was reverted by a pull');
  // A base from before the product colours moved out lists them, as the
  // artifact still may: unedited they pull nothing back, and an edit to one,
  // its value or its usage note, stays out of both files and is reported.
  const withProduct = clone(src);
  const sampleRoles = (theme) => ({ accent: { $value: theme === 'light' ? '#6b3fa0' : '#cdb0f5' }, onAccent: { $value: theme === 'light' ? '#ffffff' : '#2a0d4a' } });
  withProduct.product = { $type: 'color', sample: { dark: sampleRoles('dark'), light: sampleRoles('light') } };
  const oldNotes = { ...notes, tokens: { ...notes.tokens, 'sample-accent': 'An older note.' } };
  const oldBase = { notes: oldNotes, src: withProduct };
  const oldBuild = toArtifact(withProduct, oldNotes, {}, { lenient: true });
  if (!oldBuild.color.tokens.some((t) => t.name === 'sample-accent')) fail.push('a base with product colours did not list them');
  const untouched = pull({ artifact: oldBuild, base: oldBase, head });
  if (untouched.changed.length || untouched.unmapped.length || untouched.src.product) fail.push(`unedited product colours pulled changes: ${JSON.stringify([...untouched.changed, ...untouched.unmapped].slice(0, 3))}`);
  const touched = clone(oldBuild);
  tok(touched, 'color', 'sample-accent').value.light = '#123456';
  tok(touched, 'color', 'sample-accent').usage = 'Edited.';
  const kept2 = pull({ artifact: touched, base: oldBase, head });
  if (kept2.src.product || 'sample-accent' in kept2.notes.tokens || kept2.changed.length || kept2.unmapped.filter((u) => u.reason === 'removed in the repository').length !== 2) fail.push(`an edited product colour came back: ${JSON.stringify({ changed: kept2.changed, unmapped: kept2.unmapped })}`);
  try {
    toArtifact(withProduct, notes);
    fail.push('a token file with a product group built');
  } catch {}
  // Today's file builds only whole: a step dropped by mistake stops the build,
  // and only a pull's base, an older file, builds without it.
  const dropped = clone(src);
  delete dropped.spacing.component.xsPlus;
  try {
    toArtifact(dropped, notes);
    fail.push('a step missing from the token file built without it');
  } catch {
    if (!toArtifact(dropped, notes, {}, { lenient: true })) fail.push('a base missing a step did not build');
  }
  // The base finder refuses rather than guess: in a shallow clone, before any
  // commit the artifact could have come from, and when the closest commit is
  // too far off to be its base.
  const dir = mkdtempSync(`${tmpdir()}/tokens-check-`);
  try {
    const run = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=check', '-c', 'user.email=check@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, stdio: 'ignore' });
    const only = `${dir}/only-head`;
    for (const path of ['src/tokens', '.design-sync/artifact']) mkdirSync(`${only}/${path}`, { recursive: true });
    cpSync(TOKENS_PATH, `${only}/src/tokens/design.tokens.json`);
    cpSync(NOTES_PATH, `${only}/.design-sync/artifact/notes.json`);
    run(only, 'init', '-q');
    // An older commit with five notes of its own, then the head, which an
    // unedited build matches exactly.
    const older = clone(notes);
    for (const name of Object.keys(older.tokens).slice(0, 5)) older.tokens[name] = `${older.tokens[name]} Older.`;
    writeFileSync(`${only}/.design-sync/artifact/notes.json`, JSON.stringify(older));
    run(only, 'add', '.');
    execFileSync('git', ['-c', 'user.name=check', '-c', 'user.email=check@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'older'], { cwd: only, env: { ...process.env, GIT_AUTHOR_DATE: '2020-01-01T12:00:00Z', GIT_COMMITTER_DATE: '2020-01-01T12:00:00Z' }, stdio: 'ignore' });
    cpSync(NOTES_PATH, `${only}/.design-sync/artifact/notes.json`);
    run(only, 'add', '.');
    run(only, 'commit', '-q', '-m', 'head');
    run(dir, 'clone', '-q', '--depth', '1', `file://${only}`, 'shallow');
    const foreign = (synced) => ({ ...built, meta: { ...built.meta, ref: 'main@0000000', repo: 'kanso-labs/kanso-ui', synced } });
    const refusal = (fn) => {
      try {
        fn();
        return null;
      } catch (error) {
        return error.message;
      }
    };
    if (!/shallow/.test(refusal(() => findBase(foreign(undefined), notes, `${dir}/shallow`)) ?? '')) fail.push('the base finder took a base in a shallow clone');
    if (findBase(foreign('2021-01-01'), notes, only).differences !== 5) fail.push('the base finder took a commit newer than the artifact');
    if (findBase(foreign('2019-01-01'), notes, only).differences !== 0) fail.push('the base finder found no base for an artifact older than the history');
    const far = foreign(undefined);
    far.color = { ...far.color, tokens: far.color.tokens.map((t) => ({ ...t, usage: `${t.usage} Edited.` })) };
    if (!/differs from the artifact/.test(refusal(() => findBase(far, notes, only)) ?? '')) fail.push('the base finder took a commit too far from the artifact');
    if (findBase(foreign(undefined), notes, only).differences !== 0) fail.push('the base finder missed the commit an unedited artifact came from');
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
  if (fail.length) {
    console.error(fail.join('\n'));
    process.exit(1);
  }
  console.log(`tokens.mjs check: round trip clean, ${cases.length} edits land, repository edits kept`);
}

const isCli = process.argv[1] && new URL(import.meta.url).pathname === process.argv[1];
const [cmd, file, ...rest] = isCli ? process.argv.slice(2) : [];
const flag = (name) => {
  const i = rest.indexOf(name);
  return i === -1 ? undefined : rest[i + 1];
};
if (cmd === 'build') {
  const ui = flag('--ui');
  const out = toArtifact(readJson(TOKENS_PATH), readJson(NOTES_PATH), { components: ui ? componentPaths(ui) : {}, ref: flag('--ref'), uiRef: flag('--ui-ref') });
  writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`wrote ${file}: ${out.color.tokens.length} colours, ${out.type.groups.reduce((n, g) => n + g.styles.length, 0)} type styles`);
} else if (cmd === 'pull') {
  const artifact = readJson(file);
  // meta.ref is a commit of this repository only once a sync from here has
  // written it; a file written from another repository names a commit that
  // is not here.
  const fromHere = artifact.meta?.repo === REPO;
  const head = { notes: readJson(NOTES_PATH), src: readJson(TOKENS_PATH) };
  // A file another repository wrote, such as kanso-ui before the token half
  // moved here, names no commit of this one, so the base is found instead.
  const found = flag('--base') || fromHere ? undefined : findBase(artifact, head.notes);
  const baseSha = flag('--base') ?? (fromHere ? /@([0-9a-f]{7,40})$/.exec(artifact.meta?.ref ?? '')?.[1] : found?.sha);
  if (!baseSha) throw new Error(fromHere ? 'no --base and no sha in the artifact meta.ref' : 'no commit of this repository builds anything like the artifact: pass --base');
  if (found) console.error(`base: ${found.sha}, the commit whose build is closest to the artifact (${found.differences} fields differ)`);
  const base = { notes: atRef(baseSha, '.design-sync/artifact/notes.json', head.notes), src: atRef(baseSha, 'src/tokens/design.tokens.json') };
  if (!base.src) throw new Error(`cannot read design.tokens.json at ${baseSha}`);
  const r = pull({ artifact, base, head });
  writeFileSync(TOKENS_PATH, patchText(readFileSync(TOKENS_PATH, 'utf8'), head.src, r.src));
  execFileSync(`${ROOT}node_modules/.bin/oxfmt`, [TOKENS_PATH], { stdio: ['ignore', 'ignore', 'inherit'] });
  // tokens.css and defaults.ts are generated from the token file; a pull that
  // left them behind would leave the package's tests reading the old values.
  if (r.changed.some((c) => !c.key.endsWith(' usage') && !c.key.startsWith('note ') && !c.key.endsWith(' sample'))) {
    execFileSync(process.execPath, [`${ROOT}scripts/build-tokens.mjs`], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
  }
  writeFileSync(NOTES_PATH, `${JSON.stringify(sortKeys(r.notes), null, 2)}\n`);
  console.log(JSON.stringify({ base: baseSha, changed: r.changed, clashes: r.clashes, unmapped: r.unmapped }, null, 2));
} else if (cmd === 'check') {
  check();
} else if (isCli) {
  console.error('usage: tokens.mjs build <out.json> [--ref main@<sha>] [--ui <kanso-ui checkout> --ui-ref main@<sha>] | pull <tokens.json> [--base <sha>] | check');
  process.exit(2);
}
