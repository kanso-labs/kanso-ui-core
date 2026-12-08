# AGENTS.md

Guidance for coding agents working in this repository.

## What this is

kanso-ui-core is the design data Kanso UI's two component libraries share:
[kanso-ui](https://github.com/kanso-labs/kanso-ui), for web apps, and
[react-native-kanso-ui](https://github.com/kanso-labs/react-native-kanso-ui),
for iOS and Android. The two libraries stay separate, each drawing its
components with its own platform's primitives. What they read in common is
published from here once, so neither keeps a copy of the other's.

**The package is data and types, and nothing else.** It renders nothing, imports
no React, and relies on no platform's globals: `tsconfig.lib.json` gives it
neither the DOM's types nor Node's, and tsdown builds it for the `neutral`
platform, so a browser bundle, Metro and Node can all load what it publishes.

**Neither library hands it on to an app.** Each takes it as a pinned
devDependency and bundles what it reads into its own `dist`, so an app installs
kanso-ui or react-native-kanso-ui and never this. That is why the package
declares no `dependencies`, `peerDependencies` or `optionalDependencies`:
anything listed there would reach no app through a devDependency, and a peer
would ask every app for one. `src/package.test.ts` fails if one is added.

**The design system's source of truth is the Kanso UI design system artifact**,
<https://claude.ai/artifact/TJSpYMBeBEMx1agnDVuZdv>. A person changes the design
system there, and a change made there reaches the libraries through a pull
request against the repository that holds the data. Its tokens take their values
from Kanso, Kanso Labs' design language: see "Kanso, the base" below.

## The design tokens

**`src/tokens/design.tokens.json` is the token source**, the W3C Design Tokens
(DTCG) file both libraries build from, `$extensions` → `voice` and its copy
guidelines included. `scripts/build-tokens.mjs` reads it through Style
Dictionary and writes two files beside it:

- `design.tokens.css`, published as `./tokens.css`: every `--kui-*` custom
  property at its light value on `:root`, and the colours and shadows again
  under `prefers-color-scheme: dark`. It is the override contract both libraries
  publish.
- `defaults.ts`, which the main entry re-exports in part: `light` and `dark`,
  each mapping every property to its value in CSS syntax; `breakpoints`, the
  window size classes in px, which are dp on native; the `KuiTheme` type, whose
  per-property JSDoc names each default; and `productRoles` and
  `productFollowers`, the product roles and every colour that follows one, which
  `defineProductTheme` reads (see below).

The source itself goes out as `./tokens.json`, unchanged.

**Neither generated file is committed.** `build`, `lint` and `test` run
`npm run tokens:build` first, so there is no copy to edit by hand or to leave
stale. `.gitignore`, ESLint's `globalIgnores` and oxlint's `ignorePatterns` all
name them. `src/tokens/defaults.test.ts` holds `light` and `dark` to the
stylesheet's `:root` blocks, and `breakpoints` to the source; `light` and `dark`
are typed `Required<KuiTheme>`, so `tsc -b` holds the type to the same keys.

**kanso-ui publishes this stylesheet byte for byte under its own `./tokens.css`,
banner included.** The generators are kanso-ui's and react-native-kanso-ui's,
moved here, so a change to a generator changes what both libraries ship. Diff
the built `dist/tokens.css` against the last release's before changing one. Both
libraries read the token file by its shape as well as by its values: kanso-ui's
`scripts/build-tokens.mjs` turns every `semantic.light` key into a colour and
reads `shadow.1` to `shadow.5`, and react-native-kanso-ui's theme resolver
accepts a property only under a group it knows (`color`, `motion`, `radius`,
`shadow`, `sizing`, `spacing`, `state-layer-opacity`, `typography`). A token
added outside those is a change in both.

## Kanso, the base

**The tokens are Kanso's.** Kanso is Kanso Labs' design language, published as
the
[Kanso design system artifact](https://claude.ai/artifact/Q7vryJF6rNENS7z5cCbEtD);
its `tokens.json` lists every token in light and dark, and this file holds them
converted to DTCG, names and values unchanged. They are the base rather than a
theme: the colour roles, the type roles and the elevation shadows the libraries
read today take Kanso's values, so a component renders in Kanso without
changing, and Kanso's own tokens sit beside them for the components to move to,
family by family.

- **Kanso's colours** are keys of `semantic.light` and `semantic.dark`, so
  `--kui-color-paper`, `--kui-color-ink`, `--kui-color-accent-soft` and the
  rest. Kanso's `surface` is `--kui-color-kanso-surface`, since Material
  Design's `surface` role holds the name at another value. `outline`,
  `positive`, `negative` and `scrim` are names both share, at Kanso's value.
- **Kanso's scales** sit under a `kanso` group in each family, published as
  `--kui-spacing-kanso-2xs`, `--kui-radius-kanso-xl`,
  `--kui-sizing-kanso-control-sm`, `--kui-shadow-kanso-1` and
  `--kui-state-layer-opacity-kanso-hover`: several of Kanso's step names are
  Material Design steps here at other values (Kanso's `radius-xl` is 20px, the
  role's 28px), and the family names are the ones react-native-kanso-ui reads.
  The Material Design steps keep their values: shape, spacing and sizing move
  when the components do.
- **Kanso's type styles** are `typography.style`, `--kui-typography-t-hero-size`
  and the rest of each style's properties; its serif is the `voice` family, and
  the weights gain `light` (300) and `semibold` (600). The figure styles,
  `t-figure-small` to `t-figure-hero-large`, are in the `mono` family, so every
  digit takes one width. The two largest set a figure whose digits must not
  shift as it changes, such as a running timer or a count: `t-figure-hero` at
  64/72, and `t-figure-hero-large` at 76/84 for a wide window, both at 400 with
  -1px tracking. No style carries `font-variant-numeric`; a component that draws
  a figure sets `tabular-nums` itself, or `fontVariant: ['tabular-nums']` on
  React Native.
- **Shadows take a value per scheme**: `shadow.1` to `shadow.5` are the light
  levels and `shadow.dark.1` to `5` the dark, each an alias of Kanso's
  `shadow.kanso.light` or `shadow.kanso.dark`. Level 1 is Kanso's shadow-1,
  level 2 shadow-2, and levels 3 to 5 shadow-3.

**The remap.** Each Material Design role is an alias of the Kanso token it
takes, in the same scheme. `src/tokens/kanso.test.ts` pins this table:

| Role                                                                                         | Kanso token                                                    |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `background`, `surface`, `surface-dim`                                                       | `paper`                                                        |
| `surface-container-lowest`, `-low`, `surface-container`, `-high`, `surface-bright`           | `kanso-surface`                                                |
| `surface-container-highest`, `surface-variant`                                               | `surface-sunken`                                               |
| `on-surface`, `on-background`                                                                | `ink`                                                          |
| `on-surface-variant`                                                                         | `ink-muted`                                                    |
| `outline`                                                                                    | `outline`                                                      |
| `outline-variant`                                                                            | `divider`                                                      |
| `primary`, `surface-tint`                                                                    | `accent`                                                       |
| `on-primary`                                                                                 | `on-accent`                                                    |
| `primary-container`, every `-fixed` and `-fixed-dim`, the `tertiary` fills                   | `accent-soft`                                                  |
| `on-primary-container`, every `on-…-fixed` and `on-…-fixed-variant`, the `on-tertiary` roles | `on-accent-soft`                                               |
| `inverse-primary`                                                                            | `accent-on-ink`                                                |
| `secondary`, `on-secondary-container`, `inverse-surface`                                     | `ink`                                                          |
| `on-secondary`, `inverse-on-surface`                                                         | `on-ink`                                                       |
| `secondary-container`                                                                        | `container`                                                    |
| `positive`, `positive-container`, `on-positive-container`                                    | `positive`, `positive-soft`, `on-positive-soft`                |
| `negative`, `negative-container`, `on-negative-container`                                    | `negative`, `negative-soft`, `on-negative-soft`                |
| `on-positive`, `on-negative`                                                                 | `paper`                                                        |
| `error`, `on-error`, `error-container`, `on-error-container`                                 | `critical`, `on-critical`, `critical-soft`, `on-critical-soft` |
| `inverse-error`                                                                              | the other scheme's `critical`                                  |
| `scrim`                                                                                      | `scrim`                                                        |
| `shadow`                                                                                     | black, the colour of every Kanso shadow                        |

The type roles keep their sizes; display, headline and title-large take Kanso's
voice, Roboto Serif at weight 300, and the rest stay in Roboto Flex. Kanso's
`t-section` is title-large's size already.

**The product roles default to ink.** Kanso Labs' brand is ink and paper with no
colour of its own, and each product brings one. The base fills the product roles
from the neutrals: `accent` is `ink`, `on-accent` and `accent-on-ink` are
`on-ink`, `accent-soft` is `container` and `on-accent-soft` is `ink`. **The
spotlight stays deep in dark mode on purpose**: it is `ink` in light and
`container`'s dark value, #2b2b2b, in dark, so its content stays white in both
schemes, as Kanso draws it; `on-spotlight-button` is #1a1a1a in both, ink on the
paper pill.

**The tonal fill keeps its label at 4.5:1 when pressed.** The spotlight card's
tonal action draws `on-spotlight` on `spotlight-tonal` over `spotlight`, and its
hover and pressed layers in `on-spotlight` at Kanso's state-layer strengths, 8%
and 12%. The base sets its own fill, translucent white, which clears all three.
A demo scheme or a product palette that sets a spotlight without a fill of its
own has one worked out by `tonalFill` in `src/contrast.ts`: as much of
`on-spotlight` mixed into `spotlight`, up to Kanso's 16%, as keeps
`on-spotlight` at 4.55:1 under the pressed layer, written as an opaque
`#rrggbb`. **The search aims above WCAG's bar on purpose**: browsers differ by a
step of rounding when they composite a translucent layer, and a label held at
4.502:1, as Nordic's pressed label was, drops below 4.5:1 with one channel a
step off. The pairs, `defineProductTheme` and the tests still hold every label
to 4.5:1; only the search aims for 4.55:1, so a fill it works out keeps the
margin. The base's translucent white, laid over a scheme's own spotlight, left
Editorial's label at 4.43:1 at rest. `src/contrast.ts` holds the label to 4.5:1
at rest, under hover and when pressed, a ground such as
`on-spotlight at pressed over spotlight-tonal over spotlight` painting each
layer over the one below it, and `src/spotlight-tonal.test.ts` pins the ratios
for every scheme. **Every composite is rounded to 8 bits a channel**, at each
layer, as a browser paints it: `over` rounds what it returns, so `tonalFill`'s
search and every pair judge the colour drawn. Blended in floating point, the
violet sample's pressed label read 4.5025:1 on a fill that draws it at 4.495:1.

**A snackbar's action keeps its label at 4.5:1 when pressed.** It draws
`accent-on-ink` on `ink`, and its hover, focus and pressed layers in
`accent-on-ink` at Kanso's 8%, 10% and 12%, so `src/contrast.ts` holds
`accent-on-ink at pressed over ink` as well as `accent-on-ink` on `ink` at rest:
the pressed layer is the heaviest, so the label clears hover and focus where it
clears it. `accent-on-ink` is never worked out: the base's, each demo scheme's
and each product's is the colour it states, and the pair holds it.
`src/accent-on-ink.test.ts` pins the ratios for every scheme. Neon's and
Terminal's cleared 4.5:1 at rest and missed it when pressed, at 4.36:1 and
4.21:1, Terminal's under hover and focus too; each was darkened the least,
toward black in thousandths so the hue stays, that brings the pressed label to
4.55:1, as `tonalFill` aims: #aa0389 to #a40384 and #04702b to #046928.

**Status text sits on paper or kanso-surface.** Kanso draws `positive`,
`caution`, `negative` and `critical` as text on `paper` and `kanso-surface`
alone, and each `on-…-soft` on its `-soft` fill; on `surface-sunken` or
`container` a component uses the `-soft` pair or `ink` instead. The base's light
`caution`, #b25b00, is 4.20:1 on `surface-sunken` and 3.94:1 on `container`, so
a review holds a component to that rule. The pairs in `src/contrast.ts` hold the
status colours on those two grounds, for the base, for a product and for every
demo scheme. **A status colour a demo scheme inherits is shaded on its own
paper.** A scheme states `positive` and `negative` through the roles of the same
name and `critical` through `error`, and keeps what it states; caution has no
role, so every scheme takes the default's. `withKanso` in `src/themes.ts` passes
an inherited status colour through `statusShade` in `src/contrast.ts`: the
colour itself where it clears 4.55:1 as text on the scheme's `paper` and
`kanso-surface`, and otherwise the least shade of it that does, mixed toward
black on a light ground and toward white on a dark one in thousandths, so the
hue stays, at 8 bits a channel. It aims above 4.5:1 for the same reason
`tonalFill` does. The base's caution was 4.08:1 on Nordic's paper and 4.09:1 on
Poster's; Editorial, Nordic and Poster now draw it as #af5900, #a15200 and
#a05200. `src/status.test.ts` pins every scheme's status ratios.

**A badge's ring is a role of its own, `ring`, and defaults to `paper`.** A
badge's mark is `ink`, with a 2px ring round it in the ground it sits on, as
Kanso's avatar stack rings each avatar in `--k-ring`, so the mark stands apart
from the icon it overlaps. `--kui-color-ring` is that ground: `paper` in both
schemes, an alias of it in the token file, and a container that hosts a mark,
such as a navigation bar, a card, a selected row or the spotlight card, sets it
to its own fill in the library that draws it. `src/contrast.ts` holds `ink` on
`ring` at 3:1, for the base, for a product and for every demo scheme, and
`src/ring.test.ts` pins the ratios. A demo scheme's ring is its own paper.

**A product brings its own colour through `defineProductTheme`**, and keeps it
in its own package: nothing of any product's lives here, since Kanso and Kanso
UI are open for anyone to build on. A product's palette is plain data, a
`ProductPalette`: the thirteen product roles, `productRoles`, in light and in
dark, each a `#rrggbb` or `rgba()` value. `spotlightTonal` may be left out, and
is then worked out from `spotlight` and `onSpotlight`, as above. `ring` may be
left out too, and is then `paper`, as the base's is.
`defineProductTheme(palette)`, from the main entry, turns it into a
`ProductTheme`:

- `light` and `dark`, every property in each scheme with the product's colours
  in, written as the defaults of that scheme spread under the product's values;
- `changes`, every colour that follows a product role, the same properties in
  both schemes, those the product leaves at the default included: a scope
  declaring only what one product moves keeps another product's value, set
  around it, wherever the inner one matches the default. The ring is the one
  exception: it is listed only for a palette that sets it, since a container
  sets the ring for the marks inside it, and a product scope that names no ring
  keeps the one set around it;
- `palette`, a frozen copy of what it was built from.

Every colour aliasing a product role, a Material Design role such as `primary`
or `focus-ring` included, follows it. The build walks each colour's alias chain
to the product role it reaches and writes the table as `productFollowers` in
`defaults.ts`, per scheme, so the function needs no token file at run time. The
roles themselves are `PRODUCT_ROLES` in `scripts/build-tokens.mjs`, and the
build stops if one is not a colour of both schemes.

**A palette below Kanso's contrast targets is refused.** `defineProductTheme`
holds the resolved maps to every pair in `src/contrast.ts`, the same pairs the
base is tested against (below), and throws a `ProductThemeError` listing each
pair that misses its target, a `spotlightTonal` whose label misses 4.5:1 under
the hover or pressed layer and an `accentOnInk` that misses it on `ink` under
the pressed layer among them; a palette missing a role, naming one that is not a
role, or holding a value it cannot read throws a `TypeError`.

Both libraries are to take the result as `ThemeScope`'s `productTheme` prop, in
their own pull requests. A product theme names no scheme: react-native-kanso-ui
is to resolve a scope over `productTheme[scheme]`, and kanso-ui to declare
`changes` as `light-dark()` pairs, so either follows a pinned scheme.
`tokens.css` has no class for a product.

**The sample product colour is violet**, `demoProductThemes.violet` from
`./themes`, beside the demo schemes, for stories, tests and demos. It is named
for its colour, never after a product, and is built with `defineProductTheme`
like any product's.

**The roles are literals in `tokens.css`**, not references to the Kanso tokens
they alias: `--kui-color-primary` is `#1a1a1a`, not `var(--kui-color-accent)`.
The aliasing happens when the file is built. Overriding `--kui-color-accent` on
a page therefore moves only what reads the accent itself, and every component
reads `primary` today. A theme moves the roles it means to move, as a product
theme does.

`src/tokens/kanso.test.ts` checks colour contrast against WCAG 2, 4.5:1 for text
and 3:1 for the rest, in light and dark, for the base and for the violet sample.
It checks the two sets of pairs `src/contrast.ts` holds, which
`defineProductTheme` holds every product to as well:

- every pair Kanso's usage notes name: text on its grounds, and each `on-…` on
  its fill;
- the Material Design pairs that kanso-ui's and react-native-kanso-ui's
  stylesheets draw today, `outline` and `on-surface-variant` on every surface
  and container among them.

The demo schemes read their Kanso colours off the roles listed in
`src/kanso-roles.ts`, and the same test holds that list to the remap.

**`./tokens.css` takes a `types` condition**, pointing at an empty
`dist/stylesheet.d.ts` that tsdown writes, as kanso-ui's does. Without it a
TypeScript consumer's side-effect import of the stylesheet fails under
`noUncheckedSideEffectImports`, and attw reports the subpath unresolved. The
stylesheet is also why `sideEffects` names `**/*.css` rather than being `false`:
a bundler would otherwise drop an import of it.

**The design system artifact edits this file.** The
[Kanso UI design system artifact](https://claude.ai/artifact/TJSpYMBeBEMx1agnDVuZdv)
is the design system's source of truth, and `.design-sync/artifact/` is the
token half of the daily sync that keeps the two in step: `tokens.mjs pull`
brings a token edited there into `src/tokens/design.tokens.json` and its usage
note into `notes.json`, through a pull request from the `design-sync/artifact`
branch, and `tokens.mjs build` writes the artifact's `tokens.json` back from
them. Its README has the steps. The rest of the sync, the bundle, fonts and
component pages, is kanso-ui's, and its own `.design-sync/artifact/` runs after
this half and publishes both.

Three things follow from how it works:

- **A token changed here survives the sync, and the artifact wins a clash.** A
  pull applies only the fields the artifact changed since the commit its
  `meta.ref` names, so a repository edit it never touched is kept; where both
  sides changed one value, the artifact's lands and the pull request names the
  clash.
- **A file another repository wrote still pulls.** The artifact's `tokens.json`
  names, in `meta.repo` and `meta.ref`, the commit it was last synced from. A
  file kanso-ui wrote, before the token half moved here, names a commit of
  kanso-ui. For such a file `pull` finds the base itself: the commit of this
  repository whose build is closest to the file, which it prints.
- **A usage note lives in `notes.json`**, since the token file has no field for
  one. A note edited in the artifact comes back into that file, and a note
  written here reaches the artifact on the next sync.
- **`node .design-sync/artifact/tokens.mjs check` proves the mapping**: a pull
  of an unedited build changes nothing, one edit of every kind lands, and a
  repository edit survives. Run it after changing either direction; a field the
  token file gains needs a place in both.

The directory is plain Node with no build step, and the linters and formatter
leave it out, as kanso-ui's do: it is tooling a routine runs rather than code
the package ships.

## The glyph paths

**`./glyphs` publishes the path data of the glyphs both libraries draw inside
their own controls**: a checkbox's check and dash, a stepper's plus and minus, a
search field's magnifier and cross, the chevrons, arrows, calendar and clock the
pickers and menus show, and the filled check, error, warning and info marks a
status message leads with. Each is a `<name>Path` constant holding an SVG path's
`d` on the 24-unit grid `gridSize` names, as Material Symbols draws it. Nothing
here draws one: the web library renders an inline SVG and the native one
react-native-svg, and each decides there whether a glyph mirrors in a
right-to-left layout, since that is how a glyph is drawn rather than what it is.

`src/glyphs.test.ts` pins the exported names, since each library draws every
glyph by name, and holds each path to opening with a move command, without which
a renderer draws nothing.

## The demo schemes

**`./themes` publishes the seven demo schemes both Storybooks render**:
Editorial, Graphite, Marquee, Neon, Nordic, Poster and Terminal. Each is a
`{ description, label, theme }` record in `src/themes.ts`, and `theme` is the
`KuiTheme` a consumer would hand either library's `ThemeScope`. They are
Storybook material rather than palettes anyone should ship, which is why they
take a subpath of their own and stay out of the main entry.

**Every scheme states every colour and every shadow.** Their defaults are pairs,
one value per scheme, so one a map leaves out falls back to the light or the
dark default depending on the reader's device. No other group differs between
the schemes, so a partial map over the others reads the same everywhere. Kanso's
own colours and shadows are read off the Material Design roles each scheme
states, through the remap above, by `withKanso` in `src/themes.ts`; caution,
which has no role, takes the default of the scheme's own scheme, shaded on the
scheme's own paper where it misses, and the spotlight's tonal fill is worked out
from the scheme's spotlight, as above. The scrim is Kanso's for the scheme's own
scheme, translucent black at 40% in light and 60% in dark, so the page stays in
view behind a dialog or a sheet, and a badge's ring is the scheme's paper.
`src/themes.test.ts` holds each scheme to that, to every pair Kanso's usage
notes name, to the Material Design pairs the components draw, and to properties
`tokens.css` declares, and pins the seven labels. A scheme's own colours are
held as well as those it inherits: Graphite's and Marquee's `primary-container`
and Poster's `primary` and `secondary` were each moved the least that brings the
pair to 4.55:1, for the same margin `tonalFill` aims for, and Neon's and
Terminal's `inverse-primary`, which their `accent-on-ink` reads, the least that
brings it there on `ink` when pressed.

**Every scheme states every spacing step, each larger than the last.** Each
restates the whole scale at its own sizes, so a step it left out, such as the
steps between steps, `xs-plus` and `lg-plus`, would sit at its default inside a
scale whose steps either side had moved. The same test holds them to that.

Contrast is checked here for the pairs `src/contrast.ts` holds, and where the
schemes are drawn for the rest: each library's Storybook runs its a11y check
over every scheme's page, and a scheme changed here has to clear WCAG AA in
both.

## Commands

| Task     | Command                 | Notes                                                               |
| -------- | ----------------------- | ------------------------------------------------------------------- |
| Test     | `npm test`              | Vitest, in Node                                                     |
| Coverage | `npm run test:coverage` | The same suite with coverage and JUnit results, which Test sends    |
| Lint     | `npm run lint`          | oxlint, then ESLint, then oxfmt formatting check                    |
| Build    | `npm run build`         | Type-checks (`tsc -b`) then builds ESM into `dist/`                 |
| Format   | `npm run format`        | oxfmt; `npm run format:check` is the check `lint` already runs      |
| Verify   | `npm run package:check` | The Hermes check, publint, then attw; reads `dist/`, so build first |
| Tokens   | `npm run tokens:build`  | Writes the stylesheet and the defaults; build, lint and test run it |

**Install with the Node version in `.tool-versions`.** CI resolves it from that
file, and an older npm rewrites `package-lock.json` in a way no check here can
see. If `node --version` disagrees, prefix the command so it reads the pin
rather than restating it:

```bash
mise exec node@"$(awk '/^nodejs/{print $2}' .tool-versions)" -- npm install
```

## Conventions

Shared with the other `kanso-labs` repositories. The canonical text is
[`CONVENTIONS.md`](https://github.com/kanso-labs/.github/blob/main/CONVENTIONS.md)
in `kanso-labs/.github`; this is a copy, kept in step by hand. Change that file
first, then every copy.

- **Keys in JSON and YAML are ordered by name.** Files whose order carries
  meaning are exempt: workflows, where step order is execution order;
  changelogs, which are chronological; and `package.json`, where the npm
  ecosystem expects `name` and `version` first.
- **A workflow's filename is the kebab-case of its `name:` field.** Reusable
  workflows, meaning those triggered only by `workflow_call`, take a leading
  underscore.
- **Job names and step names are imperative verb phrases.** Job ids, step ids,
  and matrix keys are exempt.
- **Actions are pinned to exact release tags**, `actions/checkout@v7.0.1`, never
  `@main` and never a tag the publisher moves — `@v7` and `@v7.0` both move.
  Renovate opens the bump pull requests, and it has nothing to open when the pin
  never changes: `frenck/action-app-linter@v2.21` sat still through a repository
  rename and a release that fixed something a consumer was working around,
  because the tag it named was moved onto both.
- **Dependency versions are pinned exactly.** Every `dependencies`,
  `devDependencies`, and `optionalDependencies` entry is a bare version,
  `1.2.3`, never `^1.2.3`, `~1.2.3`, `>=1.2.3`, `*`, `1.x`, or an `||` union.
  Renovate opens those bumps too. `peerDependencies` are the deliberate
  exception: they state what the consumer's own installed copy must satisfy, so
  ranges are correct there and stay.
- **`.tool-versions` pins a fully-specified version on every line**,
  `nodejs <major>.<minor>.<patch>`, never `nodejs 24` or `nodejs lts`.

In TypeScript the ordering rule is enforced rather than trusted:
`eslint-plugin-perfectionist` runs at `recommended-natural`, so object keys,
imports, union members and the declarations in a module are sorted by the
linter. `npm run lint -- --fix` puts them in order.

The formatter is not shared: **oxfmt formats this repository**, not Prettier, so
the command is `npm run format` and the check runs inside `npm run lint`.
`CHANGELOG.md` and `LICENSE.md` are exempt in `.oxfmtrc.json`: release-please
writes the first in a style oxfmt disagrees with, and the second is owned
elsewhere.

Specific to this repository:

- **The exports map says `default`, not `import`.** Under `default`, Node
  resolves the ESM file for a `require()` too, through `require(esm)`; under
  `import` alone the same call fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.
  Renaming the condition reads like a tidy-up beside `type: module` and drops
  every CommonJS consumer, a bundler resolving a `require()` among them.
  `src/package.test.ts` pins it.
- **The main entry's names are pinned.** `src/index.test.ts` lists exactly what
  `src/index.ts` exports, so a name added or dropped is a change made on
  purpose. Add a name there when adding one to the entry.
- **The design systems are called Kanso and Material Design**, in comments,
  tests, docs and commit messages alike, never a version or an edition name.
  Kanso is the base; Material Design names the roles components read today.
- **Comments describe what the package has.** A comment explains what the code
  in front of it does and why, never data or an export the package lacks. What
  is not built yet is the plan's business, recorded in the project's issues.
- Staged `.cjs`, `.js`, `.mjs` and `.ts` files are linted (oxlint, then ESLint)
  and formatted (oxfmt) on commit, through husky and lint-staged
  (`.lintstagedrc.json`). Staged `.json`, `.md`, `.yaml` and `.yml` files are
  formatted wherever they live. That entry passes
  `--no-error-on-unmatched-pattern` because oxfmt exits non-zero when every path
  handed to it is one of its own ignores, which would reject a commit staging
  `CHANGELOG.md` alone; keep `.oxfmtrc.json` the one list of ignores rather than
  repeating them in the glob.

## Testing

Vitest runs every `src/**/*.test.ts` in Node, beside the module it tests. Tests
import `describe`, `it` and `expect` from `vitest` rather than reading them as
globals, and type-check under `tsconfig.test.json`, which gives them Node's
types while the package's own `tsconfig.lib.json` leaves them out.

**Prove a new assertion can fail before trusting it.** Break the code it pins,
watch the test go red, and put the code back. `[].every()` is `true`, so a check
built on an empty list reports a state that never happened.

`Test` runs `npm run test:coverage`, which writes a Cobertura report and a JUnit
file under `.vitest/`. `actions/upload-code-coverage` reports the first on the
pull request under the `code-coverage/vitest` label, and
`codecov/codecov-action` sends both to Codecov, the second with
`report_type: test_results`. None of them gates: the uploads do not fail `Test`,
and `.github/codecov.yml` marks every Codecov status informational. That file is
`.yml` rather than the `.yaml` everything else here uses because Codecov
recognises `codecov.yml` and `.codecov.yml` alone.

## Workflows and checks

`Build`, `Lint` and `Test` run on every pull request and on pushes to `main`,
all on [`kanso-labs/actions`](https://github.com/kanso-labs/actions) pinned by
exact tag. `Lint` runs actionlint before the install and checks the pull request
title with commitlint after it; both are steps of that job rather than jobs of
their own. `Build` ends in `npm run package:check` for the same reason.

**A job name becomes a check name.** A ruleset requiring checks matches them by
exact string, so renaming a job means renaming it in the ruleset in the same
change. The `pull_request` trigger is deliberately unscoped: adding
`branches: [main]` would leave a pull request against any other base without the
checks a ruleset waits on, which reads as a hang rather than a failure.

**`Build` also uploads the bundle to Codecov**, through `@codecov/rollup-plugin`
in `tsdown.config.ts`, which `CODECOV_TOKEN` switches on: unset locally and
empty for a fork, so neither writes a stats file nor uploads anything. A failed
upload does not fail the build, so read the job log rather than the check mark.

**Releases are cut by release-please**, once a day at 12:15 UTC like every
kanso-labs repository, from `release-please.yaml`. It publishes through npm's
trusted publishing, so this repository holds no npm token, and then publishes
the same tarball to GitHub Packages with `GITHUB_TOKEN`, only once npm has taken
it. A trusted publisher is registered on the package's npm page, which exists
only once a first version has been published, so that version is published by
hand. With no release tagged yet, `initial-version` makes the first release
0.1.0; the manifest's `0.0.0` is not read as a release.

**A version publishes from its tag**, on the `release: published` event
release-please's application token fires, never from the run that cut the
release: that run's checkout can be a later commit, which left releases
elsewhere tagged and unpublished (kanso-labs/actions#123). The shared
`_publish-npm.yaml` refuses a tag not on `main`, skips a registry that already
has the version, and publishes a version older than `latest` under `backport`. A
version that did not publish is recovered by dispatching Release Please on its
tag: Run workflow, then the tag under "Use workflow from", or
`gh workflow run release-please.yaml --ref v1.2.3`. `check-published.yaml`
compares the latest releases with both registries every night and keeps an issue
open, with that command in it, while one is missing.

**Dependencies come from Renovate**, through the org-wide runner in
[`kanso-labs/renovate`](https://github.com/kanso-labs/renovate), and its commits
are typed `deps:` so an upgrade cuts a release of its own. A repository is
managed by being listed in that runner's `config.js`, and
`.github/renovate.json` here is merged over it. `renovate-command.yaml` answers
`@renovate rebase` on one of its pull requests; only the copy on `main` runs,
since `issue_comment` is a repository-level event. TypeScript is held below 7
until typescript-eslint admits it, and the rule says so.

**Dependabot's minor and patch security fixes merge themselves, through
`dependabot-auto-merge.yaml`.** The shared `_dependabot-auto-merge.yaml` turns
squash auto-merge on for those and leaves a major to a person, the rule the
organization's Renovate preset applies. Auto-merge then waits on the required
checks, so a fix merges once they pass. It merges with `GITHUB_TOKEN`, so the
merge starts no workflow run on `main`. Only `main`'s copy of the file runs,
since a Dependabot pull request takes its workflows from the merge ref and
Dependabot never edits one, so a change to it cannot be tried from a branch. A
green run is not evidence: the job passes when it leaves a major for a person,
so read its notice and check that the pull request shows auto-merge enabled.

**`.github/dependabot.yaml` titles those security updates like Renovate's.**
Dependabot's default title, such as
`chore(deps-dev): Bump brace-expansion from 5.0.9 to 5.0.12 in the npm_and_yarn group across 1 directory`,
is not accepted by `.commitlintrc.json`: the subject is sentence case, and
`Lint` checks the title, so auto-merge would wait for ever. Each ecosystem a
security update can arrive for has an entry, since one without keeps the
defaults. Each sets `open-pull-requests-limit: 0`, which turns version updates
off and leaves security updates on, and `commit-message.prefix: deps`. `deps` is
in commitlint's `type-enum` and is a visible changelog section in
`release-please-config.json`, so a security fix releases a patch, the same as a
Renovate bump. It sets no labels. Grouped security updates, a repository
setting, would append ` in the npm_and_yarn group across 1 directory` to the
title, and the length limit is off here, so only the case matters. Do not add
Dependabot's titles to commitlint's `ignores` instead: an ignored title skips
`type-enum`, so a fix would reach `main` as a `chore` that releases nothing.

## Commits and pull requests

Pull requests are squash-merged, with the pull request title as the commit
subject and an empty body, except for a breaking change: its squash body carries
the `BREAKING CHANGE:` footer, saying what replaces what it removes, for
release-please to write into the changelog. Keep that body in the pull request's
description, so whoever merges pastes it. That title becomes the only commit on
`main`, and is what release-please reads to pick the next version and write the
changelog line, so it is the one that has to be right: a Conventional Commit,
with `!` before the colon for a breaking change. `.commitlintrc.json` admits
`deps` beside the standard types, lifts the header's length limit, and turns
commitlint's default ignores off, so a title GitHub's Revert button writes has
to be retitled `revert: …` before it merges.

Write branch commits conventionally anyway. They are what a reviewer reads while
the pull request is open.

## Working the plan

The plan lives on the
[Kanso UI project](https://github.com/orgs/kanso-labs/projects/1), which also
covers kanso-ui and react-native-kanso-ui. Its fields, views and workflows are
the organization's
[project standard](https://github.com/kanso-labs/.github/blob/main/PROJECTS.md),
and its README lists the Area options. This package's plan is the epic
[Core package](https://github.com/kanso-labs/kanso-ui-core/issues/34); the items
in kanso-ui and react-native-kanso-ui that need what it publishes are marked as
blocked by the ones here.

One issue per pull request. Title it with the Conventional Commit it will merge
as, and give it a type, a Priority, an Effort, an Area, its parent epic and a
blocked-by link for each issue that must land first.

Work the Ready items in Priority order, oldest first within a priority. Branch
from `main`, unless something blocking the issue has not merged yet, and then
from that work's branch. The pull request closes its issue with `Closes #N`, and
the project's workflows move Status from there.

## Traps

**`npm run lint` does not type-check.** It passes on code that `tsc -b` rejects,
so run `npm run build` before pushing as well.

**Hermes has no `Array.prototype.toSorted`**, so an app on React Native that
reaches a call to it throws "undefined is not a function", as 0.8.0 did. Copy
first, `[...xs].sort(…)` and `xs.slice().reverse()`, rather than use any of
ES2023's change-array-by-copy methods: `tsconfig.lib.json` leaves ES2023's
library out so `tsc -b` rejects them, `npm run hermes:check` parses `dist/` for
them, `src/check-hermes.test.ts` holds that scan to files it must flag and files
it must pass, and `src/hermes.test.ts` runs the package with them removed.
oxlint's `unicorn/no-array-sort` and `unicorn/no-array-reverse`, which ask for
those methods, are off for the package's source in `.oxlintrc.json`.
