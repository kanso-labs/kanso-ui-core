# The design system artifact

The Kanso UI design system is published as a Claude Design System artifact,
<https://claude.ai/artifact/TJSpYMBeBEMx1agnDVuZdv>, and **that artifact is the
design system's source of truth**: its tokens and their usage notes, the type
styles and families, the brand book, the cover, and each component's guidelines
and live preview. A person changes the design system there, in its page.

This repository holds `src/tokens/design.tokens.json`, the copy of the tokens
both libraries build from: it is published as `./tokens.json`, with
`./tokens.css` and the `light`, `dark` and `KuiTheme` of the main entry
generated from it. kanso-ui and react-native-kanso-ui each take the package as a
devDependency. A token edited in the artifact therefore reaches both libraries
the same way: through a pull request here, a release, and the Renovate bump that
follows it in each library.

The sync has two halves, one per repository. This directory is the tokens';
kanso-ui's `.design-sync/artifact/` is the rest, the bundle, the fonts, the
types and each component's preview and guidelines, and it holds the step that
publishes. A daily routine, "Kanso UI design system sync", runs both in one
session after release-please's 12:15 UTC run, this half first, and any session
asked to sync the artifact by hand follows the same steps.

## What lives where

| Artifact path under `project/` | Owned by     | Written by                                   |
| ------------------------------- | ------------ | -------------------------------------------- |
| `tokens.json`                   | the artifact | `tokens.mjs`, merging both sides (see below) |

Every other path is kanso-ui's half; its README has the rest of this table.

`notes.json` here holds the usage notes the artifact shows beside each token,
type style and token family, because `design.tokens.json` has no place for
them. It is part of the token source as far as a sync is concerned: a usage note
edited in the artifact comes back into this file.

`tokens.json`'s `meta` names both repositories. `repo` and `ref` are this one
and the commit of it the artifact was last synced from, which is what a pull
merges against. `refs` holds that commit again beside the kanso-ui commit the
same sync brought into the artifact, which is what kanso-ui's half diffs
against, and `components` maps each component to its entry in kanso-ui.

## What the artifact lists

The tokens are Kanso's, the design language the base takes its values from, so
the artifact's lists open with Kanso's own and follow with the Material Design
roles components read today:

