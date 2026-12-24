## Purpose

Let a project declare its design tokens on a selector other than `:root`, such as a theme class that only part of the page carries, and still index, show, re-bind, preview, verify and undo them in the inspector.

## ADDED Requirements

### Requirement: A binding SHALL accept a token scope selector

The binding key `tokens.scope` SHALL be optional; without it the scope SHALL be `:root` and every behavior SHALL be that of 1.12.0. A scope SHALL be `:root` or one compound selector made of an optional element name followed by classes and ids, with no whitespace, comma, combinator, attribute selector or pseudo-class other than `:root`. Any other value SHALL make the binding invalid.

#### Scenario: Scope values

- **WHEN** the binding's `tokens.scope` is each value below
- **THEN** the result is as listed

##### Example: scope values

| `tokens.scope` | Result |
| --- | --- |
| absent | valid: scope `:root` |
| `".sv-theme"` | valid |
| `"main.app#root"` | valid |
| `".app .theme"` | invalid: "config.tokens.scope must be :root or one compound selector of an element name, classes and ids" |
| `".a, .b"` | invalid, same message |
| `"[data-theme]"` | invalid, same message |
| `""` | invalid, same message |

### Requirement: Token files SHALL be indexed from their scope rule

Each token file, in both layouts, SHALL hold exactly one top-level rule, whose selector is the scope, and no at-rule; otherwise token editing SHALL be disabled with the problem "must contain exactly one top-level <scope> rule" naming the file. Tokens SHALL be read from that rule. In a read-only source, a declaration in a rule whose selector is `:root` or the scope, outside any at-rule, SHALL count as a root declaration.

#### Scenario: Files under a scope

- **WHEN** the scope is `.sv-theme` and the single token file has each top-level shape below
- **THEN** the index is as listed

##### Example: index under a scope

| Top level of the token file | Index |
| --- | --- |
| one `.sv-theme { … }` rule | tokens indexed, token editing enabled |
| one `:root { … }` rule | token editing disabled: "must contain exactly one top-level .sv-theme rule" |
| `.sv-theme { … }` and `.sv-theme.sv-theme--dark { … }` | token editing disabled, same problem |

### Requirement: A re-bind SHALL rewrite the declaration in the scope rule

A token re-bind SHALL rewrite the token's declaration inside the scope rule of its token file, change only that line, and be undone byte for byte, with the tier rules unchanged.

#### Scenario: Re-bind under a scope

- **WHEN** the scope is `.sv-theme`, the comp tier is writable, and `--t-comp-seal-container-color: var(--t-sys-color-primary)` is re-bound to `--t-sys-color-secondary`
- **THEN** the apply succeeds, the token file differs in that one line, and undo restores every byte

### Requirement: The inspector SHALL resolve tokens at the nearest scope element

For a selected element, the inspector SHALL read token values, chains and picker swatch values on the nearest ancestor-or-self element that matches the scope, which is `<html>` for `:root`. A re-declaration of the token on an element between the selected element and that scope element SHALL be a scoped override, read-only as before. A rule on the scope element itself that wins over the token file's scope rule SHALL mark the chain link overridden, as a theme override on `<html>` does today. When no ancestor matches the scope, the token SHALL be shown as undefined there.

#### Scenario: Where a token is read

- **WHEN** the scope is `.lw-theme` and an element is selected in each position below
- **THEN** its token row is as listed

##### Example: resolving under a scope

| Selected element | Token row |
| --- | --- |
| `.lw-lead` inside `.lw-theme`, color reads `--lw-comp-lead-text-color` | the chain and values come from `.lw-theme`; the token picker opens; an apply is written to the scope rule and verified |
| the same element, with an element between it and `.lw-theme` re-declaring the token | read-only: `scoped-override` |
| an element outside every `.lw-theme` element reading the same token | the token is undefined there |

### Requirement: Live preview and verification SHALL use the scope

A token draft's live preview SHALL locate the token's declaration in the scope rule of the served token stylesheet, and verification SHALL compare the witness with the target token's value read on the witness's scope element.

#### Scenario: Preview and verify under a scope

- **WHEN** the scope is `.lw-theme` and a comp token draft is made, applied and undone from the inspector
- **THEN** the draft previews on the page, the apply is verified, the element is redrawn in the target token's color, and the undo is verified with the old color back

### Requirement: Derivation SHALL propose a scope found in the token files

`derive_binding.mjs` SHALL write `tokens.scope` in the draft when every token file has exactly one top-level rule and these rules share one selector other than `:root` that is a valid scope, with evidence naming the files; a single token file SHALL be a candidate when its one top-level rule uses such a selector.

#### Scenario: A scoped single file

- **WHEN** the only token file `src/tokens/all.css` holds ref, sys and comp declarations in one top-level `.app-theme` rule
- **THEN** the draft has `tokens.scope` `.app-theme`, `tokens.entry.source` `src/tokens/all.css` and tiers without `source`, the draft validates, and the evidence for `tokens.scope` names `src/tokens/all.css`
