# uiux-director-skill Specification

## Purpose

Define a portable skill for Claude Code, Codex, and Cursor that acts as a UI/UX design director for product managers. It clarifies the target audience and product purpose, records a design direction, a Material Design 3 token plan, and an experience map as durable project documents that later AI sessions follow, and reviews or repairs vibe-coded products so users do not get lost and core features are not buried.

## Requirements

### Requirement: Installable skill identity

The skill SHALL live in the `uiux-director/` folder with SKILL.md frontmatter `name: uiux-director`, matching the folder name. Its description SHALL be written in English and SHALL include Traditional Chinese trigger phrases that product managers use, including 設計方向, UX 健檢, TA, 使用者會迷路, and 功能藏太深. The repository installer SHALL enumerate the skill without error.

#### Scenario: Installer enumerates the skill

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `uiux-director` and does not report a name or description mismatch

#### Scenario: Unrelated installs are no longer blocked

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill anti-ai-style --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `anti-ai-style` instead of failing on the `uiux-director` folder


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Mode resolution

The skill SHALL operate in exactly one of six modes per request: `discover`, `build`, `review`, `fix`, `feature-change`, and `designer-check`. An explicit mode named by the user SHALL take precedence. When no mode is named, the skill SHALL resolve the mode from the request and the target project state as shown in the example table, and SHALL state the resolved mode in its first reply.

#### Scenario: Mode resolved from request and project state

- **WHEN** a request names no mode
- **THEN** the skill selects the mode from the request intent and the presence of `product-design/` documents and existing UI, and announces it

##### Example: default mode selection

| Request intent | `product-design/PRODUCT_BRIEF.md` | Existing UI in target | Resolved mode |
| --- | --- | --- | --- |
| Start or shape a product idea | absent | absent | `discover` |
| Look at or improve the current product | absent or present | present | `review` |
| Apply selected review findings | present | present | `fix` |
| Add, remove, or move a feature | absent or present | absent or present | `feature-change` |
| Make or change a screen | present with a confirmed direction | absent or present | `build` |
| Make or change a screen | absent | absent or present | `discover` before `build` |
| Change a recorded direction decision (density, color, type, navigation) | present with a confirmed direction | absent or present | `build`, as a direction change (Authority) |
| Prepare or record a check with the team's designer, or hand the product over to the designer | absent or present | absent or present | `designer-check` |


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Durable product-design documents

