## Purpose

Let a project keep its three token tiers (ref, sys, comp) in one stylesheet, told apart by their name prefixes, and load that stylesheet from a component module instead of the Storybook preview, while each tier keeps its own writability and the ref tier is never written.

## ADDED Requirements

### Requirement: A binding SHALL accept one token file for all tiers

A binding whose `tokens.tiers` entries all omit `source` SHALL be valid: the tiers are declared in the file `tokens.entry.source`, and `tokens.entry.mirror`, when set, mirrors that file. A binding whose tiers all name `source` SHALL behave as before. A binding where some tiers name `source` and others do not, or where a tier names `mirror` without `source`, SHALL be invalid.

#### Scenario: The binding shapes

- **WHEN** the binding's `tokens.tiers` is each of the shapes below
- **THEN** the result is as listed

##### Example: tier shapes

| `tokens.tiers` | Result |
| --- | --- |
| ref, sys, comp each with `source` | valid: three tier files, as before |
| `[{ "tier": "ref" }, { "tier": "sys" }, { "tier": "comp", "writable": true }]` | valid: one file, `tokens.entry.source` |
| ref and sys with `source`, comp without | invalid: "every tier names its own source file, or none does" |
| `{ "tier": "comp", "mirror": "x.css" }` without `source` | invalid: "a tier without source is mirrored by tokens.entry.mirror" |
| `{ "tier": "ref", "writable": true }` without `source` | invalid: the ref tier cannot be writable |

### Requirement: Tiers in one file SHALL be told apart by name prefix

In a single token file, every custom property named `--<prefix>-ref-…`, `--<prefix>-sys-…` or `--<prefix>-comp-…` SHALL be indexed as a design token of that tier, with that tier's writability. A custom property without one of these prefixes SHALL NOT be a design token and SHALL be reported once as the diagnostic `token-without-tier`. The file SHALL hold exactly one top-level `:root` rule and no at-rule; otherwise token editing SHALL be disabled with a problem naming the file, as for a tier file.

#### Scenario: Tokens of one file

- **WHEN** the single file with prefix `t` declares, inside one `:root` rule, the names below, and only the comp tier is writable
- **THEN** each name is indexed as listed

##### Example: tier by prefix

| Declaration | Tier | Writable | Design token |
| --- | --- | --- | --- |
| `--t-ref-color-red-60: #FE0B05` | ref | no | yes |
| `--t-sys-color-primary: var(--t-ref-color-red-60)` | sys | no | yes |
| `--t-comp-seal-shape: var(--t-sys-shape-corner-sm)` | comp | yes | yes |
| `--t-brand-glow: 4px` | — | no | no; diagnostic `token-without-tier` |

#### Scenario: A second top-level rule

- **WHEN** the single file has a `:root` rule and a `.dark` rule at the top level
- **THEN** `GET /index` reports token editing disabled with the problem "must contain exactly one top-level :root rule", and every token row is read-only

### Requirement: Writes to one file SHALL keep each tier's writability

A re-bind of a token in the single file SHALL be accepted only when that token's tier is writable, with the same tier rules as tier files (comp points to sys, sys to ref). The file SHALL be in the writable set when any of its tiers is writable. Operations of one batch that touch the file SHALL be written in one write, recorded as one apply that undo puts back byte for byte, and the mirror, when configured, SHALL be written after the source as for tier files.

#### Scenario: Re-binds in one file

- **WHEN** the single file is bound with comp writable and sys closed, and each re-bind below is applied
- **THEN** the result is as listed

##### Example: which re-binds are accepted

| Operation | Result |
| --- | --- |
| `--t-comp-seal-shape` from `--t-sys-shape-corner-sm` to `--t-sys-shape-corner-md` | written: one line of the file changes; verified |
| `--t-sys-color-primary` from `--t-ref-color-red-60` to `--t-ref-color-blue-70` | refused `tier-not-writable` (tier `sys`); nothing written |
| the same sys re-bind with `tokens.tiers[sys].writable: true` | written |
| any re-bind of a `--t-ref-…` token | refused; the ref tier is never written |

#### Scenario: Two tiers in one batch

- **WHEN** the sys tier is open and one batch re-binds a comp token and a sys token of the single file, then the apply is undone
- **THEN** the file is written once with both lines changed, the mirror equals the source, and undo puts every byte of both files back

### Requirement: The AI scope gate SHALL keep closed tiers of one file unchanged

When the single token file is in the AI request's allowed set, an AI result that changes the value of a declaration whose tier is not writable SHALL be refused as a whole with the violation `tier-not-writable` on that file, and the project SHALL NOT change. A result that changes only declarations of writable tiers SHALL be judged as before (declared names unchanged, the file parses).

#### Scenario: An AI result in one file

- **WHEN** an AI run's working copy changes the single file as below, with comp writable and sys closed
- **THEN** the gate decides as listed

##### Example: gate decisions

| Change in the file | Decision |
| --- | --- |
| `--t-comp-seal-shape` now `var(--t-sys-shape-corner-md)` | accepted |
| `--t-ref-color-red-60` now `#00FF00` | refused: `tier-not-writable` |
| `--t-sys-color-primary` now `var(--t-ref-color-blue-70)` | refused: `tier-not-writable` |
| a new `--t-comp-seal-gap` declaration | refused: `token-set-changed`, as before |

### Requirement: The token file SHALL work when a component module imports it

The token file SHALL be usable when a component module imports it rather than the Storybook preview: the inspector SHALL find its served stylesheet by its dev id in any story that loads it, and in a story that does not, a token re-bind SHALL say the token stylesheet is not loaded, as it does today. `derive_binding.mjs` SHALL propose a stylesheet inside the Storybook project that declares tokens of at least two tiers of one prefix in one top-level `:root` rule, and imports nothing, as a single token file: the binding draft has `tokens.entry.source` set to it and tiers without `source`, and the evidence names the modules that import it.

#### Scenario: A story that imports the token file

- **WHEN** a story whose component imports the single token file is open and a person selects an element whose color reads a comp token
- **THEN** the color row shows the comp token and its chain, the token picker opens, and an apply is written to the single file and verified

#### Scenario: The proposal for a single file

- **WHEN** `derive_binding.mjs` runs on a project whose only token file is `src/tokens/all.css` with ref, sys and comp declarations in `:root`, imported by `src/pages/Landing.tsx`
- **THEN** the binding draft has `tokens.entry.source` `src/tokens/all.css` and tiers `ref`, `sys`, `comp` (comp writable) without `source`, the draft validates, and the evidence for `tokens.entry` says it holds the three tiers and is imported by `src/pages/Landing.tsx`
