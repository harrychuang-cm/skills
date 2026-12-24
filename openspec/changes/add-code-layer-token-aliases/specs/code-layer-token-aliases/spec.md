## Purpose

Tokens that a component stylesheet reaches through a `var()` with a literal fallback or through a component-level alias custom property can be inspected and re-bound in Code Layer, with the fallback kept in step with the token.

## ADDED Requirements

### Requirement: A var() with a literal fallback SHALL be re-bindable

A declaration value in an indexed component stylesheet that is exactly one `var()` of a design token followed by a fallback that contains no `var()` SHALL be re-bindable in the same scopes as a `var()` without a fallback. A re-bind SHALL replace the token name and SHALL replace the fallback with the new token's resolved value (the value its chain resolves to in the scope rule, as the index records it), keeping the whitespace around the fallback. A value without a fallback SHALL get none. A fallback that contains a `var()` SHALL keep the row read-only with the reason `var-with-fallback`. Before anything is staged the panel SHALL say that the fallback is replaced with the chosen token's value. The server SHALL refuse a request whose after value carries any other fallback as `after-value-mismatch`; for a reverse apply of a journaled change the server SHALL accept the fallback the file held before, which SHALL be a value without `var()`, `;`, `{` or `}`.

#### Scenario: Fallback values

- **WHEN** a declaration is re-bound from `--t-sys-color-primary` to `--t-sys-color-secondary`, whose chain resolves to `#625b71`
- **THEN** the result is as listed

##### Example: fallback values

| Declared value | Result |
| --- | --- |
| `var(--t-sys-color-primary, #6750a4)` | `var(--t-sys-color-secondary, #625b71)` |
| `var(--t-sys-color-primary,#6750a4)` | `var(--t-sys-color-secondary,#625b71)` |
| `var(--t-sys-color-primary)` | `var(--t-sys-color-secondary)` |
| `var(--t-sys-color-primary, var(--t-sys-color-on-surface))` | read-only, `var-with-fallback` |

#### Scenario: Another fallback in the request

- **WHEN** a batch re-binds `var(--t-sys-color-primary, #6750a4)` with the after value `var(--t-sys-color-secondary, #000000)`
- **THEN** it is refused as `after-value-mismatch` and no file changes

### Requirement: An alias SHALL be followed to its token

A custom property that is not a design token SHALL be an alias for an element when the element or its nearest ancestor that declares it gets it from a declaration in an indexed component stylesheet whose value is one `var()` of a design token, with or without a literal fallback. A row whose declaration references an alias SHALL show the design token as its token, and its chain SHALL start with a link for the alias (its name, status `alias`, the stylesheet, the line and the declared value) followed by the chain of the token as the element's scope element resolves it, theme blocks included. An alias whose value references another custom property that is not a design token SHALL keep the row read-only with the reason `alias-of-alias`. An alias the element gets from an inline style or from a stylesheet that is not indexed SHALL keep the row read-only with the reason `alias-not-indexed`. Custom properties that are not referenced through an alias SHALL behave as in 1.14.0.

#### Scenario: A row through an alias

- **WHEN** `.lw-note { color: var(--demo-accent); }` is selected inside an element on which `.lw-alias-host { --demo-accent: var(--lw-sys-color-on-surface-variant, #6b5f58); }` applies, both in indexed component stylesheets
- **THEN** the color row's token is `--lw-sys-color-on-surface-variant`, its first chain link is `--demo-accent` with status `alias` and the line of that declaration, and the next link is `--lw-sys-color-on-surface-variant`

#### Scenario: An alias of an alias

- **WHEN** the alias host declares `--demo-accent: var(--demo-base)` and `--demo-base: var(--lw-sys-color-primary)`
- **THEN** the row is read-only with the reason `alias-of-alias`

### Requirement: The alias scope SHALL rewrite the alias definition and say what it reaches

A row through an alias SHALL offer the scope `alias`, which re-binds the alias declaration to another token of the same tier as the token it names, and SHALL be the default scope when it is available. Its impact SHALL count the declarations in indexed component stylesheets that reference the alias and the components they belong to, and its note SHALL name the alias, the stylesheet and the number of uses, and, when the binding lists themes, say that every theme changes. The token's own scopes (`component-token`, `system-token`) SHALL be offered as for a direct reference, with the theme block notes of 1.14.0. The `declaration` scope SHALL NOT be offered for a row through an alias. The scope SHALL be unavailable with the reason `file-not-writable` when the alias's stylesheet cannot be written.

#### Scenario: Scopes of a row through an alias

- **WHEN** the row of the alias scenario is opened in a binding whose sys tier is writable and which lists the theme `dark`, and `--demo-accent` is referenced by two declarations of one component
- **THEN** the scopes are `alias` (default), `component-token` when the token is a comp token and `system-token`, without `declaration`; the alias note names `--demo-accent`, its stylesheet and 2 uses and says every theme changes

### Requirement: An alias rewrite SHALL be applied as a re-bind of the alias declaration

An alias rewrite SHALL be sent as a `rebind-declaration` whose declaration property is the alias name, and the server SHALL resolve it like a declaration re-bind, including the fallback rule. For a declaration whose property is a custom property the server SHALL NOT apply the rule that limits a component stylesheet's references to its own component's comp tokens. A re-bind of a custom property declaration SHALL NOT rewrite component specification rows and SHALL NOT produce container and content pairing offers. Undo SHALL restore every byte, and a reverse apply SHALL restore the alias's previous token and fallback.

#### Scenario: An alias rewrite through the API

- **WHEN** a batch re-binds `--demo-accent` in the alias host rule from `--lw-sys-color-on-surface-variant` to `--lw-sys-color-primary`, whose chain resolves to `#3d6fb4`, with the before value `var(--lw-sys-color-on-surface-variant, #6b5f58)`
- **THEN** only that line changes, to `--demo-accent: var(--lw-sys-color-primary, #3d6fb4);`, no component specification row is rewritten and no pairing offer is produced, undo restores every byte, and a reverse apply puts back `var(--lw-sys-color-on-surface-variant, #6b5f58)`

### Requirement: Preview and verify of an alias rewrite SHALL use the alias declaration

The live preview of an alias rewrite SHALL set the alias property on the CSSOM rule of the alias declaration to the after value, fallback included, and its draft id SHALL be the id of that declaration re-bind. Verification SHALL read that declaration in the served stylesheet.

#### Scenario: Preview of an alias rewrite

- **WHEN** a draft rewrites `--demo-accent` to `--lw-sys-color-primary`
- **THEN** the alias host rule's `--demo-accent` reads `var(--lw-sys-color-primary, #3d6fb4)` in the page, every element that uses the alias is drawn with the new color, and applying it verifies against the served declaration
