# kanso-ui-core

[![License][license-shield]][license] [![Build][build-shield]][build-workflow]
[![Test][test-shield]][test-workflow] [![Coverage][coverage-shield]][codecov]

The design data Kanso UI's two component libraries share, in the Kanso design
language. [`@kanso-labs/kanso-ui`](https://github.com/kanso-labs/kanso-ui) draws
it on the web and
[`@kanso-labs/react-native-kanso-ui`](https://github.com/kanso-labs/react-native-kanso-ui)
on iOS and Android.

The package is data and types only. Both libraries build from it and bundle what
they read, so an app installs one of them rather than this.

## What it publishes

| Import                                  | What it is                                                                                                                                                                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@kanso-labs/kanso-ui-core`             | `light` and `dark`, every `--kui-*` property at its value in each scheme; `defineProductTheme`, which builds a product's theme from its own colours and checks their contrast; `breakpoints`, the window size classes; the `KuiTheme` type |
| `@kanso-labs/kanso-ui-core/glyphs`      | The path data of the glyphs both libraries draw inside their controls, one `<name>Path` constant each, and the 24-unit `gridSize`                                                                                                          |
| `@kanso-labs/kanso-ui-core/themes`      | `demoThemes`, the seven demo schemes both libraries' Storybooks render, each a `KuiTheme` with a label and a description; `demoProductThemes`, the sample product colour, violet                                                           |
| `@kanso-labs/kanso-ui-core/tokens.css`  | The `--kui-*` custom properties at their defaults, the dark colours and shadows under `prefers-color-scheme: dark`, as both libraries publish them                                                                                         |
| `@kanso-labs/kanso-ui-core/tokens.json` | The design tokens themselves, in the W3C Design Tokens format                                                                                                                                                                              |

## A product's own colour

Kanso's brand is ink and paper, with no colour of its own, so the base draws the
product roles in ink. A product brings one colour for them: it keeps its
palette, the thirteen product roles in light and in dark, as data in its own
package, and builds its theme once.

```ts
import { defineProductTheme } from '@kanso-labs/kanso-ui-core'

const productTheme = defineProductTheme({
  dark: { accent: '#cdb0f5', onAccent: '#2a0d4a' /* …the other roles */ },
  light: { accent: '#6b3fa0', onAccent: '#ffffff' /* … */ },
})
```

Every colour that reads a product role follows it, `primary` and `focus-ring`
among them. `defineProductTheme` holds the colours to Kanso's contrast targets,
WCAG 2's 4.5:1 for text and 3:1 for the rest, in both schemes, and throws a
`ProductThemeError` naming each pair that misses one. That includes a
`spotlightTonal` whose `onSpotlight` label misses 4.5:1 under the hover or
pressed layer: leave `spotlightTonal` out to have one worked out, or pick one
that holds 4.5:1 under the pressed layer.

`ring` is the colour of the 2px ring round a badge's mark, the ground the mark
sits on, so an `ink` mark stands apart from the icon it overlaps. It defaults to
`paper`, in both schemes, and a container that hosts a mark sets it to its own
fill. A palette may leave it out, and then draws it in `paper` and leaves it out
of `changes`, so a product scope keeps the ring a container sets around it. Set,
it has to hold the mark, `ink`, at 3:1.

The theme it returns holds `light` and `dark`, every property at its value in
that scheme, and `changes`, every colour that follows a product role, those it
leaves at the default included, so a scope setting them replaces any product
around it. Both libraries' `ThemeScope` is to take it as `productTheme`.

## Development

Install with the Node version in `.tool-versions`:

```bash
mise exec node@"$(awk '/^nodejs/{print $2}' .tool-versions)" -- npm install
```

| Task   | Command                 |
| ------ | ----------------------- |
| Test   | `npm test`              |
| Lint   | `npm run lint`          |
| Build  | `npm run build`         |
| Verify | `npm run package:check` |
| Tokens | `npm run tokens:build`  |

## License

[MIT](LICENSE.md). The glyph paths are Google's Material Design icons, under the
Apache License, Version 2.0; [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
carries their attribution and the licence's text, and is published with the
package.

[build-shield]:
  https://img.shields.io/github/actions/workflow/status/kanso-labs/kanso-ui-core/build.yaml?branch=main&label=Build
[build-workflow]:
  https://github.com/kanso-labs/kanso-ui-core/actions/workflows/build.yaml
[codecov]: https://codecov.io/gh/kanso-labs/kanso-ui-core
[coverage-shield]:
  https://img.shields.io/codecov/c/github/kanso-labs/kanso-ui-core?label=Coverage
[license]: ./LICENSE.md
[license-shield]: https://img.shields.io/github/license/kanso-labs/kanso-ui-core
[test-shield]:
  https://img.shields.io/github/actions/workflow/status/kanso-labs/kanso-ui-core/test.yaml?branch=main&label=Test
[test-workflow]:
  https://github.com/kanso-labs/kanso-ui-core/actions/workflows/test.yaml