The skill SHALL record its decisions in the target project's `product-design/` folder as four documents created from the skill's templates: `PRODUCT_BRIEF.md` (target audience, context of use, device, expertise, product purpose, success measures, non-goals, research summary with sources), `DESIGN_DIRECTION.md` (the eight design decisions, the density profile, the Material Design 3 token plan, and the not-doing list), `EXPERIENCE_MAP.md` (core tasks, feature registry, navigation model, depth thresholds), and `DECISION_LOG.md` (the document language, the team's designer, and dated entries recording what changed, why, and who confirmed it). Before UI work in any mode, the skill SHALL read the existing documents and treat confirmed entries as the authority for the product. The skill SHALL NOT keep decisions only in conversation memory.

#### Scenario: Later session continues from the documents

- **WHEN** a new AI session runs `build` in a project whose `product-design/` folder holds a confirmed brief, direction, and experience map
- **THEN** the session reads the four documents before generating UI and does not re-ask questions those documents already answer

#### Scenario: Unconfirmed content is labeled

- **WHEN** the skill writes an inferred or assumed answer the product manager has not confirmed
- **THEN** the entry is marked as unconfirmed in the document and is listed as an open question in `DECISION_LOG.md`


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Agent instruction pointer

After it first creates `product-design/`, or when the documents exist and an instruction file at the target project root has no block, the skill SHALL add a managed block delimited by `<!-- uiux-director:START -->` and `<!-- uiux-director:END -->` to each existing `AGENTS.md` and `CLAUDE.md` at the target project root, instructing agents to read the `product-design/` documents before UI work. The block SHALL also instruct agents, including when the skill is not invoked, to update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry in the same change whenever they add, remove, or move a feature or change what a confirmed entry describes, and to ask and record a reason before changing an entry marked `confirmed (designer)`. Re-running SHALL replace the managed block rather than duplicate it, and SHALL NOT modify content outside the markers. When neither file exists, the skill SHALL ask the user which file to create before writing one.

#### Scenario: Pointer added idempotently

- **WHEN** the skill runs twice in a project whose `AGENTS.md` already contains unrelated instructions
- **THEN** `AGENTS.md` contains exactly one uiux-director managed block and the unrelated instructions are unchanged

#### Scenario: No instruction file exists

- **WHEN** the target project root has neither `AGENTS.md` nor `CLAUDE.md`
- **THEN** the skill asks the user which file to create and writes no instruction file before the answer


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Document language selection

Before writing the first `product-design/` document, the skill SHALL ask the user once to choose the document language, offering 繁體中文 as the first, recommended default and English as the second option, plus a custom-language option. It SHALL record the answer in `DECISION_LOG.md` as `Document Language: <language-tag> (<human-readable name>)` and SHALL NOT ask again while a recognizable record exists. A missing or unrecognizable record SHALL be treated as first use. An explicit user request to switch SHALL update the record, add a dated log entry, and apply the new language to subsequently written sections without rewriting untouched sections. Section headings and table headers SHALL keep an English canonical form; for a non-English document language, a full-width parenthesized annotation in that language SHALL follow the English text, and narrative content SHALL be written in the document language.

#### Scenario: First use asks with Chinese as the default

- **WHEN** the skill is about to create `product-design/` in a project without `DECISION_LOG.md`
- **THEN** the skill asks for the document language with 繁體中文 offered first as the recommended default, and records `Document Language: zh-Hant (繁體中文)` when the user accepts the default

#### Scenario: Recorded language is reused

- **WHEN** `DECISION_LOG.md` contains `Document Language: en (English)`
- **THEN** the skill writes new document content in English without asking

##### Example: heading form by language

| Document Language | Heading written |
| --- | --- |
| zh-Hant (繁體中文) | `## Target Users（目標使用者）` |
| en (English) | `## Target Users` |


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Discovery interview and product research

In `discover` mode the skill SHALL ask one focused question at a time until it has the primary target audience (who they are, context of use, primary device, domain expertise), the product purpose, up to three core tasks, and how success is observed, and it SHALL ask once about brand materials and liked references as defined in the PM reference materials requirement. When the product manager supplies meeting notes, a client brief, or an existing specification, the skill SHALL read them before the first question, use the answers they contain while naming the source, and ask only what they leave open. It SHALL then research comparable and analogous products and domain conventions, citing a source link for every reference product and every convention claim, and SHALL distinguish sourced facts from its own inferences. It SHALL NOT invent products, metrics, or sources; when research tools are unavailable it SHALL say so and mark affected entries as unverified. Interview answers and research SHALL be written to `PRODUCT_BRIEF.md` only after the product manager confirms the summary.

#### Scenario: Interview asks one question at a time

- **WHEN** a product manager starts `discover` with only a one-line product idea
- **THEN** the skill asks a single question about the primary target audience and waits for the answer before asking the next question

#### Scenario: Research without web access

- **WHEN** the host exposes no web search or fetch tool during `discover`
- **THEN** the skill states that research could not be performed, lists only references the product manager supplied, and marks the research section as unverified

#### Scenario: Supplied meeting notes answer questions

- **WHEN** a product manager starts `discover` and supplies client meeting notes that describe the primary users and the product purpose
- **THEN** the skill states which answers it took from the notes, does not ask those questions again, and asks only the questions the notes leave open


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Design direction comparison with references and demo

Before a design direction is confirmed, the skill SHALL present two or three candidate directions in a self-contained HTML comparison page written to `product-design/direction-comparison.html`, built from the skill's `assets/direction-comparison.template.html`. Each candidate SHALL show: a one-line summary tied to the target audience, its density profile values, its key colors and main Material Design 3 system choices (color roles, typescale roles, shape scale, density scale), at least two real reference products each with a source URL, what to borrow and what not to borrow from each reference, and a demo of the same product screen rendered in that direction. The demo SHALL use the product manager's own screen when one exists, and otherwise a core-task screen drafted from the brief with realistic domain content. Reference cards SHALL link to sources and SHALL NOT embed copied third-party images unless the product manager supplied them. Each candidate's demo SHALL be styled only through that candidate's `--md-sys-*` values and the `--md-comp-*` slots that alias them, with no hex values and no `--md-ref-*` references in the demo markup or its styles, so the same demo markup renders every candidate. The page SHALL render without network access, SHALL lay the candidates side by side on wide screens and stacked on narrow screens, and SHALL itself avoid the generic AI-style patterns the skill forbids. The product manager's choice, including any mix of candidates, SHALL be recorded in `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

#### Scenario: Product manager compares directions visually

- **WHEN** `discover` reaches the design direction step for a stock-watchlist product with an existing watchlist screen
- **THEN** `product-design/direction-comparison.html` shows two or three candidates, each rendering the same watchlist screen and listing at least two reference products with source links

#### Scenario: Mixed choice is recorded

- **WHEN** the product manager picks the density of candidate A with the color roles of candidate B
- **THEN** `DESIGN_DIRECTION.md` records the combined direction and `DECISION_LOG.md` records the choice with the date and the confirmer


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Density profile derived from the audience

`DESIGN_DIRECTION.md` SHALL express breathing room as a density level (compact, regular, or spacious) plus concrete values for the spacing scale, gap between related elements, gap between sections, body text size and line height, maximum content width, and the number of primary items visible in the first viewport. Each value SHALL state the audience or task reason it serves. Each density level SHALL also be expressed in Material Design 3 terms: the M3 density scale value for component heights, the spacing-ladder labels used for related-element and section gaps, the typescale role used for body text, and layout margins per window size class (16px for compact windows narrower than 600px and 24px for medium and wider windows, unless the direction records a reason to differ). A density choice justified only by appearance words such as premium, modern, or clean SHALL be rejected and re-derived from the audience and task.

#### Scenario: Density follows the audience

- **WHEN** the brief describes the primary audience as professional traders scanning many quotes during market hours
- **THEN** the direction records a compact density level with values and reasons that keep more rows visible in the first viewport

##### Example: two audiences, two density profiles

| Field | Professional traders (compact) | Retired investors checking weekly (spacious) |
| --- | --- | --- |
| Reason | Scan many quotes quickly during market hours | Read calmly; larger targets and text reduce errors |
| M3 density scale | −2 | 0 |
| Gap between related elements | `gap-stack-2xs` to `gap-stack-xs` (4–8px) | `gap-stack-sm` to `gap-stack-md` (12–16px) |
| Gap between sections | `md` (16px) | `2xl` to `3xl` (32–40px) |
| Body text role | `body-medium` (14/20) | `body-large` raised to a custom step `body-large-plus` (18/28) for older readers |
| Primary items visible in first viewport | 15 or more quote rows | 5–6 holdings |

#### Scenario: Appearance-only justification is rejected

- **WHEN** a candidate density is justified only as "more whitespace feels premium"
- **THEN** the skill replaces the justification with an audience or task reason, or changes the value


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Experience map with depth thresholds

`EXPERIENCE_MAP.md` SHALL list up to three core tasks, each with its entry point, current step count, and target step count, and a feature registry where every feature has a tier (core, secondary, occasional), a status (active, parked, removed), its entry location, and its depth. A step SHALL count one user navigation action (tap, click, menu open, or list selection) taken from the product's entry screen until the screen where the task's primary action is available. Default thresholds SHALL be at most two steps for core tasks and at most three for secondary features; a product SHALL be able to override a threshold in `EXPERIENCE_MAP.md` with a recorded reason. A core task reachable only through an overflow menu, a settings page, or a hover-only control SHALL fail regardless of step count.

#### Scenario: Depth is checked against thresholds

- **WHEN** the skill evaluates the core tasks recorded in `EXPERIENCE_MAP.md`
- **THEN** each task is marked pass or fail against its threshold, and failures are reported with the path that was counted

##### Example: step counting

| Task | Tier | Counted path from entry screen | Steps | Threshold | Result |
| --- | --- | --- | --- | --- | --- |
| Place a buy order | core | Home → tap Watchlist tab → tap stock row (Buy button visible) | 2 | 2 | pass |
| Set a price alert | core | Home → open ⋯ menu → Settings → Alerts → Add | 4 | 2 | fail |
| Export history | secondary | Home → Account → History (Export visible) | 2 | 3 | pass |
| Compare two stocks | core | Home → hover row → Compare (hover-only) | 2 | 2 | fail: hover-only entry |


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Review mode experience health check

In `review` mode the skill SHALL NOT modify UI source. When `PRODUCT_BRIEF.md` is absent it SHALL infer the target audience, product purpose, and core tasks from the code and rendered screens, and confirm them with the product manager using at most three questions before judging. It SHALL build the current experience map from routes, navigation structure, and rendered screens, and SHALL check wayfinding: each page title matches the label of the control that opened it, navigation indicates the current location, every page offers a visible way back or out, success, empty, and error states offer a next step, one concept uses one name across the product, dialogs are not stacked, flows longer than three steps show progress, and mobile top-level navigation has at most five items. It SHALL check core-task depth against the experience map thresholds. It SHALL report literal color, spacing, radius, and type values in UI code and direct use of reference-tier (`--md-ref-*`) tokens in UI code as findings. Visual AI-style findings SHALL come from the `anti-ai-style` review mode and design-system findings from `ds-governance` when those skills are available. The report SHALL be written in the document language to `product-design/reviews/<YYYY-MM-DD>-review.md`, rank findings as P0 (users get lost, stuck, or cannot reach a core task), P1 (unclear hierarchy or extra effort), or P2 (polish), and state for each finding the problem, the impact on users, the basis (the rule, threshold, or evidence the finding fails, such as a depth threshold, a wayfinding check, an `anti-ai-style` tell ID, a token check, a PM reference, or a researched convention), the recommendation, and whether the fix is UI-only or needs engineering confirmation. When handing the report back, the skill SHALL ask whether the product manager has reference websites, apps, or screenshots to use before `fix` changes visuals; this question SHALL NOT count toward the three confirmation questions and SHALL NOT delay the report. When the team has a designer on record, a finding that has more than one defensible fix and whose choice shapes the product's look or structure SHALL be marked as needing the designer's decision, and the hand-back SHALL state how many findings are marked this way and offer `designer-check`. Alongside the Markdown report, the skill SHALL write `product-design/reviews/<YYYY-MM-DD>-review.html` from the HTML report template, generated from the Markdown report: the summary with finding counts and fix progress, the core-task depth table, and every finding with its status, why it should change (its impact on users and its basis), and the recommendation, so the product manager can judge each finding before any fix. For each finding seen on a screen it SHALL save a screenshot of that screen, taken from the rendered product or supplied by the product manager, as `before-<ID>.png` in the report's screenshot folder, which has the report's file name without `.md` (`product-design/reviews/<YYYY-MM-DD>-review/`, or `<YYYY-MM-DD>-review-2/` for a second report that day, so a later report never overwrites an earlier report's screenshots), and show it with the finding, marking the problem area on top of the image when its position is known without altering the screenshot; when no screenshot can be taken, the page SHALL say so with the reason, and the skill SHALL NOT draw or simulate a screen. Screenshots SHALL be taken with sample or test data. The page SHALL load no external resources. The Markdown report SHALL remain the record that later sessions and `fix` read, and the hand-back SHALL give the HTML page's path and how to open it before the Markdown report's path.

#### Scenario: Finding that needs the designer's decision

- **WHEN** a review of a product with a designer on record finds two card styles used for the same kind of content
- **THEN** the report marks the finding as needing the designer's decision with the options, and the hand-back offers `designer-check`

#### Scenario: Review of a half-built vibe-coded product without a brief

- **WHEN** a product manager asks for a UX review of a project that has UI routes but no `product-design/` folder
- **THEN** the skill asks at most three confirmation questions about audience, purpose, and core tasks, then writes a dated review report and changes no UI source files

#### Scenario: References are requested at hand-back

- **WHEN** the skill hands back a review report after asking two confirmation questions
- **THEN** the hand-back message asks whether the product manager has reference websites, apps, or screenshots for the visual fixes, and the review asked no more than three confirmation questions before the report

#### Scenario: Buried core feature is a P0 finding

- **WHEN** the review finds a confirmed core task reachable only through the settings page
- **THEN** the report lists it as P0 with the counted path, the user impact, and a recommended entry point

#### Scenario: Review report has a page with screenshots

- **WHEN** a review of a product that runs locally finds P0-1 on the watchlist screen
- **THEN** the skill writes the Markdown report and an HTML page of the same name, saves `before-P0-1.png` of the watchlist screen in the report's folder, the page shows it with P0-1 together with why it should change (the impact on users and the threshold it exceeds) and the recommendation, and the hand-back gives the HTML page's path before the Markdown report's path

#### Scenario: Screen that cannot be rendered

- **WHEN** the product cannot be run and the review reads only source
- **THEN** the HTML page shows no screenshot for the findings, states that the screens were not rendered and why, and contains no drawn or simulated screen


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Fix mode logic lock

In `fix` mode the skill SHALL apply only the findings the product manager selected from a review report or the decisions listed as follow-up on a designer check page. It SHALL change only UI structure, layout, styling, copy, and state presentation, and SHALL NOT change data structures, state management, API calls, or event-handler logic. A selected finding that requires such a change SHALL be marked as needing engineering confirmation and left unapplied. A selected finding marked as needing the designer's decision SHALL be applied with the option the product manager chooses and recorded as an open question owned by the designer. Changes SHALL proceed in layers (tokens and theme, then shared components, then page composition, then missing states) and follow `ds-governance` approval gates when available. After applying, the skill SHALL re-check the affected findings and record each selected item's outcome in the document it came from: a review finding as a row in the report's `Fix Log` section, and a designer check decision in the Status and Fix record columns of that page's After The Check table. Each record SHALL state the date, one status (`fixed`, `fixed with the PM's option (designer to confirm)`, `deferred: needs engineering confirmation`, or `deferred: waiting for a PM decision`), what changed, the files changed, how it was verified (rendered and seen at a stated viewport, or read from source only, with the recounted steps for a depth finding), and the reason when the outcome departs from the recommendation or is deferred. Records SHALL be appended: a later run on the same item adds a row and SHALL NOT rewrite an earlier one, and an item without a row has not been selected. The skill SHALL then append one `DECISION_LOG.md` entry that lists the fixed and deferred IDs and points to the record, and end with a short summary of what was fixed, what was deferred, and what was verified by rendering versus by reading source, naming where the record is. When re-checking, the skill SHALL re-render each applied finding's screen at the viewport of its before screenshot and save it as `after-<ID>.png` in the report's screenshot folder (replacing an earlier one for the same finding). After recording, it SHALL regenerate the HTML page from the Markdown report so that each applied finding shows before and after side by side, each deferred finding shows its reason, and each finding not yet selected is labeled as not selected. When the changed screen cannot be rendered, the page SHALL say so and the record SHALL say the fix was verified from source only.

#### Scenario: Logic change is deferred

- **WHEN** a selected finding requires moving a core feature to a new route that changes the router's data loading
- **THEN** the skill applies no change for that finding, marks it as needing engineering confirmation in the summary, and adds a Fix Log row for it with status `deferred: needs engineering confirmation` and the reason

#### Scenario: Fix outcomes are kept in the report

- **WHEN** the product manager selects P0-1, P0-2, and P1-3 from a review report, and P1-3 needs a change to event-handler logic
- **THEN** the report's Fix Log gains three rows: P0-1 and P0-2 with status `fixed`, the files changed, and how each was verified, and P1-3 with status `deferred: needs engineering confirmation` and the reason; `DECISION_LOG.md` gains one entry that lists the three IDs and points to the Fix Log; and the summary names the report path

#### Scenario: Fixing a deferred finding later adds a row

- **WHEN** a Fix Log holds P1-2 as `deferred: waiting for a PM decision`, and in a later session the product manager answers the question and selects P1-2 again
- **THEN** the skill applies P1-2 and adds a new row with status `fixed`, and the earlier deferred row stays unchanged

#### Scenario: Fixed finding shows before and after

- **WHEN** the product manager selects P0-1 and P1-3 from a review that has an HTML page, and the skill fixes P0-1 and defers P1-3
- **THEN** the report's folder holds `before-P0-1.png` and `after-P0-1.png` taken at the same viewport, the regenerated page shows them side by side with P0-1, shows P1-3 with its deferral reason, and labels the other findings as not selected


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Non-blocking build mode guardrails

In `build` mode the skill SHALL complete the requested screen change following the recorded direction and SHALL NOT block the change on guardrail findings. When the result has more than one primary action in a single region, a dialog with more than six input fields, a narrow table with more than six columns, or a core task that the change pushes beyond its depth threshold, or when three or more screens are recorded in `EXPERIENCE_MAP.md` while the direction's designer check is still waiting, the skill SHALL append at most two sentences of director advice after the result. Before generating UI it SHALL apply `anti-ai-style` prevent mode when available, using `DESIGN_DIRECTION.md` as the recorded direction.

#### Scenario: Guardrail advice does not block

- **WHEN** a product manager asks for a modal containing nine input fields during `build`
- **THEN** the skill builds the modal as requested and appends one or two sentences recommending a drawer or a separate page

#### Scenario: Waiting designer check is suggested, not enforced

- **WHEN** `build` adds a fourth screen to a product whose `DESIGN_DIRECTION.md` shows `Designer check: waiting`
- **THEN** the skill builds the screen as requested and appends a sentence suggesting `designer-check` while the direction can still change


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Feature change impact check

In `feature-change` mode, before implementing an added feature the skill SHALL state its proposed tier, entry location, and resulting depth, and whether the addition pushes any core task beyond its threshold or the top-level navigation beyond its item limit; when it does, the skill SHALL present the trade-off and wait for the product manager's choice. When removing a feature it SHALL remove its entry points, navigation items, and links to it, mark the feature as removed in the feature registry rather than deleting the row, and record the change in `DECISION_LOG.md`.

#### Scenario: Addition would bury a core task

- **WHEN** the product manager adds a sixth top-level tab to a mobile product whose navigation already has five items
- **THEN** the skill reports the navigation limit, proposes alternatives, and waits for a choice before changing navigation

#### Scenario: Removed feature leaves no dead links

- **WHEN** the product manager removes the "community" feature
- **THEN** its navigation item and links are removed, the registry row shows status removed, and `DECISION_LOG.md` has a dated entry


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Delegation to companion skills with fallback

The skill SHALL delegate generic AI-style judgment to `anti-ai-style`, token and shared-component decisions to `ds-governance`, and Storybook prototype and handoff documents to `storybook-product-prototype`, passing the `product-design/` documents as input. `scripts/skill-dependencies.json` SHALL list `anti-ai-style` and `ds-governance` as `support` dependencies of `uiux-director`. When a companion skill is unavailable, the skill SHALL use its own compact baseline rules and state that the baseline was used. For Figma Variables work the skill SHALL hand the Material Design 3 token plan to `figma-m3-variables` when that skill is available; because `figma-m3-variables` is not maintained in this repository, it SHALL NOT be listed in `scripts/skill-dependencies.json`. The skill SHALL NOT contain a hardcoded token or component list for any specific product.

#### Scenario: Companion skill absent

- **WHEN** `review` runs where `anti-ai-style` is not installed
- **THEN** the report applies the skill's baseline visual rules and states that the `anti-ai-style` catalog was not used

#### Scenario: Dependency registry resolves

- **WHEN** `node --test scripts/test_install_agent_skills.mjs` runs after the registry update
- **THEN** all tests pass


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Material Design 3 token method

The skill SHALL record token decisions in `DESIGN_DIRECTION.md` with Material Design 3's three tiers: reference tokens hold raw values, system tokens hold shared roles that alias reference tokens, and component tokens hold component slots that alias system tokens. Code names SHALL follow `--md-ref-*`, `--md-sys-*`, and `--md-comp-*`, matching `design-system-extractor`; Figma names SHALL follow `ref/`, `sys/`, and `comp/`, matching `figma-m3-variables`. Color SHALL start from key colors chosen from product or brand evidence or a stated audience reason, expanded into tonal palettes and mapped to M3 system color roles; domain meanings that M3 roles do not cover (for example rise and fall colors in a stock market) SHALL use named extension roles instead of reusing `error`. Type SHALL use M3 typescale roles, corner radii the M3 shape scale, layering the surface-container roles and elevation levels, and interaction feedback the M3 state-layer opacities. Material Design 3 SHALL be applied as a method, not a look: the skill SHALL NOT keep the M3 baseline primary color `#6750A4` or the Roboto typeface unless evidence or the product manager's explicit choice supports it, and the source SHALL be recorded. UI produced in `build` and `fix` SHALL consume system- or component-tier tokens only, never reference-tier tokens or literal values. When the target already has a token system that does not follow M3, the skill SHALL map M3 roles onto the existing tokens in `DESIGN_DIRECTION.md` and SHALL NOT create a parallel token system. When the target has no token system, the skill SHALL propose a minimal M3 starter token set through the `ds-governance` Token Gate and SHALL create no token file before approval.

#### Scenario: Direction records M3 roles with sources

- **WHEN** the product manager confirms a direction for a Taiwan stock-watchlist product whose brand guide supplies a navy key color
- **THEN** `DESIGN_DIRECTION.md` records the navy key color with its source, the tonal palette source, the system color role mapping including extension roles for price rise and fall, the typescale roles in use, the shape scale steps in use, and the density scale value

##### Example: role mapping excerpt

| Tier | Token | Value or alias | Source |
| --- | --- | --- | --- |
| ref | `--md-ref-palette-primary-30` | tonal palette tone 30 of the navy key color | brand guide |
| sys | `--md-sys-color-primary` | `var(--md-ref-palette-primary-30)` | brand guide |
| sys | `--md-sys-color-price-rise` | tone from a dedicated red palette, separate from `error` | Taiwan market convention: red means rise |
| sys | `--md-sys-color-price-fall` | tone from a dedicated green palette | Taiwan market convention: green means fall |

#### Scenario: Baseline look is not kept by default

- **WHEN** a candidate direction has no brand color evidence and the product manager has not chosen a color
- **THEN** the candidate's key color comes from a stated audience or domain reason and is not `#6750A4`, and its typeface is not Roboto unless a recorded reason supports it

#### Scenario: Existing non-M3 tokens are mapped, not replaced

- **WHEN** the target project already defines `--brand-blue-500` and `--text-primary` and no `--md-sys-*` tokens
- **THEN** `DESIGN_DIRECTION.md` maps `primary` to `--brand-blue-500` and `on-surface` to `--text-primary`, and the skill creates no `--md-sys-*` token file

#### Scenario: Missing token system goes through the Token Gate

- **WHEN** `build` needs tokens in a target project with no token system
- **THEN** the skill lists the proposed M3 starter system tokens with values from `DESIGN_DIRECTION.md` and waits for approval before writing any token file

#### Scenario: Generated UI uses system or component tokens

- **WHEN** `build` adds a primary button to a project with M3 tokens
- **THEN** the button's colors and corner radius reference `--md-comp-*` or `--md-sys-*` custom properties and contain no hex values and no `--md-ref-*` references


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: PM reference materials

The skill SHALL ask for two kinds of reference separately. The product's own brand materials (brand colors, logo, brand guidelines, an existing product, Figma) SHALL be recorded as design evidence. Websites, apps, or screenshots the product manager likes SHALL be recorded as direction references, and for each one the skill SHALL ask what the product manager likes about it. Each direction reference SHALL be recorded in the PM References section of `PRODUCT_BRIEF.md` with its source (URL or file path), what the product manager likes, what to avoid, the design decisions it informs, and its Confirmation, and SHALL be translated into what to borrow and what not to borrow. The skill SHALL NOT copy another brand's logo, signature colors, or other identity elements from a direction reference. The skill SHALL ask in the `discover` interview, again when presenting the direction comparison page, and SHALL treat any reference the product manager supplies at any time, in any mode, as a direction reference; when a reference would change a confirmed entry, the skill SHALL ask before changing it and record the answer in `DECISION_LOG.md`. Screenshots the product manager supplies SHALL be saved under `product-design/references/`, and the comparison page SHALL be allowed to show them. When the product manager has no references, the skill SHALL continue with the references found in research without blocking.

#### Scenario: Liked reference gets a follow-up question

- **WHEN** the product manager says they like a banking app's home screen
- **THEN** the skill asks what they like about it before using it, and records the answer as borrow and not-borrow entries tied to specific design decisions

##### Example: a liked reference translated into decisions

| Source | What the PM likes | Borrow | Not borrow | Decisions informed |
| --- | --- | --- | --- | --- |
| A banking app home screen (screenshot `product-design/references/bank-home.png`) | Large balance number, few items on the first screen | One large lead number; at most four items in the first viewport | Its brand red and logo | Hierarchy, Density |

#### Scenario: Supplied screenshot is kept

- **WHEN** the product manager pastes a screenshot during the `discover` interview
- **THEN** the screenshot is saved under `product-design/references/` and a PM References row points to it

#### Scenario: Brand evidence and liked references play different roles

- **WHEN** the product manager supplies both a brand guide with a navy brand color and a liked app whose signature color is orange
- **THEN** the key color comes from the brand guide, and the liked app informs only the decisions the product manager said they like, with its orange recorded under not borrow

#### Scenario: A mid-build reference conflicts with the confirmed direction

- **WHEN** during `build` the product manager supplies a screenshot whose density is far more compact than the confirmed direction
- **THEN** the skill asks whether to update the direction before changing any density value, and records the answer in `DECISION_LOG.md`

#### Scenario: No references does not block

- **WHEN** the product manager answers that they have no brand materials and no liked references
- **THEN** `discover` continues, the entries are recorded as none, and the candidate directions cite references found in research


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Designer on record

`DECISION_LOG.md` SHALL carry a `Designer:` line after the `Document Language:` line, holding the name or role of the team's designer, or `none`. When the line is missing, the skill SHALL ask once whether the team has a designer who will confirm or take over the design, at the first of these moments: after the direction is chosen in `discover`, at the `review` hand-back, or at the start of `designer-check`. When the request itself shows that the team has a designer, the skill SHALL ask only for the designer's name or role. It SHALL record the answer and SHALL NOT ask again while a value exists. The question at the `review` hand-back SHALL NOT count toward the three confirmation questions. With `Designer: none` the skill SHALL treat the product manager's confirmations as final and SHALL NOT suggest a designer check. With a designer on record, the Direction Summary of `DESIGN_DIRECTION.md` SHALL show a `Designer check` value of `waiting` before any check, `partly` with the date of the last check while questions from it are open, or the date and name of the completed check. The skill SHALL add the row when an existing document lacks it. A check that is not complete SHALL be listed as an open question owned by the designer and SHALL NOT block any mode.

#### Scenario: Designer is asked about once

- **WHEN** the product manager chooses a direction in `discover` in a project whose `DECISION_LOG.md` has no `Designer:` line
- **THEN** the skill asks once whether the team has a designer, records `Designer: <name or role>` or `Designer: none`, and later sessions do not ask again

#### Scenario: A team without a designer is not reminded

- **WHEN** `DECISION_LOG.md` contains `Designer: none` and `build` adds a fourth screen
- **THEN** the skill gives no designer check advice and treats the product manager's confirmed direction as final


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Designer check mode

In `designer-check` mode the skill SHALL NOT modify UI source. Before writing the page it SHALL ask at most one question, the designer on record when that is missing; anything else it does not know SHALL be written on the page as an assumption and raised when the page is handed back. It SHALL read the product's screens as well as the documents. Where the documents do not record who decided an entry or when, the page SHALL say that it is not recorded, and a material the documents refer to that the project lacks SHALL be listed as missing. To prepare a check it SHALL write `product-design/designer-checks/<YYYY-MM-DD>-designer-check.md` from the skill's `assets/DESIGNER_CHECK.template.md` in the document language, containing: the product in three lines (who it is for, why, and the core tasks), the current direction with who decided each part, the materials to open, at most seven questions for the designer ordered by how much of the product each one affects, and what changed since the last check. Each question SHALL be a choice among stated options, SHALL carry the skill's suggestion with its audience or task reason, and SHALL name where to look. A finding that has a single rule-based fix SHALL NOT be put to the designer. Questions beyond seven SHALL be listed separately as later questions. The skill SHALL state where the page is and, when the designer does not work in the same repository, which files must be sent or synced. To record a check it SHALL write each answer into the entry of the document that owns it with `Confirmation: confirmed (designer)`, append a `DECISION_LOG.md` entry per answer that names the designer and, for a relayed answer, who relayed it, resolve the open questions the answers came from, and list decisions that need UI changes as follow-up for `fix`, `build`, or `feature-change`. It SHALL mark only the entries the designer's words cover. A question without an answer, and an answer the designer has put off, SHALL stay open on the page; while any stays open the `Designer check` value SHALL be `partly` with the date, and once every question on the page is answered it SHALL be the date and the designer's name. It SHALL NOT record a designer confirmation that neither the designer nor the person relaying stated. A designer's answer that would change the audience, the product purpose, or the feature set SHALL be recorded as a suggestion for the product manager and not applied.

#### Scenario: Preparing a check writes a page and changes no UI

- **WHEN** a product manager asks to prepare a 30-minute check with the designer for a product that has a chosen direction and four screens
- **THEN** the skill writes a dated page under `product-design/designer-checks/` with at most seven questions, each with options, a suggestion, and where to look, and changes no UI source files

#### Scenario: Relayed answers are recorded as the designer's

- **WHEN** the product manager reports that the designer chose to keep the compact density and to unify two card styles into one
- **THEN** the density entry and the card decision are marked `confirmed (designer)`, `DECISION_LOG.md` records both with the designer's name and that the product manager relayed them, and the card change is listed as follow-up for `fix`

#### Scenario: An unanswered question stays open

- **WHEN** the designer answers five of seven questions
- **THEN** the two unanswered questions keep an empty answer on the page, the page's status is partly answered, `Designer check` reads `partly` with the date, the open question for the check stays, and no entry for the two is marked `confirmed (designer)`

#### Scenario: A put-off answer stays open

- **WHEN** the product manager relays that the designer will decide the key color next week
- **THEN** the page records the answer as pending with the designer's words, and the key color entry is not marked `confirmed (designer)`

#### Scenario: One question before the page

- **WHEN** a product manager asks to prepare a designer check in a project with no designer on record and no review report
- **THEN** the skill asks only for the designer, writes the page, and says in the hand-back that no review has been run and that the page assumes the designer works in the same repository


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Designer-confirmed entries

In every mode, when a request would change an entry marked `confirmed (designer)`, the skill SHALL name every entry the change touches, including the entries that depend on it, say which of them the designer confirmed, and ask whether to change it. When the product manager answers yes, the skill SHALL change the documents, record the reason in `DECISION_LOG.md`, and add an open question owned by the designer that describes the change; the next designer check SHALL list it under what changed since the last check, and a check page that is still open SHALL list it as well without altering the designer's recorded answer. When the screens are not changed in the same request, the skill SHALL add an open question owned by the product manager naming the screens that still follow the old value. When the person in the conversation states that they are the designer, their decisions SHALL be recorded as the designer's.

#### Scenario: A designer-confirmed entry is changed with a recorded reason

- **WHEN** during `build` the product manager asks for a compact table on a product whose density entry is `confirmed (designer)` as spacious
- **THEN** the skill names the density entry as confirmed by the designer and asks whether to change it, and after a yes it makes the change, logs the reason, and adds an open question owned by the designer


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Document freshness check

Before relying on the `product-design/` documents in any mode, when the target is a git repository the skill SHALL find the last commit that changed `product-design/` and count the later non-merge commits that changed files outside it. When the count is ten or more, the skill SHALL say so in one sentence that gives the count and the date of that commit, SHALL verify against the code any `EXPERIENCE_MAP.md` entry it relies on, and SHALL offer `review` to bring the documents up to date; it SHALL NOT block the request. When git is unavailable it SHALL say that the check was skipped. It SHALL NOT describe the documents as current without the check.

#### Scenario: Documents that fell behind are called out

- **WHEN** `feature-change` runs in a repository where 40 non-merge commits changed files outside `product-design/` after the last commit that changed it
- **THEN** the first reply states the count and the date of that last commit, offers `review`, and continues with the requested change after checking the affected `EXPERIENCE_MAP.md` rows against the code


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Existing specifications are linked, not copied

When the target project already keeps specifications or requirements elsewhere, such as an `openspec/` or `docs/` folder or a PRD, the skill SHALL record their locations and what each one holds in the Related Documents section of `PRODUCT_BRIEF.md`, and SHALL NOT copy feature behaviour from them into `product-design/`.

#### Scenario: A project with an existing spec folder

- **WHEN** `review` first creates `product-design/` in a project that has an `openspec/` folder
- **THEN** `PRODUCT_BRIEF.md` lists `openspec/` under Related Documents with what it holds, and the `product-design/` documents hold only the audience, direction, navigation, and design decisions


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Persona walkthrough

At the start of `review` the skill SHALL ask once whether to have the AI play personas and use the product, unless the request already says yes or no; this question SHALL NOT count toward the three confirmation questions. A persona walkthrough SHALL run only when the product can be run and the host exposes a tool that can operate it; otherwise the skill SHALL say why and continue with the standard review, and SHALL NOT present journeys derived from source as experienced. When `product-design/PERSONAS.md` is absent, the skill SHALL draft one to three personas from the primary and secondary users in `PRODUCT_BRIEF.md`, each naming the target user it represents, its goal, context of use, familiarity, constraints that affect use, and the tasks it will attempt, without demographic traits that do not affect use; it SHALL show them to the product manager for confirmation in one message, write the confirmed set to `PERSONAS.md`, and append a `DECISION_LOG.md` entry. Later reviews and re-walks SHALL reuse `PERSONAS.md` without drafting new personas. By default the primary persona SHALL attempt every core task and each secondary persona its own main task, with at most three personas and three tasks each. While playing a persona the skill SHALL start from the entry screen, find its way only from what the screen shows, apply the persona's constraints, record each step (the screen, what the persona looks for, what it does, its simulated thought, the outcome, and a screenshot), record any help it needed such as test credentials, count a task as given up when no next step is found after examining the visible screen and trying the two most likely controls, use sample or test data and accounts, and stop before any irreversible action such as a real order, a payment, a message to a real person, or a deletion. The journeys SHALL be added to the review report and its HTML page, labeled as an AI simulation that is not testing with real users; each place a persona got stuck SHALL become a finding whose basis names the persona, the task, and the step, with a core task given up ranked P0. After `fix` applies a finding that came from a persona walkthrough, the skill SHALL have the same persona repeat that task and record the new journey with its date, and the HTML page SHALL show the results before and after.

#### Scenario: The choice is offered once at the start

- **WHEN** a product manager asks for a UX review of a product that runs locally without mentioning personas
- **THEN** the first question asks whether to run a persona walkthrough, and the review still asks at most three confirmation questions

#### Scenario: A product that cannot run gets no walkthrough

- **WHEN** the product manager chooses the persona walkthrough but the product cannot be run
- **THEN** the skill says the walkthrough cannot be done and why, runs the standard review, and the report contains no persona journeys

#### Scenario: Personas are drafted, saved, and reused

- **WHEN** the brief lists a primary and a secondary user, `PERSONAS.md` does not exist, and the product manager chooses the walkthrough
- **THEN** the skill shows two personas traced to those users for confirmation, writes them to `PERSONAS.md` after the product manager agrees, and a later review uses the same personas without drafting new ones

#### Scenario: A persona gives up on a core task

- **WHEN** the primary persona cannot find how to add a stock after examining the watchlist screen and trying the two most likely controls
- **THEN** the report's persona section shows that journey step by step with screenshots and simulated thoughts, marks it given up at that step, labels the section as an AI simulation, and lists a P0 finding whose basis names the persona, the task, and the step

#### Scenario: A fixed finding is walked again

- **WHEN** `fix` applies a finding that came from the primary persona's walkthrough
- **THEN** the same persona repeats that task, the new journey is recorded with its date, and the HTML page shows the result before and after

#### Scenario: The walk stops before an irreversible action

- **WHEN** a persona's task ends in submitting a real order
- **THEN** the persona stops before submitting, and the journey records that it stopped there


<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->

---
### Requirement: Color system

The skill SHALL choose and check product colors by `references/color-system.md`. Key colors SHALL come from design evidence or, without evidence, from a stated audience or domain reason offered as a candidate. Every contrast ratio, tonal palette, and color-vision result written into a document, the comparison page, or the color system page SHALL come from the output of `scripts/color-check.mjs` or another recorded palette tool, never estimated by eye; when the script cannot run, the skill SHALL say so and mark the numbers unverified. Contrast SHALL meet WCAG 2.x AA: 4.5:1 for body text, 3:1 for large text, and 3:1 for non-text UI components and focus indicators. Each pair of colors that carries a distinct meaning, such as price rise and fall, success and error, or chart categories, SHALL be checked under simulated protanopia, deuteranopia, and tritanopia; a pair that is not distinguishable SHALL also differ by a non-color cue. When the product needs a dark theme, its roles SHALL come from the palette's dark mapping rather than inverted colors, and both themes SHALL meet the contrast minimums. When a brand color cannot reach the contrast minimum as an action color, the skill SHALL keep it for brand moments, use a darker tone of the same hue for actions, and record the reason. After `discover` confirms a direction, and whenever the colors change, the skill SHALL write `product-design/color-system.html` from the color system template, generated from `DESIGN_DIRECTION.md` and the script output: key colors with sources, tonal palettes, light and dark role mappings, the contrast of every `on-*` and text pair with its result, semantic and extension colors, color-vision simulations, and a light and dark preview built from the roles. In `review`, the skill SHALL run the color checks in `references/color-system.md`, measure existing color tokens with the script when the product defines them, and report failures as findings with the measured values as their basis.

#### Scenario: Contrast values come from the script

- **WHEN** the skill drafts a direction candidate with a primary color and its `on-primary` color
- **THEN** the contrast ratio recorded for the pair equals the script's output, and a pair below 4.5:1 is not proposed for text

#### Scenario: Price colors that color-blind users cannot tell apart

- **WHEN** a Taiwan stock product's `price-rise` red and `price-fall` green are reported by the script as not distinguishable under deuteranopia
- **THEN** the direction requires ▲ and ▼ or signs beside the prices, and the color system page shows the simulation with the result

#### Scenario: A color system page after the direction is confirmed

- **WHEN** the product manager confirms a direction in `discover`
- **THEN** the skill writes `product-design/color-system.html` with the palettes, the light and dark role mappings, the contrast table, the color-vision simulations, and a light and dark preview, and rewrites it after a later color change

#### Scenario: A brand color too light for actions

- **WHEN** the brand color is a light yellow below 3:1 against the surface
- **THEN** the brand color is kept for brand moments, the primary action color is a darker tone of the same hue that meets the minimum, and the reason is recorded in `DECISION_LOG.md`

#### Scenario: Review measures existing color tokens

- **WHEN** a review finds a CSS file that defines `--md-sys-color-*` tokens
- **THEN** the skill runs the script's check on it and reports each `on-*` pair below the minimum as a finding whose basis gives the measured ratio and the threshold

#### Scenario: Dark theme from the palette, not inversion

- **WHEN** the product needs a dark theme
- **THEN** the dark roles map to dark-theme tones of the same palettes, such as surfaces near tone 6 and primary near tone 80, and every `on-*` pair meets the contrast minimum in both themes

<!-- @trace
source: add-uiux-director-skill
updated: 2026-12-02
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/SKILL.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/review-report.template.html
  - uiux-director/references/review-report-template.md
  - uiux-director/references/persona-walkthrough.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/color-system.md
  - uiux-director/scripts/color-check.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/README.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
-->