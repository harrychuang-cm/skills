## Purpose

Let a project override its design tokens in theme blocks of the token file, such as a dark theme `.sv-theme.sv-theme--dark { … }` on the scope element, and still index, show, re-bind, preview, verify and undo them in the inspector, writing each change into the block that sets the token.

## ADDED Requirements

### Requirement: A binding SHALL accept theme blocks

The binding key `tokens.themes` SHALL be optional; without it every behavior SHALL be that of 1.13.0. It SHALL be a list of 1 to 8 entries `{ "name", "selector" }`. A name SHALL be lowercase letters, digits and hyphens, starting with a letter, at most 32 characters, and unique. A selector SHALL be one compound selector made of an optional element name or `:root` followed by at least one class or id, with no whitespace, comma, combinator, attribute selector or other pseudo-class; it SHALL differ from `tokens.scope` and from every other theme selector. Any other value SHALL make the binding invalid. A theme SHALL be active for an element when the element's scope element matches the theme's selector.

#### Scenario: Theme values

- **WHEN** the binding's scope is `.sv-theme` and its `tokens.themes` is each value below
- **THEN** the result is as listed

##### Example: theme values

| `tokens.themes` | Result |
| --- | --- |
| absent | valid: no themes |
| `[{ "name": "dark", "selector": ".sv-theme.sv-theme--dark" }]` | valid |
| `[{ "name": "dark", "selector": ".sv-theme.sv-theme--dark" }, { "name": "day", "selector": ".sv-theme.sv-theme--day" }]` | valid |
| `[]` | invalid: "config.tokens.themes must list 1 to 8 themes" |
| `[{ "name": "Dark", "selector": ".sv-theme.sv-theme--dark" }]` | invalid: "config.tokens.themes[0].name must be lowercase letters, digits and hyphens" |
| `[{ "name": "dark", "selector": ".dark .sv-theme" }]` | invalid: "config.tokens.themes[0].selector must be one compound selector of classes and ids" |
| `[{ "name": "dark", "selector": ".sv-theme" }]` | invalid: "config.tokens.themes[0].selector is the scope" |
| two entries named `dark` | invalid: "config.tokens.themes[1].name is used twice" |

### Requirement: Token files SHALL be indexed with their theme blocks

With themes, each token file SHALL hold exactly one top-level rule on the scope, followed by at most one top-level rule per configured theme selector, and no at-rule; a top-level rule on any other selector, a second rule on a theme selector, or a theme rule before the scope rule SHALL disable token editing with the problem "must contain exactly one top-level <scope> rule and, after it, at most one rule per theme of tokens.themes" naming the file. A custom property of the prefix declared in a theme rule SHALL be recorded on its token as a theme declaration with the theme name, line, declared value, shape and alias, and SHALL NOT count as a duplicate declaration. A token declared twice in one theme rule SHALL be a duplicate in that theme. A token declared only in theme rules SHALL be indexed as theme-only: it does not resolve outside those themes and is never offered as the new token of a re-bind. Declarations that are not custom properties, such as `color-scheme: dark`, SHALL be ignored.

#### Scenario: Files with theme blocks

- **WHEN** the scope is `.sv-theme`, the theme `dark` is `.sv-theme.sv-theme--dark`, and the single token file has each top level below
- **THEN** the index is as listed

##### Example: index with themes

| Top level of the token file | Index |
| --- | --- |
| `.sv-theme { … }` then `.sv-theme.sv-theme--dark { color-scheme: dark; --t-sys-color-primary: var(--t-ref-palette-primary80); }` | token editing enabled; `--t-sys-color-primary` has a `dark` declaration aliasing `--t-ref-palette-primary80`; no duplicate diagnostic |
| `.sv-theme.sv-theme--dark { … }` then `.sv-theme { … }` | token editing disabled with the themes problem |
| `.sv-theme { … }`, `.sv-theme.sv-theme--dark { … }`, `.sv-theme.sv-theme--day { … }` with no theme `day` configured | token editing disabled with the themes problem |
| `.sv-theme { … }` then `.sv-theme.sv-theme--dark { --t-sys-color-glow: var(--t-ref-palette-primary90); }` where the base rule has no `--t-sys-color-glow` | token editing enabled; `--t-sys-color-glow` is theme-only |

### Requirement: The inspector SHALL name the active theme and follow the blocks that are in effect

With themes, a selected element's trace SHALL name the themes active on its scope element, and the inspector SHALL show "Theme: <name>" ("主題：<name>"), or "Theme: base" ("主題：基本") when none is active. Each link of a token chain SHALL be resolved in the block whose declaration wins on the scope element: a link set by an active theme's rule SHALL be status ok, name that theme, carry the theme declaration's line, and continue the chain with that declaration's alias. A link set by a rule that is neither the scope rule nor a configured theme rule SHALL still be overridden.

#### Scenario: A dark element

