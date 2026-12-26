# Changelog

## [0.10.9](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.8...v0.10.9) (2026-12-26)


### Dependencies

* update dependency tsdown to v0.23.13 ([#237](https://github.com/kanso-labs/kanso-ui-core/issues/237)) ([e06bf26](https://github.com/kanso-labs/kanso-ui-core/commit/e06bf260862f6495b2700d3edd81bc7dc3a93805))

## [0.10.8](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.7...v0.10.8) (2026-12-24)


### Dependencies

* update dependency tsdown to v0.23.12 ([#234](https://github.com/kanso-labs/kanso-ui-core/issues/234)) ([aae4c59](https://github.com/kanso-labs/kanso-ui-core/commit/aae4c59fb03ce3db3653415559eabeabf389f18f))

## [0.10.7](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.6...v0.10.7) (2026-12-19)


### Dependencies

* update dependency tsdown to v0.23.11 ([#223](https://github.com/kanso-labs/kanso-ui-core/issues/223)) ([2074cbf](https://github.com/kanso-labs/kanso-ui-core/commit/2074cbfb0de382c345525fc1df72669f410050d1))

## [0.10.6](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.5...v0.10.6) (2026-12-18)


### Dependencies

* update node.js to v26.15.1 ([#218](https://github.com/kanso-labs/kanso-ui-core/issues/218)) ([bf80515](https://github.com/kanso-labs/kanso-ui-core/commit/bf8051557265aa0cef976597c84fc85867b83fff))

## [0.10.5](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.4...v0.10.5) (2026-12-16)


### Dependencies

* update dependency style-dictionary to v5.8.1 ([#215](https://github.com/kanso-labs/kanso-ui-core/issues/215)) ([9a98791](https://github.com/kanso-labs/kanso-ui-core/commit/9a987910279be5cb4eaab9111dab353e21568664))

## [0.10.4](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.3...v0.10.4) (2026-12-12)


### Dependencies

* update dependency tsdown to v0.23.10 ([#202](https://github.com/kanso-labs/kanso-ui-core/issues/202)) ([9da3818](https://github.com/kanso-labs/kanso-ui-core/commit/9da38182b661bd8855bb1eebbe20ff7a97d4b255))

## [0.10.3](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.2...v0.10.3) (2026-12-11)


### Dependencies

* update dependency @types/node to v26.6.12 ([#201](https://github.com/kanso-labs/kanso-ui-core/issues/201)) ([e5c0c94](https://github.com/kanso-labs/kanso-ui-core/commit/e5c0c94b3b188420fdea1090be51d2751cdc9661))

## [0.10.2](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.1...v0.10.2) (2026-12-09)


### Dependencies

* update node.js to v26.15.0 ([#198](https://github.com/kanso-labs/kanso-ui-core/issues/198)) ([9e0a377](https://github.com/kanso-labs/kanso-ui-core/commit/9e0a377ca7402a1189eb8485fdcee8df46dc5eea))

## [0.10.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.10.0...v0.10.1) (2026-12-08)


### Dependencies

* update dependency tsdown to v0.23.9 ([#194](https://github.com/kanso-labs/kanso-ui-core/issues/194)) ([1537828](https://github.com/kanso-labs/kanso-ui-core/commit/1537828a60071d12ffb2fa924a4b3caed0e311ab))

## [0.10.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.9.0...v0.10.0) (2026-12-08)


### Features

* **tokens:** a mono hero figure style ([#191](https://github.com/kanso-labs/kanso-ui-core/issues/191)) ([17e160f](https://github.com/kanso-labs/kanso-ui-core/commit/17e160ff1b3c5df677e530eafd63bc79d75c4de0))

## [0.9.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.8.1...v0.9.0) (2026-12-07)


### Features

* **tokens:** add the ring role ([#185](https://github.com/kanso-labs/kanso-ui-core/issues/185)) ([d9ffcc7](https://github.com/kanso-labs/kanso-ui-core/commit/d9ffcc7283f31f880788f22be126f275f907787c))

## [0.8.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.8.0...v0.8.1) (2026-12-05)


### Bug Fixes

* **contrast:** stop calling toSorted, which Hermes lacks ([#178](https://github.com/kanso-labs/kanso-ui-core/issues/178)) ([d95f948](https://github.com/kanso-labs/kanso-ui-core/commit/d95f9484c0edab1caffe1f393e8fb3466b144c5e))

## [0.8.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.7.0...v0.8.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* **product-theme:** `defineProductTheme` now throws `ProductThemeError` for a palette whose `accentOnInk` falls below 4.5:1 on `ink` under the 12% pressed layer, a palette it accepted before. Pick an `accentOnInk` that holds 4.5:1 on `ink` under the pressed layer. Neon's and Terminal's `accent-on-ink` are now `#a40384` and `#046928`.

### Bug Fixes

* **product-theme:** hold accent-on-ink at 4.5:1 on ink under the pressed state layer ([#175](https://github.com/kanso-labs/kanso-ui-core/issues/175)) ([5b621db](https://github.com/kanso-labs/kanso-ui-core/commit/5b621db33833e363d1ddddb63a6ba9ae6e7a9cf4))

## [0.7.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.6.2...v0.7.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* `defineProductTheme` now throws `ProductThemeError` for a palette whose `spotlightTonal` leaves `onSpotlight` below 4.5:1 under the hover or pressed layer, a palette it accepted before. Leave `spotlightTonal` out to have it worked out from `spotlight` and `onSpotlight`, or pick one that holds 4.5:1 under the pressed layer.

### Features

* **glyphs:** add the warning and info paths ([#173](https://github.com/kanso-labs/kanso-ui-core/issues/173)) ([bb985dd](https://github.com/kanso-labs/kanso-ui-core/commit/bb985dd57d1f0127da91fe507978816cb6544973))
* work out the spotlight's tonal fill so its label keeps 4.5:1 when pressed ([#167](https://github.com/kanso-labs/kanso-ui-core/issues/167)) ([5e34b48](https://github.com/kanso-labs/kanso-ui-core/commit/5e34b48c5611cbe42ec63f6cf1012c7267818553))


### Bug Fixes

* hold every scheme's status colours at 4.5:1 on its own paper ([#170](https://github.com/kanso-labs/kanso-ui-core/issues/170)) ([decee0e](https://github.com/kanso-labs/kanso-ui-core/commit/decee0e6a7a149e3d729aa1ba5ac4bda634384ef))
* hold the derived spotlight-tonal at 4.5:1 as the screen draws it, at 8 bits a channel ([#169](https://github.com/kanso-labs/kanso-ui-core/issues/169)) ([3983be8](https://github.com/kanso-labs/kanso-ui-core/commit/3983be87e632d84a687988eb9b14a91459e36ec7))
* **themes:** hold primary and secondary at 4.5:1 on their containers in Graphite, Marquee and Poster ([#172](https://github.com/kanso-labs/kanso-ui-core/issues/172)) ([c23a0f4](https://github.com/kanso-labs/kanso-ui-core/commit/c23a0f417c7463c70486fcb18f4703a9fbb132e3))

## [0.6.2](https://github.com/kanso-labs/kanso-ui-core/compare/v0.6.1...v0.6.2) (2026-12-03)


### Dependencies

* update dependency tsdown to v0.23.8 ([#163](https://github.com/kanso-labs/kanso-ui-core/issues/163)) ([1ab6756](https://github.com/kanso-labs/kanso-ui-core/commit/1ab67565ace7656fedf66abc8f533f43f7f3f81f))

## [0.6.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.6.0...v0.6.1) (2026-12-02)


### Bug Fixes

* **tokens:** list every product follower in a product theme's changes ([#161](https://github.com/kanso-labs/kanso-ui-core/issues/161)) ([6e8a845](https://github.com/kanso-labs/kanso-ui-core/commit/6e8a845370115f3dfb89de2601f6bde552416a07))

## [0.6.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.5.0...v0.6.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* **tokens:** `daily` is no longer exported from the main entry, the token file has no `product` group, and `tokens.css` has no `.kui-theme-daily` class. A product builds its theme with `defineProductTheme(palette)` from the main entry: its `light` and `dark` replace `daily.light` and `daily.dark`, and its `changes` holds the colours the class declared. Both libraries are to take it as `ThemeScope productTheme={…}`, in their own pull requests. For demos, stories and tests, `demoProductThemes.violet` from `./themes` is the sample.

### Features

* **tokens:** take product themes out, with a generic product-colour mechanism ([#158](https://github.com/kanso-labs/kanso-ui-core/issues/158)) ([03b5fca](https://github.com/kanso-labs/kanso-ui-core/commit/03b5fca50ec24bad38e7a6e970c0f809957b4977)), closes [#157](https://github.com/kanso-labs/kanso-ui-core/issues/157)

## [0.5.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.4.1...v0.5.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* **tokens:** every colour role moves to Kanso's neutral set (primary becomes ink), shadows change and differ per scheme, the display, headline and title-large type roles take weight 300, the scrim carries its own alpha, and the Material tonal palettes are removed from tokens.json.

### Features

* **tokens:** make Kanso's tokens the base ([#150](https://github.com/kanso-labs/kanso-ui-core/issues/150)) ([62e4d8c](https://github.com/kanso-labs/kanso-ui-core/commit/62e4d8c8cf89c746e808111b339e5b4bd731faf8)), closes [#151](https://github.com/kanso-labs/kanso-ui-core/issues/151)

## [0.4.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.4.0...v0.4.1) (2026-12-01)


### Dependencies

* update node.js to v26.14.0 ([#146](https://github.com/kanso-labs/kanso-ui-core/issues/146)) ([1c3fadf](https://github.com/kanso-labs/kanso-ui-core/commit/1c3fadfd5de65f638a1418af2b15b1c50ae476f6))

## [0.4.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.3.4...v0.4.0) (2026-11-27)


### Features

* **tokens:** name the 6px and 20px spacing steps ([#136](https://github.com/kanso-labs/kanso-ui-core/issues/136)) ([bfbd740](https://github.com/kanso-labs/kanso-ui-core/commit/bfbd740d46de68502a847efbda45c3e83b950b7b))

## [0.3.4](https://github.com/kanso-labs/kanso-ui-core/compare/v0.3.3...v0.3.4) (2026-11-26)


### Dependencies

* update dependency @types/node to v26.6.11 ([#132](https://github.com/kanso-labs/kanso-ui-core/issues/132)) ([b5a458e](https://github.com/kanso-labs/kanso-ui-core/commit/b5a458ece558ea8b8e2ac5542782b98a53ff2b17))

## [0.3.3](https://github.com/kanso-labs/kanso-ui-core/compare/v0.3.2...v0.3.3) (2026-11-25)


### Dependencies

* update kanso-labs/actions action to v4.7.0 ([#130](https://github.com/kanso-labs/kanso-ui-core/issues/130)) ([7141e25](https://github.com/kanso-labs/kanso-ui-core/commit/7141e2503942e39ced8fb9137736da4d7991a29e))

## [0.3.2](https://github.com/kanso-labs/kanso-ui-core/compare/v0.3.1...v0.3.2) (2026-11-25)


### Dependencies

* update dependency @types/node to v26.6.10 ([#128](https://github.com/kanso-labs/kanso-ui-core/issues/128)) ([b6e70cb](https://github.com/kanso-labs/kanso-ui-core/commit/b6e70cbe1ee3bac88bd7efbaf4413923c39b2d37))

## [0.3.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.3.0...v0.3.1) (2026-11-24)


### Dependencies

* update dependency @types/node to v26.6.7 ([#124](https://github.com/kanso-labs/kanso-ui-core/issues/124)) ([587a221](https://github.com/kanso-labs/kanso-ui-core/commit/587a221c5cb6f7f0b32c2b8cf175e4a7fc365e13))

## [0.3.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.2.1...v0.3.0) (2026-11-24)


### Features

* **tokens:** add an icon size scale beside the type scale ([#123](https://github.com/kanso-labs/kanso-ui-core/issues/123)) ([7aa5a1c](https://github.com/kanso-labs/kanso-ui-core/commit/7aa5a1cda9f03b2a2a397c3431639404216bd78d))


### Dependencies

* update kanso-labs/actions to v4.6.1 ([#119](https://github.com/kanso-labs/kanso-ui-core/issues/119)) ([3d0801d](https://github.com/kanso-labs/kanso-ui-core/commit/3d0801dcdb80bf1d72bafafb96aa1a6f0f79904e))

## [0.2.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.2.0...v0.2.1) (2026-11-23)


### Dependencies

* update kanso-labs/actions action to v4.6.0 ([#117](https://github.com/kanso-labs/kanso-ui-core/issues/117)) ([5a6bfaf](https://github.com/kanso-labs/kanso-ui-core/commit/5a6bfafa4f391ab52fb102154e1a111a37800207))

## [0.2.0](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.24...v0.2.0) (2026-11-21)


### Features

* **tokens:** add an inverse error role, the other scheme's error ([#108](https://github.com/kanso-labs/kanso-ui-core/issues/108)) ([da049af](https://github.com/kanso-labs/kanso-ui-core/commit/da049af2465f510d63eef649baeb11909244f460))

## [0.1.24](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.23...v0.1.24) (2026-11-19)


### Dependencies

* update kanso-labs/actions action to v4.5.5 ([#103](https://github.com/kanso-labs/kanso-ui-core/issues/103)) ([2338814](https://github.com/kanso-labs/kanso-ui-core/commit/23388148128d3d929d85b0eb256b2bd874b9ce60))

## [0.1.23](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.22...v0.1.23) (2026-11-16)


### Dependencies

* update dependency eslint-plugin-oxlint to v1.94.0 ([#96](https://github.com/kanso-labs/kanso-ui-core/issues/96)) ([30ae170](https://github.com/kanso-labs/kanso-ui-core/commit/30ae170df38157f377e605cce67fb66fc7ccab44))
* update dependency oxfmt to v0.79.0 ([#93](https://github.com/kanso-labs/kanso-ui-core/issues/93)) ([786cc0d](https://github.com/kanso-labs/kanso-ui-core/commit/786cc0da7aac0cb00d58a2a6fd016ef35c1aed39))
* update dependency oxlint to v1.94.0 ([#94](https://github.com/kanso-labs/kanso-ui-core/issues/94)) ([93437f5](https://github.com/kanso-labs/kanso-ui-core/commit/93437f5b5be330fd6309437cb998da9014da36cb))

## [0.1.22](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.21...v0.1.22) (2026-11-15)


### Dependencies

* update dependency eslint-plugin-perfectionist to v5.14.0 ([#91](https://github.com/kanso-labs/kanso-ui-core/issues/91)) ([ed49d1f](https://github.com/kanso-labs/kanso-ui-core/commit/ed49d1fafe2c3be92d48500a09e04b9d045774a7))
* update dependency lint-staged to v17.6.1 ([#90](https://github.com/kanso-labs/kanso-ui-core/issues/90)) ([2e3f984](https://github.com/kanso-labs/kanso-ui-core/commit/2e3f9844e963eeb14c811258de97cc2ded9edd44))

## [0.1.21](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.20...v0.1.21) (2026-11-14)


### Dependencies

* update dependency eslint to v10.15.0 ([#87](https://github.com/kanso-labs/kanso-ui-core/issues/87)) ([991acbf](https://github.com/kanso-labs/kanso-ui-core/commit/991acbfd2281d15e2abf9a9b5f8bed922c32596b))

## [0.1.20](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.19...v0.1.20) (2026-11-13)


### Dependencies

* update dependency oxlint-tsgolint to v7.0.2007 ([#82](https://github.com/kanso-labs/kanso-ui-core/issues/82)) ([0b6f595](https://github.com/kanso-labs/kanso-ui-core/commit/0b6f595a50d3c4c7ffde6c0c1fdd934886f932b3))
* update kanso-labs/actions action to v4.5.4 ([#83](https://github.com/kanso-labs/kanso-ui-core/issues/83)) ([b87a546](https://github.com/kanso-labs/kanso-ui-core/commit/b87a54606e25a45f1e7181cc9c7f34513cabe3e8))

## [0.1.19](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.18...v0.1.19) (2026-11-12)


### Dependencies

* update kanso-labs/actions action to v4.5.3 ([#79](https://github.com/kanso-labs/kanso-ui-core/issues/79)) ([18f139b](https://github.com/kanso-labs/kanso-ui-core/commit/18f139b9d0dd8e2b10e7d6502884ee13c248c5eb))

## [0.1.18](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.17...v0.1.18) (2026-11-11)


### Dependencies

* update kanso-labs/actions action to v4.5.2 ([#75](https://github.com/kanso-labs/kanso-ui-core/issues/75)) ([c42a0e8](https://github.com/kanso-labs/kanso-ui-core/commit/c42a0e8991fca0bed99b530d2b46dfa0aa1dd8b0))
* update node.js to v26.13.1 ([#76](https://github.com/kanso-labs/kanso-ui-core/issues/76)) ([d056f83](https://github.com/kanso-labs/kanso-ui-core/commit/d056f836b2e167264223cc3466ae95ccea5c55ef))

## [0.1.17](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.16...v0.1.17) (2026-11-09)


### Dependencies

* update dependency oxfmt to v0.78.0 ([#68](https://github.com/kanso-labs/kanso-ui-core/issues/68)) ([392114d](https://github.com/kanso-labs/kanso-ui-core/commit/392114d4744616f5b98e342f0f627cd2f35fd542))
* update dependency typescript-eslint to v8.72.2 ([#71](https://github.com/kanso-labs/kanso-ui-core/issues/71)) ([1f5c54e](https://github.com/kanso-labs/kanso-ui-core/commit/1f5c54ec97db9d6019bf2263440e677e9e97a40f))
* update oxlint to v1.93.0 ([#69](https://github.com/kanso-labs/kanso-ui-core/issues/69)) ([62e4a94](https://github.com/kanso-labs/kanso-ui-core/commit/62e4a947229c9988d43182fd86112545e7732370))

## [0.1.16](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.15...v0.1.16) (2026-11-08)


### Dependencies

* update kanso-labs/actions action to v4.5.1 ([#65](https://github.com/kanso-labs/kanso-ui-core/issues/65)) ([b9e2996](https://github.com/kanso-labs/kanso-ui-core/commit/b9e2996b1d82cdadb4c51c3f8587f66bb80a5450))

## [0.1.15](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.14...v0.1.15) (2026-11-06)


### Dependencies

* update dependency eslint-plugin-oxlint to v1.92.0 ([#63](https://github.com/kanso-labs/kanso-ui-core/issues/63)) ([e365389](https://github.com/kanso-labs/kanso-ui-core/commit/e36538901f06379209fe0a4ffe331e11091d1444))

## [0.1.14](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.13...v0.1.14) (2026-11-06)


### Dependencies

* update dependency oxfmt to v0.77.0 ([#60](https://github.com/kanso-labs/kanso-ui-core/issues/60)) ([b0a054d](https://github.com/kanso-labs/kanso-ui-core/commit/b0a054d533e92bc43ae8e2cdd5e48b3f233b660c))
* update dependency oxlint to v1.92.0 ([#61](https://github.com/kanso-labs/kanso-ui-core/issues/61)) ([8384db5](https://github.com/kanso-labs/kanso-ui-core/commit/8384db5756636fb6c762ddc62a64ad11242190a0))

## [0.1.13](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.12...v0.1.13) (2026-11-06)


### Dependencies

* update dependency oxlint-tsgolint to v7.0.2006 ([#57](https://github.com/kanso-labs/kanso-ui-core/issues/57)) ([eb00d65](https://github.com/kanso-labs/kanso-ui-core/commit/eb00d65613cbc81c25e4e945ed9182ae0cd45a9a))
* update dependency tsdown to v0.23.7 ([#59](https://github.com/kanso-labs/kanso-ui-core/issues/59)) ([3a873db](https://github.com/kanso-labs/kanso-ui-core/commit/3a873db234ebbd7867b1f9a38c1d2118c165b373))

## [0.1.12](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.11...v0.1.12) (2026-11-05)


### Dependencies

* update kanso-labs/actions action to v4.5.0 ([#55](https://github.com/kanso-labs/kanso-ui-core/issues/55)) ([071238d](https://github.com/kanso-labs/kanso-ui-core/commit/071238d0875b860a58613f95212f9d430cf0f278))

## [0.1.11](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.10...v0.1.11) (2026-11-04)


### Dependencies

* update dependency oxfmt to v0.76.0 ([#51](https://github.com/kanso-labs/kanso-ui-core/issues/51)) ([8edba98](https://github.com/kanso-labs/kanso-ui-core/commit/8edba98613740164d410e23e874cdc1ef6f6b11b))
* update dependency oxlint to v1.91.0 ([#52](https://github.com/kanso-labs/kanso-ui-core/issues/52)) ([eb3aac4](https://github.com/kanso-labs/kanso-ui-core/commit/eb3aac4633579057eabb60cdfb552fa7f75b4285))
* update dependency style-dictionary to v5.8.0 ([#54](https://github.com/kanso-labs/kanso-ui-core/issues/54)) ([3ac00d3](https://github.com/kanso-labs/kanso-ui-core/commit/3ac00d387fdbfb9e8d6a9953a3bb40ef51e30f68))
* update dependency tsdown to v0.23.5 ([#50](https://github.com/kanso-labs/kanso-ui-core/issues/50)) ([826184a](https://github.com/kanso-labs/kanso-ui-core/commit/826184aafdda2534c400ecdd9fc704d33b477a1c))

## [0.1.10](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.9...v0.1.10) (2026-11-02)


### Dependencies

* update vitest to v5.1.0 ([#48](https://github.com/kanso-labs/kanso-ui-core/issues/48)) ([165453d](https://github.com/kanso-labs/kanso-ui-core/commit/165453d056b31bb0a334a73d8dac06711de32a85))

## [0.1.9](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.8...v0.1.9) (2026-11-02)


### Dependencies

* update dependency globals to v17.14.0 ([#45](https://github.com/kanso-labs/kanso-ui-core/issues/45)) ([b0b7a20](https://github.com/kanso-labs/kanso-ui-core/commit/b0b7a20421c30efefe3e37597ad1984ee151139d))

## [0.1.8](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.7...v0.1.8) (2026-10-31)


### Dependencies

* update dependency eslint to v10.14.0 ([#42](https://github.com/kanso-labs/kanso-ui-core/issues/42)) ([408975f](https://github.com/kanso-labs/kanso-ui-core/commit/408975fd9ef5b2d7b7679125eda910c770152d17))

## [0.1.7](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.6...v0.1.7) (2026-10-30)


### Dependencies

* update kanso-labs/actions action to v4.4.1 ([#37](https://github.com/kanso-labs/kanso-ui-core/issues/37)) ([2186421](https://github.com/kanso-labs/kanso-ui-core/commit/218642148616eac200602fd627de10f7ca2a44ec))
* update kanso-labs/actions action to v4.4.1 ([#40](https://github.com/kanso-labs/kanso-ui-core/issues/40)) ([54a4ef5](https://github.com/kanso-labs/kanso-ui-core/commit/54a4ef5502dac29daac6eac60e338e46dcb16d81))

## [0.1.6](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.5...v0.1.6) (2026-10-29)


### Dependencies

* update dependency tsdown to v0.23.4 ([#32](https://github.com/kanso-labs/kanso-ui-core/issues/32)) ([bce375b](https://github.com/kanso-labs/kanso-ui-core/commit/bce375b3c822c9bf7537ee7ba63d0df698fdeb16))
* update kanso-labs/actions action to v4.4.0 ([#33](https://github.com/kanso-labs/kanso-ui-core/issues/33)) ([bf15cf4](https://github.com/kanso-labs/kanso-ui-core/commit/bf15cf4a718165a8dbba4dccdb1fe71d0f23ec4a))
* update node.js to v24.22.2 ([#29](https://github.com/kanso-labs/kanso-ui-core/issues/29)) ([536421a](https://github.com/kanso-labs/kanso-ui-core/commit/536421aaef0efe6b987d3f95f63d8e58a974c3b0))
* update node.js to v26 ([#28](https://github.com/kanso-labs/kanso-ui-core/issues/28)) ([c781d59](https://github.com/kanso-labs/kanso-ui-core/commit/c781d594211a5695b8ae0084095b500ca45da9d2))

## [0.1.5](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.4...v0.1.5) (2026-10-28)


### Dependencies

* update dependency eslint-plugin-oxlint to v1.90.0 ([#25](https://github.com/kanso-labs/kanso-ui-core/issues/25)) ([32d6c01](https://github.com/kanso-labs/kanso-ui-core/commit/32d6c014d14490053cb152b344ec413fa7342587))
* update dependency tsdown to v0.23.3 ([#27](https://github.com/kanso-labs/kanso-ui-core/issues/27)) ([642329a](https://github.com/kanso-labs/kanso-ui-core/commit/642329aacc75ce00e66a3da185a3cce6cf12e0af))

## [0.1.4](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.3...v0.1.4) (2026-10-27)


### Dependencies

* update dependency oxfmt to v0.75.0 ([#23](https://github.com/kanso-labs/kanso-ui-core/issues/23)) ([2220817](https://github.com/kanso-labs/kanso-ui-core/commit/222081768aee239cfcefc8317c20ab6b55f88fda))
* update dependency oxlint to v1.90.0 ([#24](https://github.com/kanso-labs/kanso-ui-core/issues/24)) ([9a3d043](https://github.com/kanso-labs/kanso-ui-core/commit/9a3d0435d58f2c1e47ddf0113a75001b27169c2b))
* update dependency typescript-eslint to v8.72.1 ([#21](https://github.com/kanso-labs/kanso-ui-core/issues/21)) ([cded16d](https://github.com/kanso-labs/kanso-ui-core/commit/cded16d4bd1f11a3265b42a1e4567c12011b6b4d))

## [0.1.3](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.2...v0.1.3) (2026-10-25)


### Dependencies

* update dependency style-dictionary to v5.7.1 ([#19](https://github.com/kanso-labs/kanso-ui-core/issues/19)) ([15ef42e](https://github.com/kanso-labs/kanso-ui-core/commit/15ef42e23572e4b7a1323b1f7a8b152bdd33c779))

## [0.1.2](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.1...v0.1.2) (2026-10-23)


### Dependencies

* update dependency oxlint-tsgolint to v7.0.2005 ([#16](https://github.com/kanso-labs/kanso-ui-core/issues/16)) ([975adad](https://github.com/kanso-labs/kanso-ui-core/commit/975adad21c3ea68da599b384d28cafbd17d8e91d))
* update dependency tsdown to v0.23.2 ([#18](https://github.com/kanso-labs/kanso-ui-core/issues/18)) ([8d6fdbc](https://github.com/kanso-labs/kanso-ui-core/commit/8d6fdbcf704bd9a722584312e78da332a32e286b))

## [0.1.1](https://github.com/kanso-labs/kanso-ui-core/compare/v0.1.0...v0.1.1) (2026-10-21)


### Dependencies

* update kanso-labs/actions action to v4.3.1 ([#12](https://github.com/kanso-labs/kanso-ui-core/issues/12)) ([458db64](https://github.com/kanso-labs/kanso-ui-core/commit/458db64db8a4652c43bc5ed28804e98b90d9fef2))
* update node.js to v24.22.1 ([#13](https://github.com/kanso-labs/kanso-ui-core/issues/13)) ([3d911c1](https://github.com/kanso-labs/kanso-ui-core/commit/3d911c137c4a134414efccad57721cad02e6107d))

## 0.1.0 (2026-10-21)


### Features

* **glyphs:** add the glyph paths ([#9](https://github.com/kanso-labs/kanso-ui-core/issues/9)) ([bc26db2](https://github.com/kanso-labs/kanso-ui-core/commit/bc26db29cc6a44b665148b164362d8a3878def05))
* **themes:** add the seven demo schemes as --kui-* maps ([#8](https://github.com/kanso-labs/kanso-ui-core/issues/8)) ([341e6b4](https://github.com/kanso-labs/kanso-ui-core/commit/341e6b4a60286dc254d72ff5c4c778017b18c192))
* **tokens:** add the design tokens and publish tokens.json, tokens.css and KuiTheme ([#7](https://github.com/kanso-labs/kanso-ui-core/issues/7)) ([1ff13e2](https://github.com/kanso-labs/kanso-ui-core/commit/1ff13e28589613a1894864c141a73bb241663551))
