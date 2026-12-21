## ADDED Requirements

### Requirement: Composing from the component library

The skill SHALL provide `scripts/component-library.mjs` with a `scan` command that finds a project's Storybook configuration and version, its story files with their titles, components, and story names, its MDX docs, its component catalog (`componentCatalog.ts`), its component specification documents (`design-system/components/*.md` and `COMPONENT_INVENTORY.md`), and the component sources that have no story, skipping dependency folders, build output, and `product-design/`; it SHALL report the library as `storybook`, `components-only`, or `none`, and a fingerprint that changes whenever a story file, the catalog, or a specification document changes. A `usages` command SHALL list the files outside stories and tests that import or render a named component, with how often. The script SHALL write nothing.

When a project has a component library and `product-design/` documents exist, the skill SHALL learn the library and write `product-design/COMPONENT_GUIDE.md` from the skill's template: the library's location, its fingerprint, and the scan date; one Components row per component the product uses or is expected to use, with what it is used for and not used for in this product, the variants that change what a user sees, and the screens it is used on, linking to the story and the specification instead of copying their props tables, token contracts, or anatomy; Recipes for composites, modules, screens, and features; Gaps; Removed components; and Retired Recipes. A row derived from source and usages rather than stated by the catalog or the specification SHALL be marked `unconfirmed`. A large library SHALL be learned in passes, the components of the core-task screens first. Before the documents exist the skill SHALL use the scan in the session and write nothing.

Before composing UI in `build`, `fix`, or `feature-change`, the skill SHALL follow a recipe when one covers the part, SHALL otherwise compose from the Components rows by their use, and SHALL NOT rebuild a library component locally or restyle one in place on a screen. A missing component or variant SHALL be named in the result, recorded as a Gap, and sent through the `ds-governance` Composition Gate, with the closest existing component used and named until then. A recipe SHALL be recorded when the same composition appears on a second screen, a composite story shows one, the product manager accepts a screen that introduces one, or someone corrects how a part was put together; recipes SHALL follow the conventions' rules for IDs (`REC-<n>`, never reused), retiring, confirmation, and a limit of twenty rows. A recipe used on three or more screens with the same rules SHALL be offered to `ds-governance` as a shared component in one sentence and SHALL NOT be extracted without that gate.

`scripts/project-memory.mjs status` SHALL print a `component library` line and SHALL list `component-guide` in `due` when the project has a library and no `COMPONENT_GUIDE.md`, and `component-guide-behind` when the guide's `Library fingerprint:` differs from a fresh scan. For `component-guide` the skill SHALL do the first pass after the result of the current request and say so in one sentence; for `component-guide-behind` it SHALL update the guide before composing UI from it, adding new components, moving removed ones to Removed with the date and their replacement, and opening a question for the `design` area for each recipe that uses a removed component instead of rewriting it.

#### Scenario: A build composes from a recipe

- **WHEN** `build` adds a watchlist section to the stock page in a project whose `COMPONENT_GUIDE.md` holds `REC-3 自選股列` made of `StockSymbol + Text(title-medium, 1 line) + PriceChange + Sparkline(sm)`
- **THEN** the section is built from those components with the recipe's rules, no locally styled element imitates `PriceChange`, and the reply says in its existing sentences that `REC-3` was used

#### Scenario: A missing variant becomes a gap

- **WHEN** a screen needs a `Chip` in an expired state that the library's `Chip` does not have
- **THEN** the screen uses the closest existing variant and names it, `COMPONENT_GUIDE.md` › Gaps gets a row, the gap goes to the `ds-governance` Composition Gate, and no new `Chip` variant is written on the screen

#### Scenario: The status check finds the guide behind the library

- **WHEN** a story is added to `src/components/button/Button.stories.tsx` after `COMPONENT_GUIDE.md` recorded the library's fingerprint
- **THEN** the status line reads `guide behind`, `due` lists `component-guide-behind`, and the guide is updated before UI is composed from it

##### Example: what the status check lists

| Project | `COMPONENT_GUIDE.md` | `due` item |
| --- | --- | --- |
| `.storybook/` and one story file | none | `component-guide` |
| `.storybook/` and one story file | fingerprint equal to the scan | none |
| a story added since | the earlier fingerprint | `component-guide-behind` |
| no library | none | none |

#### Scenario: A project without a library

- **WHEN** the status check runs in a project with no story files, no `.storybook/` folder, no component catalog, and no component folder
- **THEN** the line reads `component library: none` and nothing about the library is due

### Requirement: Component library checks in review

When the project has a component library, `review` SHALL run three checks on the core-task screens alongside the visual craft checks: CL1, a library component rebuilt or restyled locally (P1, or P2 when only a token differs); CL2, a component used against its Not for, or a variant used for a meaning it does not have (P1); and CL3, the same composition built differently on two screens with no recipe (P2, or P1 on a core task). Each finding's basis SHALL name the check and the guide row. When the project has no library these checks SHALL NOT run and SHALL NOT be listed under Limits. The IDs CL1 to CL3 SHALL keep their meaning; new library checks SHALL be appended.

#### Scenario: A restyled button on the watchlist

- **WHEN** `review` finds a `div` on the watchlist screen styled to look like the library's `Button`
- **THEN** the report holds a P1 finding whose basis reads `CL1 · Components: Button`

#### Scenario: No library, no library checks

- **WHEN** `review` runs on a project whose status line reads `component library: none`
- **THEN** the report holds no CL finding and its Limits do not mention the library checks