- **WHEN** the scope element carries `sv-theme sv-theme--dark`, the theme `dark` overrides `--t-sys-color-primary: var(--t-ref-palette-primary80)`, and an element whose color is `var(--t-comp-seal-container-color)` (aliasing `--t-sys-color-primary` in the base rule) is selected
- **THEN** the inspector shows "Theme: dark", and the chain is `--t-comp-seal-container-color` (base, ok) → `--t-sys-color-primary` (dark, ok) → `--t-ref-palette-primary80` (base, ok)

#### Scenario: A light element

- **WHEN** the same element is selected with the scope element carrying only `sv-theme`
- **THEN** the inspector shows "Theme: base" and the chain follows the base rule to `--t-ref-palette-primary40`

### Requirement: A re-bind SHALL write the block that sets the token

A component-token or system-token scope SHALL target the token's declaration in the block whose declaration wins on the scope element: the active theme's rule when it declares the token, otherwise the scope rule. Its target SHALL name the theme, or no theme for the scope rule, and its before value and line SHALL be that declaration's. The tier rules, the single-alias rule and the duplicate rule SHALL apply to that declaration. The apply SHALL rewrite only that line of that block. A scope that targets the scope rule while a theme is active, or while some configured themes do not override the token, SHALL say before anything is staged which themes change with it; a scope that targets a theme rule SHALL say that only that theme changes. No declaration SHALL be added to any block. A re-bind of a theme-only token at the scope rule SHALL be refused.

#### Scenario: Where a re-bind writes

- **WHEN** the theme `dark` overrides `--t-sys-color-primary` but not `--t-comp-seal-container-color`, the sys tier is writable, and each re-bind below is applied
- **THEN** it writes as listed

##### Example: re-bind targets

| Active theme | Re-bind | Writes | Shown before staging |
| --- | --- | --- | --- |
| dark | `--t-sys-color-primary` from `--t-ref-palette-primary80` to `--t-ref-palette-primary90` | that line of the dark rule; the base rule is unchanged | only dark changes |
| dark | `--t-comp-seal-container-color` from `--t-sys-color-primary` to `--t-sys-color-secondary` | that line of the base rule | dark does not override this token; base and dark change |
| none | `--t-sys-color-primary` from `--t-ref-palette-primary40` to `--t-ref-palette-primary50` | that line of the base rule | written to the base block; every theme overrides it, only the base look changes |
| none | `--t-comp-seal-container-color` from `--t-sys-color-primary` to `--t-sys-color-secondary` | that line of the base rule | the themes that do not override it change too: dark |

#### Scenario: A theme block re-bind through the API

- **WHEN** a batch re-binds `--t-sys-color-primary` with `theme: "dark"`, `before` `var(--t-ref-palette-primary80)` and `after` `var(--t-ref-palette-primary90)`
- **THEN** the apply succeeds, only the dark rule's line changes, and undo restores every byte; with `before` `var(--t-ref-palette-primary40)` it is refused as `stale-before`, and with `theme: "night"` it is refused as `locator-mismatch`

### Requirement: Preview, verify and undo SHALL use the same block

The live preview of a theme block re-bind SHALL change the property on the CSSOM rule of that theme's selector, and its draft id SHALL include the theme so that a base draft and a theme draft of one token are separate drafts. Verification SHALL read the declaration of that block in the served stylesheet. A reverse apply of a journaled theme re-bind SHALL invert it in the same block. A theme re-bind SHALL NOT rewrite component specification rows or produce container and content pairing offers.

#### Scenario: Preview in the dark block

- **WHEN** a draft re-binds `--t-sys-color-primary` in the dark block while the scope element carries the dark class
- **THEN** the preview changes the property on the `.sv-theme.sv-theme--dark` rule, the draft id is `token:--t-sys-color-primary@dark`, and applying it verifies against the dark rule's declaration

### Requirement: The AI result check SHALL compare token declarations per block

When an AI result changes a token file, the declared custom properties SHALL be compared per top-level rule: the set of rule and name pairs SHALL stay the same, and in one file for all tiers a changed value of a closed tier SHALL be refused as `tier-not-writable` in whichever block it is.

#### Scenario: A change hidden by a theme block

- **WHEN** the ref tier is closed, the theme `dark` declares `--t-ref-palette-primary80` too, and an AI result changes the base rule's `--t-ref-palette-primary80` only
- **THEN** the result is refused with `tier-not-writable`

### Requirement: Derivation SHALL propose theme blocks

When a token file's first top-level rule is on the scope and every later top-level rule is a compound selector that starts with the scope selector and adds classes or ids, the draft SHALL list them under `tokens.themes` in file order, named after the last added class with the scope class and `--` removed when it starts with them, made unique, with evidence naming the file and the selectors. Other later rules SHALL leave `tokens.themes` out and add a note naming them.

#### Scenario: A file with dark and day blocks

- **WHEN** the token file holds `.sv-theme { … }`, `.sv-theme.sv-theme--dark { … }` and `.sv-theme.sv-theme--day { … }`
- **THEN** the draft has `tokens.scope` `.sv-theme` and `tokens.themes` `[{ "name": "dark", "selector": ".sv-theme.sv-theme--dark" }, { "name": "day", "selector": ".sv-theme.sv-theme--day" }]`, and the draft resolves as a valid binding