- **Colours**: Kanso's, `kui-color-paper` to `kui-color-scrim`, each a value
  per scheme (Kanso's `surface` is `kui-color-kanso-surface`); then each
  Material Design role as a reference to the Kanso colour it takes, such as
  `{kui-color-paper}` for `kui-color-surface`. A role pointed at another colour in the
  page comes back as an alias of it; a literal `#rrggbb` or `rgba()` value
  comes back as that value. The inverse error aliases the other scheme's
  `critical`, which the artifact cannot say, so it shows the value.
- **Type**: Material Design's five groups, then Kanso's Voice, Interface and
  Figures, its `t-hero` to `t-figure-small`.
- **Spacing, radius, sizing and opacity**: Material Design's steps, then Kanso's
  under a `kanso-` segment, `kui-spacing-kanso-2xs` and the rest.
- **Shadows**: `kui-shadow-elevation1` to `5`, then Kanso's three,
  `kui-shadow-kanso-1` to `3`, each a value per scheme.

The artifact lists no product's colours. A product keeps its own palette in its
own package and builds its theme with the main entry's `defineProductTheme`, so
the design system shows the product roles at their base, ink. An artifact file
from before the product colours left the token file still lists them, under
the product's name; a pull finds them unedited and leaves them out, and the
build that follows it publishes the file without them. An edit made to one in
the page, its value or its usage note, is reported under `unmapped` as removed
in the repository rather than pulled back.

A file built before the base moved to Kanso, with the Material Design palette
tones in it, still pulls cleanly. `toArtifact` builds the old shape exactly from
an old token file, skipping a step the file does not have yet, such as the icon
sizes before they were added. So a pull finds only the edits the artifact made.
The live artifact's file is kanso-ui's from 2026-10-15, and it pulls with no
change against its base, kanso-ui-core's 20201bd, which `pull` finds itself.

## The script

- `tokens.mjs build <out.json> --ref main@<sha> --ui <kanso-ui checkout> --ui-ref main@<sha>`
  writes the artifact's `tokens.json` from `design.tokens.json` and
  `notes.json`. `--ref` is this repository's commit and `--ui-ref` kanso-ui's;
  `--ui` is where the component list is read from.
- `tokens.mjs pull <artifact tokens.json>` applies the artifact's edits since
  the commit its `meta.ref` names, and only those, to `design.tokens.json` and
  `notes.json`, then reruns `npm run tokens:build`. It prints what it changed,
  what also changed in the repository since then (`clashes`, where the artifact
  wins), and what has no place in the token file (`unmapped`), such as a colour
  added in the page, or an edit to a Material Design palette tone, which the
  token file no longer has. A field the artifact left as it was is the
  repository's to keep. A file whose `meta.repo` is not this repository, such
  as one kanso-ui wrote before the token half moved here, names no commit of
  this one. For that file the base is the commit of this repository whose build
  is closest to it, and `pull` finds it and prints it. It prefers commits up to
  the file's `meta.synced` date, and takes any commit when none is that old, as
  for the live file, which kanso-ui wrote before the tokens moved here. It
  refuses in a shallow clone, and when the closest commit differs from the file
  in more than 50 fields, since neither leaves a commit it can trust as the
  base. `--base <sha>` names the commit instead.
- `tokens.mjs check` proves the two directions agree: a pull of an unedited
  build changes nothing, one edit of every kind lands where it should, and a
  repository edit the artifact never touched survives a pull. Run it after
  changing either direction.

## The sync

Work in a scratch directory outside both repositories, `<dir>` below, with a
checkout of kanso-labs/kanso-ui beside this one. Read artifact files with the
Artifact tool's `read` and a `path`; never from a cached copy.

**The sync needs this repository's full history.** A pull reads its base from
the history, so a shallow clone, as `actions/checkout` and many sandboxes make
by default, leaves it without one. Clone without `--depth`, or run
`git fetch --unshallow` first. `pull` refuses a shallow clone rather than take
the head as its base.

1. **Read the artifact.** `project/design-system.json` and
   `project/tokens.json`. The sha in `tokens.json`'s `meta.ref` is the commit of
   this repository the artifact was last synced from.
2. **Bring the artifact's edits into this repository.** On the branch
   `design-sync/artifact` reset to `origin/main`, run
   `node .design-sync/artifact/tokens.mjs pull <dir>/tokens.json`.
   - If it changed anything, commit it, run `npm run lint`, `npm run build` and
     `npm test`, and open a pull request from that branch, or push to the one
     already open from it. Title it as the Conventional Commit for what changed
     — `fix(tokens): …` for an adjusted value, `feat(tokens): …` for a new one —
     with the `kind:` label read off its type (`kind:fix` for a `fix`) and
     `area:foundations`. Name each value it changes, with its old and new value,
     and list the `clashes` and the `unmapped` entries in its body, the second
     as what a person has to decide.
   - An edit to the brand book that asks for a change in the token file — a new
     role, a new step on a scale — becomes an issue here naming the artifact
     edit.
3. **Build the artifact's tokens.json.** On the same branch, which is now
   `origin/main` with the artifact's edits applied, run
   `node .design-sync/artifact/tokens.mjs build <dir>/project/tokens.json --ref main@<sha> --ui <kanso-ui checkout> --ui-ref main@<kanso-ui sha>`,
   `<sha>` being `origin/main`'s here and `<kanso-ui sha>` `origin/main`'s
   there. The file carries the repository's changes, keeps every artifact edit
   not yet released, and moves `meta.ref` to this commit. A later pull then
   finds the same unreleased edits again, which keeps the pull request from
   step 2 current until it merges.
4. **Go on to kanso-ui's half**, in its `.design-sync/artifact/README.md`. Its
   publish sends this `tokens.json` with the rest, and a file whose bytes match
   what the artifact serves is left out of it.
