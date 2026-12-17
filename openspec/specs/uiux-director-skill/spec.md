# uiux-director-skill Specification

## Purpose

Define a portable skill for Claude Code, Codex, and Cursor that acts as a UI/UX design director for product managers. It clarifies the target audience and product purpose, records a design direction, a Material Design 3 token plan, and an experience map as durable project documents that later AI sessions follow, and reviews or repairs vibe-coded products so users do not get lost and core features are not buried.

## Requirements

### Requirement: Installable skill identity

The skill SHALL live in the `uiux-director/` folder with SKILL.md frontmatter `name: uiux-director`, matching the folder name. Its description SHALL be written in English, SHALL present the skill as the design director for a product team of product managers, designers, and engineers, SHALL state that the skill applies without being named whenever a request makes or changes product UI, SHALL include Traditional Chinese trigger phrases that the team uses, including 設計方向, UX 健檢, TA, 使用者會迷路, 功能藏太深, 做畫面, 加頁面, 改 UI, and 交接, and SHALL NOT exceed 1024 characters. The repository installer SHALL enumerate the skill without error.

#### Scenario: Installer enumerates the skill

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `uiux-director` and does not report a name or description mismatch

#### Scenario: Unrelated installs are no longer blocked

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill anti-ai-style --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `anti-ai-style` instead of failing on the `uiux-director` folder

#### Scenario: Description covers everyday UI requests within the length limit

- **WHEN** the `description` value in the frontmatter of `uiux-director/SKILL.md` is read
- **THEN** it contains 做畫面, 加頁面, 改 UI, and 交接, it names product managers, designers, and engineers, it says the skill is used without being named for requests that make or change product UI, and its length is at most 1024 characters


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Mode resolution

The skill SHALL operate in exactly one of eight modes per request: `discover`, `build`, `review`, `fix`, `feature-change`, `designer-check`, `handoff`, and `story`. An explicit mode named by the user SHALL take precedence. When no mode is named, the skill SHALL resolve the mode from the request and the target project state as shown in the example table, and SHALL state the resolved mode in its first reply. A request that only enables the skill for a project SHALL be handled as a setup action that resolves no mode, and a design question that asks for no change SHALL be answered without resolving a mode. When the skill was not named, the target has no `product-design/PRODUCT_BRIEF.md`, and the request makes or changes a screen or adds, removes, or moves a feature, the first-touch offer SHALL come before mode resolution; after a recorded first-touch answer of `deferred`, or of `started` in a later session, such a request SHALL be done under the `build` or `feature-change` rules that need no recorded direction, and SHALL NOT start `discover`.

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
| Brief or hand the product over to a new product manager, engineer, or other team member | present | absent or present | `handoff` |
| Present, show, or film how a screen or a feature came to look the way it does | absent or present | present | `story` |
| Ask why or how something is designed, with no change requested | absent or present | absent or present | none: answered directly |
| State a fact or a constraint, with no change requested | absent or present | absent or present | none: recorded directly |

#### Scenario: Enabling the skill resolves no mode

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project without `product-design/`
- **THEN** the skill writes the setup block, names no mode, and asks no interview question

#### Scenario: Deferred project builds without discover

- **WHEN** a product manager asks for a settings page without naming the skill in a project that has no brief and whose managed block reads `Status: deferred 2026-12-03`
- **THEN** the page is made following the target's existing tokens and components and the baseline rules, no `product-design/` document is written, and `discover` does not start

#### Scenario: A handoff without documents

- **WHEN** a person asks to hand the product over to a new engineer in a project that has no `product-design/PRODUCT_BRIEF.md`
- **THEN** the skill says there are no design documents to hand over yet and offers `review` when the project has UI, or `discover` when it has none

#### Scenario: A request to present how a feature evolved

- **WHEN** a person asks to turn how the price alert feature changed into something they can present to the team
- **THEN** the skill resolves `story`, names it in the first sentence of the reply, and changes no UI source file


<!-- @trace
source: add-uiux-director-iteration-story
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
-->

---
### Requirement: Durable product-design documents

The skill SHALL record its decisions in the target project's `product-design/` folder as five documents created from the skill's templates: `PRODUCT_BRIEF.md` (target audience, context of use, device, expertise, product purpose, success measures, non-goals, research summary with sources), `DESIGN_DIRECTION.md` (the eight design decisions, the density profile, the Material Design 3 token plan, and the not-doing list), `DESIGN_CONVENTIONS.md` (the product's own rules for repeated choices of layout, wording, color use, type use, components, and states), `EXPERIENCE_MAP.md` (core tasks, feature registry, navigation model, depth thresholds), and `DECISION_LOG.md` (the document language, the team's designer, and dated entries recording what changed, why, and who confirmed it, with older entries kept unchanged in `product-design/log/`). Before UI work in any mode, the skill SHALL read these five documents and treat confirmed entries as the authority for the product. The skill SHALL NOT keep decisions only in conversation memory.

#### Scenario: Later session continues from the documents

- **WHEN** a new AI session runs `build` in a project whose `product-design/` folder holds a confirmed brief, direction, conventions, and experience map
- **THEN** the session reads the five documents before generating UI and does not re-ask questions those documents already answer

#### Scenario: Unconfirmed content is labeled

- **WHEN** the skill writes an inferred or assumed answer the product manager has not confirmed
- **THEN** the entry is marked as unconfirmed in the document and is listed as an open question in `DECISION_LOG.md`, except an `unconfirmed` convention, whose Confirmation cell is its record


<!-- @trace
source: add-uiux-director-project-memory
updated: 2026-12-08
code:
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/companion-skills.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/bun.lock
  - uiux-director/references/build-rules.md
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/assets/EXPERIENCE_MAP.template.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Agent instruction pointer

After it first creates `product-design/`, or when the documents exist and an instruction file at the target project root has no block, the skill SHALL add a managed block delimited by `<!-- uiux-director:START -->` and `<!-- uiux-director:END -->` to `AGENTS.md` and `CLAUDE.md` at the target project root, creating a missing file as the Instruction files written without asking requirement describes, instructing agents to read the `product-design/` documents before UI work. The block SHALL also instruct agents, including when the skill is not invoked, to update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry in the same change whenever they add, remove, or move a feature or change what a confirmed entry describes, and to ask and record a reason before changing an entry marked `confirmed (designer)`. The block SHALL instruct agents to use the skill in the matching mode, without being asked, for any request that makes or changes something users see (`build` for a screen, `feature-change` for adding, removing, or moving a feature), to leave requests with nothing users see unaffected, to state a feature's tier, entry location, and steps before adding it, to look at a rendered screen after making or changing it, and, when the skill is not installed, to follow the block's own rules and say that the skill's checks were not run. The block SHALL list `DESIGN_CONVENTIONS.md`, SHALL instruct agents to follow its conventions, and SHALL instruct them to add a row when the user states a rule or corrects something that will come up again.

The block SHALL carry a version line after its opening marker. Re-running SHALL replace the managed block rather than duplicate it, SHALL replace a setup block written earlier by project activation, and SHALL NOT modify content outside the markers. Once per session, the first time a mode runs, the skill SHALL replace a full block whose version is lower than its own or absent and SHALL say so in one sentence; it SHALL leave a block whose version is higher and SHALL say that the installed skill is older than the project's block. When a file is missing, the skill SHALL create it without asking and SHALL NOT ask the user which file to create.

#### Scenario: Pointer added idempotently

- **WHEN** the skill runs twice in a project whose `AGENTS.md` already contains unrelated instructions
- **THEN** `AGENTS.md` contains exactly one uiux-director managed block and the unrelated instructions are unchanged

#### Scenario: No instruction file exists

- **WHEN** the skill creates `product-design/` for the first time in a project whose root has neither `AGENTS.md` nor `CLAUDE.md`
- **THEN** `AGENTS.md` is created holding the managed block, `CLAUDE.md` is created holding the single line `@AGENTS.md`, and no question about instruction files is asked

#### Scenario: Block directs agents to act without being asked

- **WHEN** the managed block is written to `CLAUDE.md` in a project that has `product-design/` documents
- **THEN** the block states that a request adding or changing a screen uses `build` and a request adding, removing, or moving a feature uses `feature-change` without the user asking, and that requests with nothing users see are not affected

#### Scenario: Setup block is replaced once documents exist

- **WHEN** `discover` creates `product-design/` in a project whose `CLAUDE.md` holds a setup block with `Status: not started`
- **THEN** `CLAUDE.md` contains exactly one uiux-director block, it is the block that points to the `product-design/` documents, and it has no `Status:` line

#### Scenario: A block written by an earlier version is brought up to date

- **WHEN** a mode first runs in a session, in a project whose `CLAUDE.md` holds a full block without a version line
- **THEN** the block between the markers is replaced with the current one, the rest of `CLAUDE.md` is unchanged, and the reply says in one sentence that the block was updated

#### Scenario: A block written by a later version is kept

- **WHEN** a mode first runs in a session, in a project whose block carries a version line one number higher than the installed skill's block
- **THEN** the block is unchanged and the reply says that the installed skill is older than the project's block


<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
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

Before a design direction is confirmed, the skill SHALL present two or three candidate directions in a self-contained HTML comparison page written to `product-design/direction-comparison.html`, built from the skill's `assets/direction-comparison.template.html`. Each candidate SHALL show: a name, a one-sentence design concept tied to the target audience and the core task, one or two signature elements, a label saying whether it is the steadier or the bolder option, its density profile values, its key colors and main Material Design 3 system choices (color roles, typescale roles, shape scale, density scale), at least two real reference products each with a source URL, what to borrow and what not to borrow from each reference, and a demo of the same product screen in that direction. Every demo SHALL show the same content and the same primary action, using the product manager's own screen when one exists and otherwise a core-task screen drafted from the brief with realistic domain content. A candidate's demo SHALL be allowed its own composition: which element leads, how the content is grouped, and how the key number or object is shown. At least one candidate SHALL differ from the others in composition, candidates SHALL NOT differ in hue alone, and the candidates SHALL remain distinguishable when the page is viewed without color. At least one candidate SHALL be labeled as the bolder option and at least one as the steadier option. Reference cards SHALL link to sources and SHALL NOT embed copied third-party images unless the product manager supplied them. Each candidate's demo SHALL be styled only through that candidate's `--md-sys-*` values and the `--md-comp-*` slots that alias them, with no hex values and no `--md-ref-*` references in the demo markup or its styles. The page SHALL render without network access, SHALL lay the candidates side by side on wide screens and stacked on narrow screens, and SHALL itself avoid the generic AI-style patterns the skill forbids. For a product whose primary device is a desktop browser, the candidates MAY be stacked at full demo width when the page opens with all demos side by side at reduced scale. The product manager's choice, including any mix of candidates, SHALL be recorded in `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

#### Scenario: Product manager compares directions visually

- **WHEN** `discover` reaches the design direction step for a stock-watchlist product with an existing watchlist screen
- **THEN** `product-design/direction-comparison.html` shows two or three candidates, each showing the same watchlist content and the same primary action, each with a design concept, its signature elements, a steadier or bolder label, and at least two reference products with source links

#### Scenario: Candidates differ in more than color

- **WHEN** three drafted candidates share one composition and differ only in key color
- **THEN** the skill redrafts before showing the page so that at least one candidate has a different composition and the candidates can be told apart without color

##### Example: three candidates for a holdings overview

| Candidate | Label | Composition of the same content | Told apart without color by |
| --- | --- | --- | --- |
| A | steadier | Total value on top, then a list of holdings, one row each | Dense single-line rows |
| B | steadier | Total value on top, then holdings grouped by account with a subtotal per group | Group headings and subtotals |
| C | bolder | One large figure for this month's dividend leads; holdings follow as three large rows with the remainder behind "all holdings" | One dominant figure and three large rows |

#### Scenario: Mixed choice is recorded

- **WHEN** the product manager picks the density of candidate A with the color roles of candidate B
- **THEN** `DESIGN_DIRECTION.md` records the combined direction and `DECISION_LOG.md` records the choice with the date and the confirmer


<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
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

The skill SHALL delegate generic AI-style judgment to `anti-ai-style`, token and shared-component decisions to `ds-governance`, and Storybook prototype and handoff documents to `storybook-product-prototype`, passing the `product-design/` documents as input. `scripts/skill-dependencies.json` SHALL list `anti-ai-style` and `ds-governance` as `support` dependencies of `uiux-director` and `storybook-product-prototype` as its `companion`, so that installing `uiux-director` installs all three. When a companion skill is unavailable, the skill SHALL use its own compact baseline rules and state that the baseline was used. For Figma Variables work the skill SHALL hand the Material Design 3 token plan to `figma-m3-variables` when that skill is available; because `figma-m3-variables` is not maintained in this repository, it SHALL NOT be listed in `scripts/skill-dependencies.json` and SHALL NOT be installed by the skill, and when it is absent the skill SHALL say in one sentence that it is installed separately and give the designer the token plan. The skill SHALL NOT contain a hardcoded token or component list for any specific product.

#### Scenario: Companion skill absent

- **WHEN** `review` runs where `anti-ai-style` is not installed
- **THEN** the report applies the skill's baseline visual rules and states that the `anti-ai-style` catalog was not used

#### Scenario: Dependency registry resolves

- **WHEN** `node --test scripts/test_install_agent_skills.mjs` runs after the registry update
- **THEN** all tests pass

#### Scenario: Installing the skill brings its companions

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director` runs where none of the four skills is installed
- **THEN** `uiux-director`, `anti-ai-style`, `ds-governance`, and `storybook-product-prototype` are installed in the same skills folder

#### Scenario: Figma skill absent

- **WHEN** Figma Variables work is requested where `figma-m3-variables` is not installed
- **THEN** the skill says in one sentence that `figma-m3-variables` is installed separately, gives the designer the token plan, and runs no installer for it


<!-- @trace
source: install-skill-dependencies-by-default
updated: 2026-12-03
code:
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - docs/skills-usage.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/theme.ts
  - scripts/install_agent_skills.mjs
  - uiux-director/references/product-research.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/visual-craft.md
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/SKILL.md
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - README.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - uiux-director/README.md
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/README.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
tests:
  - scripts/test_install_agent_skills.mjs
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

The `Designer:` line SHALL stay the record of whether the team has a designer. When a person whose role is designer is added to the Team section, the skill SHALL write their name on the line; when a person answers the role question as the designer, the skill SHALL NOT ask the designer question again.

#### Scenario: Designer is asked about once

- **WHEN** the product manager chooses a direction in `discover` in a project whose `DECISION_LOG.md` has no `Designer:` line
- **THEN** the skill asks once whether the team has a designer, records `Designer: <name or role>` or `Designer: none`, and later sessions do not ask again

#### Scenario: A team without a designer is not reminded

- **WHEN** `DECISION_LOG.md` contains `Designer: none` and `build` adds a fourth screen
- **THEN** the skill gives no designer check advice and treats the product manager's confirmed direction as final

#### Scenario: A designer who introduces themselves fills the line

- **WHEN** a person answers the role question with 「設計」 in a project whose `DECISION_LOG.md` has no `Designer:` line, and the git user name is `Amy`
- **THEN** the Team section gains a row for `Amy` with Decides `design`, the line reads `Designer: Amy`, and the designer question is not asked


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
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

---
### Requirement: Design concept and signature

For every candidate direction and for the chosen direction, the skill SHALL state a design concept: one sentence that says what the product's look expresses and why that fits the target audience and the core task. It SHALL name one or two signature elements: recurring, recognizable treatments of the product's own content, such as how the key number is shown, how the main list reads, or the typographic voice, that appear on the core-task screen. A signature element SHALL come from the product's content, the brand evidence, or an audience reason, and SHALL NOT be decoration. The skill SHALL check each signature element with a removal test (removing it loses information or function, not only ornament) and each candidate with a swap test (with the product name and logo replaced by a competitor's, the screen is still recognizable as this direction). The chosen concept and signature elements SHALL be recorded in `DESIGN_DIRECTION.md` under `Concept And Signature`, each signature element with where it appears, where it never appears, its source or audience reason, and a Confirmation value, so that later sessions and `anti-ai-style` treat them as the recorded direction. In `build`, a core-task screen SHALL carry the recorded signature elements, or the skill SHALL say why one does not apply to that screen.

#### Scenario: Chosen direction records its concept and signature

- **WHEN** the product manager chooses a candidate on the comparison page
- **THEN** `DESIGN_DIRECTION.md` holds the concept sentence and one or two signature elements, each with where it appears, where it never appears, a source or audience reason, and a Confirmation value

##### Example: a holdings app for retired investors

| Field | Recorded value |
| --- | --- |
| Design concept | A monthly statement you can read without glasses: one figure answers "how much did I receive this month", everything else waits below |
| Signature element 1 | The month's dividend as the single largest figure on the overview, set in tabular numerals with the unit in small text |
| Appears | Holdings overview and each holding's detail screen |
| Never appears | Settings, forms, and lists of more than one figure per row |
| Reason | Core task 1 is checking received dividends; the audience reads slowly and misreads small figures |

#### Scenario: Decoration is not a signature

- **WHEN** a drafted signature element is a background shape, a tilted label, or another ornament that carries no product content
- **THEN** the skill replaces it with a treatment of the product's content or drops it, and does not record it as a signature element

#### Scenario: Build carries the signature

- **WHEN** `build` makes a new core-task screen for a product whose `DESIGN_DIRECTION.md` records a signature element
- **THEN** the screen uses that signature element, or the reply says in one sentence why it does not apply to this screen


<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Feeling words translated into design moves

When the product manager describes the desired look with a feeling word (for example calm, professional, warm, premium, or lively), the skill SHALL NOT reject the word and SHALL NOT accept it as a reason by itself. It SHALL ask at most one follow-up question about what the word has to make the user feel or do, or which reference shows it, then translate the word into concrete design moves across type, color, spacing, shape, and motion using `references/visual-craft.md`, and record the word, what it means for this audience, and the moves in `DESIGN_DIRECTION.md` under `Concept And Signature`. Each recorded move SHALL carry an audience, task, or evidence reason.

#### Scenario: A feeling word becomes recorded moves

- **WHEN** the product manager says the product for retired investors has to feel calm and reliable
- **THEN** the skill asks one follow-up question, and records the word with its meaning for this audience and at least three concrete moves, each with a reason

##### Example: calm and reliable for retired investors

- **GIVEN** the brief's primary users are retired investors who check holdings weekly
- **WHEN** the product manager says 「想要沉穩、可靠的感覺」 and answers the follow-up with 「看了不會緊張，數字不會看錯」
- **THEN** `DESIGN_DIRECTION.md` records the word 沉穩、可靠, the meaning 「看了不緊張、數字不會看錯」, and moves such as a low-chroma palette with one action color, body text at a larger size with generous line height, tabular numerals for every figure, and no motion on price changes, each with its audience reason

#### Scenario: The word alone does not justify a value

- **WHEN** a recorded value's only reason is a feeling word such as "feels premium"
- **THEN** the skill adds the audience, task, or evidence reason behind the move, or changes the value


<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Visual craft guidance and checklist

The skill SHALL provide `references/visual-craft.md` with positive guidance for composition and proportion, type contrast and Chinese typography, spacing rhythm, alignment, shape and surface character, icons and imagery, data display, the voice of empty, error, and success states, and motion character. The file SHALL hold a numbered checklist of visual craft checks, each with a stable ID and a pass condition that can be judged from a rendered screen. Type sizes and shape steps taken from the Material Design 3 baseline SHALL be treated as a starting ladder: the direction SHALL record its type character (the size relation between the leading text and body text on the core-task screen) and its shape character, each with a reason. The file SHALL also hold the baseline rules the skill applies when `anti-ai-style` is unavailable.

#### Scenario: Checklist results name a check and a verdict

- **WHEN** an agent runs the visual craft checklist on a rendered core-task screen
- **THEN** each check yields pass, fail, or not applicable with its ID, and each failure names the element that fails

#### Scenario: Type and shape character are decided

- **WHEN** a design direction is written to `DESIGN_DIRECTION.md`
- **THEN** it records the type character and the shape character with a reason for each, and does not leave the Material Design 3 baseline sizes or corner steps as unexplained defaults


<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Visual self-check after rendering

In `build` and `fix`, when the host can render the changed screen, the skill SHALL render it at the target viewport, look at the result, and run the visual craft checklist against the recorded direction, including whether the recorded signature elements appear on core-task screens. It SHALL correct failed checks that lie within the scope of the request in at most one refinement pass, SHALL NOT change what the product manager asked for, and SHALL report in one sentence what was checked and what was adjusted. A failed check whose fix lies outside the request SHALL be mentioned as advice and left unapplied. When the screen cannot be rendered, the skill SHALL say that the visual self-check was skipped and why. The self-check SHALL NOT block the requested change. Before showing the comparison page to the product manager, the skill SHALL look at the rendered page in the same way and confirm that the candidates can be told apart without color.

#### Scenario: Rendered screen is checked and refined once

- **WHEN** `build` produces a watchlist screen and the host can render it
- **THEN** the skill renders the screen, runs the checklist, corrects the failed checks within the request in one pass, and reports in one sentence what it checked and adjusted

#### Scenario: Screen cannot be rendered

- **WHEN** `build` produces a screen in a project the host cannot run
- **THEN** the reply says the visual self-check was skipped and gives the reason, and the requested change is still delivered

#### Scenario: Failed check outside the request

- **WHEN** a failed check comes from a shared component the request did not ask to change
- **THEN** the skill leaves the component unchanged and mentions the check in its advice


<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Visual craft checks in review

In `review` mode the skill SHALL run the visual craft checklist on the rendered core-task screens and report each failure as a finding whose basis names the check ID. A craft finding SHALL be ranked P1 when it hides the leading element or the core action of a core-task screen, and P2 otherwise. When the team has a designer and a craft finding has more than one defensible fix that shapes the product's look, it SHALL be marked as needing the designer's decision. When the screens cannot be rendered, the report SHALL say that the craft checks were not run and why.

#### Scenario: Flat hierarchy is reported with its check ID

- **WHEN** `review` renders a core-task screen on which every figure has the same size and weight
- **THEN** the report contains a finding whose basis names the hierarchy check's ID, ranked P1, with the screen's screenshot

#### Scenario: Craft checks without rendered screens

- **WHEN** `review` runs on a project whose screens cannot be rendered
- **THEN** the report's limits say the visual craft checks were not run and give the reason

<!-- @trace
source: add-uiux-director-visual-craft
updated: 2026-12-03
code:
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - anti-ai-style-explainer/src/Root.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/product-research.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/proactive-use.md
  - uiux-director/references/design-direction.md
  - uiux-director/references/visual-craft.md
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - docs/skills-usage.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/spec-changes.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/README.md
  - anti-ai-style-explainer/src/theme.ts
  - README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/package.json
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Proactive use on UI work

The skill SHALL apply, without being named, to any request that makes or changes something users see: a screen, page, dialog, flow, navigation, a feature's entry, a state screen, or on-screen copy and styling. It SHALL NOT act on a request with nothing users see, including backend, data model, API, script, test, build, and documentation work, and for a mixed request it SHALL act on the visible part only. For a small visible edit such as copy or spacing it SHALL apply the recorded direction, SHALL NOT make an offer other than the out-of-date notice of the document freshness check, SHALL NOT ask the first-touch question, and SHALL NOT route the edit to a change proposal.

#### Scenario: Everyday wording reaches the skill

- **WHEN** a product manager says 「幫我加一個設定頁」 without naming the skill in a project with a confirmed direction
- **THEN** the request is handled in `build` following the recorded direction

#### Scenario: Work with nothing users see is left alone

- **WHEN** a user asks to change the fields an API returns in a project whose instruction file holds the uiux-director block
- **THEN** the request is done and the reply carries no mode announcement, offer, or director advice from the skill

##### Example: which requests the skill acts on

| Request | Skill acts | Notes |
| --- | --- | --- |
| 幫我加一個設定頁 | yes | `build` |
| 把登入按鈕的文字改成「開始使用」 | yes | direction applied; no offer, no change proposal |
| 幫我改 API 的回傳欄位 | no | nothing users see |
| 新增匯出功能，後端也要加 endpoint | visible part only | `feature-change` for the entry and screen; the endpoint is not the skill's |


<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: First-touch offer

When the skill is reached without being named, the target has no `product-design/PRODUCT_BRIEF.md`, no first-touch answer is recorded, and the request makes or changes a screen or adds, removes, or moves a feature, the skill SHALL ask one question before changing any UI file, offering four answers: set the design direction first, review the existing screens first, do this request now, and do not use the skill in this project. The recommended answer SHALL be listed first: the direction when the target has no UI, the review when it has. The question SHALL be the only question in that reply. Choosing the direction SHALL start `discover` and choosing the review SHALL start `review`, and either SHALL be recorded at once as `started <YYYY-MM-DD>`; after a first-touch review is handed back, the skill SHALL make the screen that prompted the question without requiring a direction, unless the user asks to set the direction first; the other two answers SHALL be recorded as `deferred <YYYY-MM-DD>` or `off <YYYY-MM-DD>`; a reply that continues the request without choosing SHALL be treated as doing the request now. The record SHALL be the `Status:` line of the managed block. For `started` the skill SHALL write it to both `AGENTS.md` and `CLAUDE.md`, creating a missing file without asking as the Instruction files written without asking requirement describes. For `deferred` and `off` it SHALL write it to each of the two files that exists and SHALL create no file; when neither file exists it SHALL say in one sentence that the answer is not remembered. After `started`, for a request made in a later session while `product-design/` still does not exist, it SHALL NOT ask again, SHALL do the request without starting `discover`, and SHALL offer at most once per session to continue. After `deferred` it SHALL NOT ask again and SHALL add at most one closing sentence per session saying that no design direction is recorded. After `off` it SHALL NOT act or mention itself unless the user names it. When the user names the skill, or asks for a direction or a review, the offer SHALL NOT appear. When the host cannot ask a question, the skill SHALL do the request, say in one sentence that no design direction is recorded, and leave the status unchanged.

#### Scenario: A choice to set the direction survives an unfinished session

- **WHEN** the product manager chooses to set the direction, the session ends during the interview, and a later session receives a request for a new page
- **THEN** the block reads `Status: started` with the day of the choice, the question is not asked again, the page is made, and the reply offers once to continue the direction

#### Scenario: A reply that skips the choice counts as doing it now

- **WHEN** the product manager answers the question with details of the requested page and no choice
- **THEN** the request is carried out and the block reads `Status: deferred` with that day's date

#### Scenario: Offer comes once before any UI change

- **WHEN** a product manager says 「幫我加一個設定頁」 in a project with existing screens, no `product-design/`, and a managed block reading `Status: not started`
- **THEN** the first reply is one question with four answers, the review listed first, and no UI file has changed

#### Scenario: Deferred answer is recorded and not asked again

- **WHEN** the product manager answers that the request is to be done now, and later in another session asks for a second page
- **THEN** the block reads `Status: deferred` with that day's date, the second request is done without the question, and the reply ends with at most one sentence saying no design direction is recorded

#### Scenario: Off answer silences the skill

- **WHEN** the block reads `Status: off 2026-12-03` and the product manager asks for a new page without naming the skill
- **THEN** the page is made and the reply does not mention the skill

#### Scenario: Choosing the review creates the instruction files

- **WHEN** the target root has neither `AGENTS.md` nor `CLAUDE.md` and the product manager chooses to review the existing screens first
- **THEN** `AGENTS.md` is created holding a setup block that reads `Status: started` with that day's date, `CLAUDE.md` is created holding the single line `@AGENTS.md`, and the review starts without a question about instruction files

#### Scenario: No instruction file to record in

- **WHEN** the target root has neither `AGENTS.md` nor `CLAUDE.md` and the product manager answers that the skill is not used in this project
- **THEN** no instruction file is created and the reply says in one sentence that the answer is not remembered

##### Example: what each recorded status does on a UI request

| `Status:` | Question asked | Work done | Closing sentence |
| --- | --- | --- | --- |
| `not started` | yes, once | after the answer | none |
| `started 2026-12-03` | no | yes | at most one per session: offers to continue the review or the direction |
| `deferred 2026-12-03` | no | yes | at most one per session: no design direction is recorded |
| `off 2026-12-03` | no | yes | none |


<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Project activation

When a user asks to enable the skill for a project, the skill SHALL write a setup block, delimited by the same markers as the agent instruction pointer and carrying `Status: not started`, to `AGENTS.md` and `CLAUDE.md` at the target root, SHALL create a missing file without asking as the Instruction files written without asking requirement describes, SHALL NOT start an interview or create `product-design/`, and SHALL tell the user that committing the file makes each teammate's agent make the first-touch offer. The setup block SHALL state, for each status value, what an agent does on a request that makes or changes something users see, so that an agent that has not loaded the skill can follow it. When `product-design/` documents already exist, activation SHALL write the agent instruction pointer block instead and SHALL remove an `Instruction block: declined` line from `DECISION_LOG.md`. Rewriting a setup block SHALL keep its recorded status.

#### Scenario: Activation writes only the block

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project that has `CLAUDE.md` and no `product-design/`
- **THEN** `CLAUDE.md` gains one managed block with `Status: not started`, no `product-design/` folder exists, and the reply asks no interview question

#### Scenario: Recorded status survives a rewrite

- **WHEN** activation runs again in a project whose setup block reads `Status: off 2026-12-03`
- **THEN** the block is rewritten from the current template and still reads `Status: off 2026-12-03`

#### Scenario: Activation creates the missing files

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project that has neither `AGENTS.md` nor `CLAUDE.md` and no `product-design/`
- **THEN** `AGENTS.md` is created holding one managed block with `Status: not started`, `CLAUDE.md` is created holding the single line `@AGENTS.md`, and the reply asks no question


<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Proactive offers

In a project with `product-design/` documents the skill SHALL offer `review` in one sentence when no report exists under `product-design/reviews/` and `EXPERIENCE_MAP.md` lists five or more screens. When the user mentions a release, demo, or handoff, it SHALL offer `designer-check` when the team has a designer and the designer check is `waiting`, and otherwise SHALL offer `review` unless a review report is dated within the previous seven days. These offers SHALL count toward the two-sentence limit on director advice, SHALL be placed after the requested result, and SHALL NOT block the request. A reply SHALL carry at most one offer, counting the out-of-date notice of the document freshness check and the waiting designer check suggestion of `build`; when several are due the skill SHALL pick the first of: documents out of date, release or demo, designer check waiting, screens without a review. Each kind of offer, the out-of-date notice included, SHALL be made at most once per session, and after the user declines reminders the skill SHALL make none for the rest of the session.

#### Scenario: Review offered once enough screens exist

- **WHEN** `build` adds a fifth screen to a product that has no review report
- **THEN** the screen is built as requested and the reply ends with one sentence offering `review`

#### Scenario: One offer per reply

- **WHEN** the documents are 12 commits behind and the product has six screens and no review report
- **THEN** the reply carries the out-of-date notice with its review offer and no second offer

#### Scenario: Declined reminders stop for the session

- **WHEN** the product manager answers an offer with 「不用提醒」 and then asks for another screen in the same session
- **THEN** the second reply carries no offer

##### Example: which offer a reply carries

| Screens recorded | Newest review report | User mentions | Designer check | Offer |
| --- | --- | --- | --- | --- |
| 5 | none | nothing | no designer | `review` |
| 4 | none | nothing | no designer | none |
| 6 | 3 days ago | demo | `waiting` | `designer-check` |
| 6 | 3 days ago | demo | no designer | none |
| 6 | 10 days ago | 上線 | no designer | `review` |


<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Optional spec change bridge

The skill SHALL treat the target as using spec changes only when a `config.yaml` exists in the spec folder, where the spec folder is the `spec_dir` value of `.spectra.yaml` at the target root when that value is set, and `openspec/` otherwise. Without that file the skill SHALL behave exactly as it does in a project without spec changes and SHALL NOT mention spec changes. The skill SHALL NOT require Spectra, OpenSpec, or any `/spectra-*` skill to be installed. Each fact SHALL keep one home: `product-design/` holds the audience, the direction, the navigation, and design decisions; the spec folder holds feature behaviour and each change's reasons and tasks; the two refer to each other by change name and by file and heading, and neither copies the other.

#### Scenario: Spec folder located from the project configuration

- **WHEN** the target root has `.spectra.yaml` with `spec_dir: docs/spectra` and the file `docs/spectra/config.yaml`
- **THEN** the skill uses `docs/spectra` as the spec folder

#### Scenario: A project without spec changes is unaffected

- **WHEN** `feature-change` runs in a project that has neither `.spectra.yaml` nor an `openspec/` folder
- **THEN** the reply does not mention Spectra, OpenSpec, or change proposals, and the change is implemented as before

##### Example: resolving the spec folder

| `.spectra.yaml` | Files present | Spec folder |
| --- | --- | --- |
| `spec_dir: docs/spectra` | `docs/spectra/config.yaml` | `docs/spectra` |
| absent | `openspec/config.yaml` | `openspec` |
| absent | neither | none: bridge inactive |
| `spec_dir: docs/spectra` | `openspec/config.yaml` only | none: bridge inactive |


<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Experience rules in the spec folder config

When the target uses spec changes and `DECISION_LOG.md` has no `Spec rules:` line, the skill SHALL ask once, at the pointer step of `discover` or in the first `feature-change` after its impact check, whichever comes first, whether to add its rules to the spec folder's `config.yaml`; the question SHALL NOT come before the impact check of a requested feature change, and the skill SHALL write nothing to that file before the user agrees. On agreement it SHALL add, under `rules`, entries for `proposal`, `design`, and `tasks` taken from `assets/spec-rules.snippet.yaml`, each group placed after the existing entries of its list between the comment lines `# uiux-director:START` and `# uiux-director:END`, each entry a double-quoted string; it SHALL leave every other line unchanged, and running again SHALL replace the marked entries instead of duplicating them. The proposal rule SHALL require a change that adds, removes, or moves a screen, a navigation item, or a feature's entry to state each affected feature's tier, entry location, and counted steps before and after, and whether a depth or navigation limit is crossed, and SHALL require the line `Experience impact: none` for any other change. The tasks rule SHALL require a change with an experience impact to end with tasks that update `EXPERIENCE_MAP.md`, render and recheck the changed screens, and append a `DECISION_LOG.md` entry naming the change. After writing, the skill SHALL verify that the configured rules still load with both the team's own entries and the added ones, SHALL restore the previous content and report the failure when they do not, and SHALL say that the file was not verified when it has no means to check. It SHALL record `Spec rules: added <YYYY-MM-DD> (<path>)` or `Spec rules: declined <YYYY-MM-DD>` in `DECISION_LOG.md`, and SHALL NOT ask again after either.

#### Scenario: Rules added after agreement and the team's rules kept

- **WHEN** the user agrees and `openspec/config.yaml` already has one entry under `rules.proposal`
- **THEN** that entry is unchanged and still first, the added entries follow it between the two marker comments, and `spectra instructions proposal --change <name> --json` lists both in `rules`

#### Scenario: Running again does not duplicate

- **WHEN** the rules are added a second time
- **THEN** each of the `proposal`, `design`, and `tasks` lists holds exactly one pair of marker comments

#### Scenario: Declining is remembered

- **WHEN** the user declines the rules
- **THEN** `config.yaml` is unchanged, `DECISION_LOG.md` reads `Spec rules: declined` with that day's date, and the question does not return in later sessions

#### Scenario: A write that breaks the file is rolled back

- **WHEN** the rules listed by `spectra instructions` after the write omit an entry the file held before it
- **THEN** `config.yaml` is restored to its previous content, the reply reports the failure, and `DECISION_LOG.md` does not read `Spec rules: added`


<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Feature change hand-off to a spec change

In `feature-change`, when the target uses spec changes, after the impact check and any trade-off choice the skill SHALL ask whether to carry the change through a change proposal or to implement it now, unless the user already answered in the session or the project's instruction file requires a change proposal for features. For a change proposal the skill SHALL produce a hand-off brief that states what changes, why, the completion criteria, the tier, the entry location, the counted steps of each affected core task before and after, the number of top-level navigation items before and after, the option the product manager chose, the `product-design/` entries to link by file and heading, and the three closing tasks; SHALL pass the brief to the project's proposal step, or give it to the user when the host has none; SHALL NOT change UI source files in that request; SHALL add the feature to the Feature Registry with status `planned` and a note naming the change; and SHALL append a `DECISION_LOG.md` entry naming the change. The skill SHALL NOT route restyling, copy, spacing, or UI-only fixes to a change proposal.

#### Scenario: Feature addition offered as a change proposal

- **WHEN** the product manager asks to add a community feature in a project that has `product-design/` documents and `openspec/config.yaml`
- **THEN** the reply states the tier, entry location, steps, and limits first, and then asks whether to open a change proposal or implement now

#### Scenario: Planned feature recorded under the change name

- **WHEN** the product manager chooses a change proposal and the change is named `add-community-feed`
- **THEN** the Feature Registry has a row for the feature with status `planned` and the note `change: add-community-feed`, `DECISION_LOG.md` has a dated entry naming that change, and no UI source file has changed

#### Scenario: Small edits stay out of the change workflow

- **WHEN** the product manager asks to change the wording of one button in the same project
- **THEN** the wording is changed directly and no change proposal is offered


<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Closing check for a spec change

When a change with an experience impact is closed, either by carrying out its closing tasks or because the user asks for a design check before verification or archive, the skill SHALL recount the steps of each affected core task in the built product, render the changed screens and run the craft checklist once when rendering is possible, update the Feature Registry, Screens And States, and current steps in `EXPERIENCE_MAP.md`, turning a `planned` row into `active` or `removed`, and append a `DECISION_LOG.md` entry that names the change. When a recounted step count differs from the one the proposal stated, it SHALL report the difference and record the measured number. It SHALL state which checks were not run.

#### Scenario: Planned feature becomes active

- **WHEN** the closing tasks of `add-community-feed` are carried out after the feature is built
- **THEN** the feature's registry row reads `active` with the date and the change name under Last change, its screen is listed under Screens And States, and `DECISION_LOG.md` has an entry naming `add-community-feed`

#### Scenario: Measured steps differ from the proposal

- **WHEN** the proposal stated that the core task stays at 2 steps and the recount finds 3
- **THEN** the reply reports 2 planned against 3 measured, `EXPERIENCE_MAP.md` records 3 with the result `fail`, and the `DECISION_LOG.md` entry states the difference

<!-- @trace
source: add-uiux-director-proactive-spectra-bridge
updated: 2026-12-03
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/bun.lock
  - uiux-director/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - scripts/install_agent_skills.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/package.json
  - uiux-director/references/visual-craft.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - docs/skills-usage.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/discovery-interview.md
  - uiux-director/references/product-research.md
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - README.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/fonts.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Companion presence check and repair

Once per session, the first time a mode runs, the skill SHALL check whether `anti-ai-style`, `ds-governance`, and `storybook-product-prototype` are present. A companion is present when it is among the skills the session can use, or when its folder holding a `SKILL.md` sits beside the skill's own folder. The check SHALL NOT run for the first-touch question, for the enabling action, or for a request with nothing users see. When all three are present the skill SHALL say nothing about the check.

When one or more are missing, the skill's own copy is installed at user scope, and a cm-skills checkout is found, the skill SHALL run that checkout's `scripts/install_agent_skills.mjs` with `--skill uiux-director --missing-only` for the same agent and user scope, SHALL NOT add `--force`, SHALL say in one sentence which skills were added and from which checkout, and SHALL read directly the `SKILL.md` of each added skill that a request in that session uses. The checkout SHALL be taken from `.cm-skills-source.json` in the skills folder, or from the current workspace when it holds `scripts/install_agent_skills.mjs`, `scripts/skill-dependencies.json`, and `uiux-director/SKILL.md`, and SHALL count only when its installer file exists.

In every other case (no checkout is found, the skill's copy is installed inside a project or in a place the skill cannot identify, the host cannot run commands, the command fails or is declined, or a companion is still missing after the command) the skill SHALL say once, in one sentence, which skills are missing, give the install command, and continue with its fallbacks.

The check SHALL NOT delay the request with a question, SHALL NOT search the disk, SHALL NOT download anything, and SHALL NOT remove or replace an installed skill. `design-system-governance` SHALL NOT count as `ds-governance`; when `ds-governance` was just added and `design-system-governance` is also installed, the skill SHALL say so once and leave removing the older one to the user.

#### Scenario: Missing companions are added

- **WHEN** a mode runs for the first time in a session, the skill is installed at user scope without `ds-governance`, and `.cm-skills-source.json` beside it names a checkout whose installer exists
- **THEN** the skill runs the installer with `--skill uiux-director --missing-only`, says in one sentence that `ds-governance` was added and from which checkout, and goes on with the request

##### Example: Where the copy lives and what the skill does

| Skill's own folder | Checkout found | Missing | What the skill does |
| --- | --- | --- | --- |
| `~/.claude/skills/uiux-director` | yes, from `.cm-skills-source.json` | `ds-governance` | Runs the installer with `--agent claude --scope user --skill uiux-director --missing-only`; one sentence |
| `~/.cursor/skills/uiux-director` | no | `anti-ai-style`, `ds-governance` | One sentence naming both and the install command; baseline rules |
| `<project>/.claude/skills/uiux-director` | yes, the workspace | `storybook-product-prototype` | One sentence and the install command with `--scope project`; runs nothing |
| `~/.claude/skills/uiux-director` | yes | none | Says nothing |

#### Scenario: No checkout is found

- **WHEN** a companion is missing and neither `.cm-skills-source.json` nor the current workspace gives a checkout whose installer exists
- **THEN** the skill says once which skills are missing, gives the install command, continues with its baseline rules, and asks the PM nothing

#### Scenario: Copy installed inside a project

- **WHEN** a companion is missing and the skill's own folder is inside a project's skills folder
- **THEN** the skill runs no installer, says once which skills are missing, and gives the install command for project scope

#### Scenario: All companions present

- **WHEN** a mode runs and all three companions are present
- **THEN** the reply contains nothing about the check

#### Scenario: Older governance skill installed

- **WHEN** `ds-governance` has just been added and `design-system-governance` is also installed
- **THEN** the skill says once that both are installed and that removing the older one is the user's decision, and removes nothing

<!-- @trace
source: install-skill-dependencies-by-default
updated: 2026-12-03
code:
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - docs/skills-usage.md
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/theme.ts
  - scripts/install_agent_skills.mjs
  - uiux-director/references/product-research.md
  - uiux-director/assets/spec-rules.snippet.yaml
  - uiux-director/references/visual-craft.md
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/references/discovery-interview.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/SKILL.md
  - uiux-director/references/companion-skills.md
  - uiux-director/references/spec-changes.md
  - README.md
  - uiux-director/assets/agent-pointer.setup.snippet.md
  - uiux-director/README.md
  - uiux-director/assets/agent-pointer.snippet.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/README.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/remotion.config.ts
tests:
  - scripts/test_install_agent_skills.mjs
-->

---
### Requirement: Motion design direction

The skill SHALL act as the product's motion designer as part of the design direction. It SHALL give every motion one of five jobs: feedback on an action, continuity when something opens, closes, moves, arrives, or leaves, attention to what changed, showing a wait, or the product's signature moment. It SHALL NOT add motion that has none of these jobs, SHALL NOT animate content that is simply present on a screen, and SHALL NOT loop motion for ambience.

`DESIGN_DIRECTION.md` SHALL record, under the Material Design 3 token plan's Motion part: a motion character (the durations used for small, medium, and large changes, the easing family, how far things travel, with an audience or evidence reason), a signature motion or `none`, what never animates, and a motion table with one row per kind of change stating its job, what moves, its duration and easing tokens, and its behaviour when the platform's reduce-motion setting is on. The eight design decisions SHALL keep their names and numbers. A feeling word from the product manager SHALL be translated into motion moves together with the other moves, and the word alone SHALL NOT be the reason for a motion.

In `discover`, each candidate direction SHALL state its motion character, and its demo on the comparison page SHALL play that candidate's motion on one change that belongs to the core task, triggered by the viewer, using motion duration and easing tokens defined in that candidate's own token block. While nothing is triggered, nothing on the comparison page SHALL be animating. The demo SHALL replace travel and scaling with a fade or an immediate change when reduce-motion is on. The product manager's choice SHALL confirm the motion character the chosen demo showed.

#### Scenario: Candidates differ in how they move

- **WHEN** the comparison page is built for a watchlist product with a compact candidate for intraday traders and a spacious candidate for retired investors
- **THEN** each candidate lists a motion character, the two characters use different durations for the same change, and pressing the primary action in each demo plays that candidate's own motion

#### Scenario: The page is still at rest

- **WHEN** the comparison page is opened and nothing is pressed
- **THEN** no animation or transition is running on the page

#### Scenario: The chosen direction records the motion plan

- **WHEN** the product manager chooses a candidate
- **THEN** `DESIGN_DIRECTION.md` holds the motion character, the signature motion or `none`, what never animates, and a motion table row for the change the demo showed, marked `confirmed`, and rows the page did not show are marked `unconfirmed`

#### Scenario: Decoration is not given motion

- **WHEN** a draft direction proposes that every card fades up as the page scrolls
- **THEN** the skill removes it, because the content is simply present and the motion has none of the five jobs

##### Example: one feeling word, two audiences

| Feeling word | Audience | Motion character recorded |
| --- | --- | --- |
| 沉穩 | Retired investors checking weekly | 200 / 300 / 450 ms; standard and standard-decelerate easing; travel of 16px or less with a fade; figures never roll or flash |
| 沉穩 | Intraday traders | 100 / 200 / 300 ms; standard easing; changes happen in place; nothing delays input |


<!-- @trace
source: add-uiux-director-motion-design
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/README.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/package.json
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/motion-design.md
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/eslint.config.mjs
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Motion in build and fix

In `build`, the skill SHALL give each change that the requested screen or component makes its motion from the recorded motion plan: feedback on every control the user can press, continuity for anything that opens, closes, expands, arrives, or leaves, and the recorded signature motion where the plan places it. A kind of change the plan does not list SHALL follow the recorded motion character and SHALL be added to the motion table as `unconfirmed`. An interactive component the skill builds SHALL define the transitions between its states, and an overlay component SHALL define both its entering and its leaving motion.

Motion in UI code SHALL take its durations and easing curves from motion tokens, or from the mapped tokens of an existing token system, and SHALL NOT use literal durations or easing curves. Transitions SHALL name the properties they animate. Leaving motion SHALL NOT last longer than the matching entering motion. Movement SHALL be made with transform and opacity where the platform allows. Every motion SHALL have a reduce-motion behaviour that replaces travel and scaling with a fade or an immediate change and still shows the result.

The skill SHALL build motion with the means the project already has: its style sheets, its existing animation utilities or library, and the platform's animation interfaces. It SHALL NOT add an animation dependency without asking, and when a recorded motion cannot be built with what exists it SHALL say which motion and why. Motion SHALL NOT change what an event handler does or when data loads, SHALL NOT delay the effect of an action until an animation ends, and SHALL NOT block input while it plays. In `fix`, motion counts as a UI-only change under the same limits.

Without a recorded direction, the skill SHALL give changes the motion the product already uses and SHALL NOT invent a motion character.

#### Scenario: A sheet is built with entering and leaving motion

- **WHEN** the product manager asks for a bottom sheet for adding an item in a project whose motion plan records sheet motion
- **THEN** the sheet enters and leaves with the recorded duration and easing tokens, the leaving motion is not longer than the entering one, the transition names its properties, a reduce-motion rule replaces the slide with a fade or an immediate change, and no dependency is added

#### Scenario: A change the plan does not list

- **WHEN** the request adds an expandable row and the motion table has no row for expanding
- **THEN** the skill builds the expansion following the recorded motion character and adds a row for it to the motion table marked `unconfirmed`

#### Scenario: A motion that needs a new dependency

- **WHEN** the recorded signature motion cannot be built with the project's style sheets or its existing animation library
- **THEN** the skill delivers the requested screen without that motion, names the motion that was left out and why, and asks before adding any dependency

#### Scenario: Motion does not delay an action

- **WHEN** a save button gains a success animation
- **THEN** the saved result is shown as soon as the save completes, and the next action is available while the animation plays

##### Example: what counts as a finding in generated UI code

| Code | Result |
| --- | --- |
| `transition: transform var(--md-sys-motion-duration-medium2) var(--md-sys-motion-easing-emphasized-decelerate)` | accepted |
| `transition: all 0.3s ease` | finding: unnamed properties, literal duration, literal easing |
| a card that rises and scales on hover | finding: feedback by movement on an element that does not drag or elevate |
| a slide-up sheet with no rule for reduce-motion | finding: no reduce-motion behaviour |


<!-- @trace
source: add-uiux-director-motion-design
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/README.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/package.json
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/motion-design.md
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/eslint.config.mjs
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Motion check after building

After making or changing motion in `build` or `fix`, the skill SHALL check it with the deepest of three levels the host allows and SHALL say in one sentence which level was reached. Level one: trigger the change in the running product, read the running animations or the computed transition values to confirm that the properties, durations, and easing curves are the recorded tokens, and look at frames from the start, the middle, and the end of the motion. Level two: trigger the change, look at the resulting state, and repeat with reduce-motion on. Level three, when nothing can be run: read the source for named properties, motion tokens, a matching leaving motion, and reduce-motion handling, and say that the motion was not seen playing. The skill SHALL correct failed checks that lie inside the request in one pass, SHALL NOT change what was asked for, and SHALL NOT block the requested change on this check.

The skill SHALL keep a numbered motion checklist, MO1 to MO10, shared by `build`, `fix`, and `review`, whose IDs are stable. Each check SHALL give pass, fail, or not applicable, and a failure SHALL name the element or change that fails. The checks that compare against a recorded motion character or signature motion SHALL be not applicable when the direction records none.

#### Scenario: The check says what was seen

- **WHEN** a sheet is built on a host that renders pages and takes screenshots but cannot run script in the page
- **THEN** the reply says the motion was checked by triggering it and looking at the end state with and without reduce-motion, and does not claim that the frames in between were seen

#### Scenario: Nothing can be run

- **WHEN** the project cannot be started on the host
- **THEN** the requested change is delivered, and the reply says the motion was checked from source only and was not seen playing

#### Scenario: A failed check inside the request is corrected once

- **WHEN** the check finds that the new sheet leaves more slowly than it enters
- **THEN** the skill shortens the leaving motion in one pass and reports the adjustment with the check's ID

##### Example: what each level can confirm

| Level | Host can | Confirms | Cannot confirm |
| --- | --- | --- | --- |
| 1 | run script in the page and take screenshots | tokens in use, frames at start, middle, and end, reduce-motion behaviour | with a command-line headless browser only, a response that shows only while pressed or hovered (`:active`, `:hover`), read from source and said so |
| 2 | operate the page and take screenshots | the end state, the reduce-motion end state | how the motion looks while it plays |
| 3 | read files only | named properties, tokens, a leaving motion, reduce-motion handling in source | anything that happens when it runs |


<!-- @trace
source: add-uiux-director-motion-design
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/README.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/package.json
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/motion-design.md
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/eslint.config.mjs
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Motion checks in review

In `review`, the skill SHALL run the motion checklist on the core-task paths of the running product and SHALL report each failure as a finding whose basis names the check ID and name. A motion finding SHALL be P1 when a core action gives no feedback, when motion blocks input or forces a wait on a core task, when reduce-motion is ignored, or when something flashes more than three times in a second, and P2 otherwise; a motion finding SHALL NOT be P0. Literal durations and easing curves in UI code SHALL be reported with the token findings. When an `anti-ai-style` tell covers the same element, the skill SHALL keep one finding that cites both. When the product cannot be run, the report's Limits SHALL say that motion was not seen playing and which checks were made from source.

#### Scenario: Missing feedback on the core action

- **WHEN** the primary action of a core task shows no state change when pressed
- **THEN** the report holds a P1 finding whose basis is `MO2 Feedback`

#### Scenario: A generic entrance animation

- **WHEN** every section of a screen fades up on scroll and `anti-ai-style` reports tell M3 for it
- **THEN** the report holds one finding for it that cites both `MO1 Has a job` and tell M3

#### Scenario: The product cannot be run

- **WHEN** `review` runs on a host that cannot start the product
- **THEN** the report's Limits say that motion was not seen playing, and only the checks that can be made from source are reported

##### Example: severity of motion findings

| Failure | Check | Severity |
| --- | --- | --- |
| The pay button shows nothing when pressed | MO2 | P1 |
| A two-second splash animation before the home screen can be used | MO7 | P1 |
| A sheet slides at full distance with reduce-motion on | MO8 | P1 |
| A dialog uses 600ms where the motion table records 300ms | MO4 | P2 |
| A settings toggle uses `transition: all` | MO6 | P2 |

<!-- @trace
source: add-uiux-director-motion-design
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/README.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/package.json
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/motion-design.md
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/proactive-use.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/eslint.config.mjs
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Product design principles

The skill SHALL draft three to five design principles for the product in the direction step of `discover`, before the candidate directions, and SHALL record them in `DESIGN_DIRECTION.md` under a Design Principles section placed after Concept And Signature and before Design Decisions. A design principle is a rule for choosing between two defensible options when the documents give no answer. The eight design decisions SHALL keep their names and numbers.

Each principle SHALL have a short name, SHALL state what it chooses and what it gives up for that, SHALL carry an audience, task, or evidence reason, and SHALL include one example from this product naming a situation, two options, and the option the principle picks. The principles SHALL be listed in priority order, and the earlier one SHALL win when two disagree. The skill SHALL NOT record as a principle a statement whose opposite no product would reasonably choose, a restated design decision or token value, or a rule that every product follows, such as a contrast minimum. A feeling word alone SHALL NOT be a principle's reason.

Every candidate direction SHALL follow the same principles. The comparison page SHALL list them after the candidates, so that the demos stay first, each with where it shows in the demos, SHALL point to them from its header, and the message that presents the page SHALL list them and ask whether any principle is wrong or missing. A principle the product manager accepts or edits SHALL be recorded as `confirmed`, and a general yes to that question SHALL confirm all of them. When the answer does not say which principle it means, the skill SHALL ask once instead of recording a guess as confirmed. When the product manager chooses a direction without answering about the principles, they SHALL be recorded as `unconfirmed` with an Open Question in `DECISION_LOG.md`, and the reply SHALL say so in one sentence.

When the target holds `design-system/DESIGN_PRINCIPLES.md`, the skill SHALL read it as design evidence before drafting, SHALL name it in the reason of any principle that rests on it, and SHALL raise a conflict between it and the audience's needs with the product manager instead of recording a contradicting principle silently.

#### Scenario: Principles are recorded with the chosen direction

- **WHEN** the product manager chooses a candidate and accepts the listed principles
- **THEN** `DESIGN_DIRECTION.md` holds three to five rows under Design Principles, in priority order, each with a name, what it chooses over what, a reason, an example, and Confirmation `confirmed`

##### Example: a holdings app for retired investors who check weekly

| # | Principle | Chooses over | Reason | Decides, for example |
| --- | --- | --- | --- | --- |
| 1 | 先答案，後明細 | One answered question in the first viewport over showing everything at once | The audience opens the app for one figure and reads slowly | Holding detail: the dividend received leads and the price chart sits below it, instead of both side by side |
| 2 | 寧可多一步，不要猜 | A stated result before an action with money over speed | The audience fears mistakes more than it values speed | Removing a holding asks first and names the holding, instead of removing at once with an undo |
| 3 | 用他們自己的話 | The words on the paper statement over shorter professional terms | The audience learned these words from bank statements | The column reads 「配息」, and 「殖利率」 appears only with an explanation |

#### Scenario: A principle that takes no side is not recorded

- **WHEN** a drafted principle is one of the statements in the example
- **THEN** the skill rewrites it into a principle that passes the listed test or drops it, and `DESIGN_DIRECTION.md` does not contain the drafted wording as a principle

##### Example: drafted statements that fail

| Drafted statement | Fails because |
| --- | --- |
| 簡單易用 | No product would choose the opposite, so it decides nothing |
| 保持一致 | No product would choose the opposite |
| 內文 18px、行高 30px | It restates a recorded decision; the principle is the reason behind it |
| 文字對比至少 4.5:1 | Every product follows it; it is a baseline rule, not a choice |
| 要有高級感 | A feeling word with no audience, task, or evidence reason and no stated cost |

#### Scenario: The comparison page lists the principles after the candidates

- **WHEN** `product-design/direction-comparison.html` is built for a product with three drafted principles
- **THEN** the page shows the three principles after the last candidate, each with its name, what it chooses over what, its reason, and where it shows in the demos; the page header holds a link to them; and the page's choosing instructions ask the product manager to say which principle is wrong or missing

#### Scenario: The product manager chooses without answering about the principles

- **WHEN** the product manager replies only with the chosen candidate
- **THEN** every principle is recorded with Confirmation `unconfirmed`, `DECISION_LOG.md` gains an Open Question owned by the product manager that points to the Design Principles section, and the reply says in one sentence that the principles are recorded as not yet confirmed

#### Scenario: The product manager edits a principle

- **WHEN** the product manager replies that the second principle should favor speed because the users repeat the action many times a day
- **THEN** the second principle is rewritten with that side, that reason, and a matching example, recorded as `confirmed`, and `DECISION_LOG.md` gains a dated entry for the edit

#### Scenario: Extracted principles are used as evidence

- **WHEN** the target project holds `design-system/DESIGN_PRINCIPLES.md` and one drafted principle rests on a principle in that file
- **THEN** the reason of the drafted principle names that file and the principle it rests on, and no second principle is recorded that contradicts the file without the product manager's answer


<!-- @trace
source: add-uiux-director-design-principles
updated: 2026-12-08
code:
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/proactive-use.md
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/theme.ts
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Deciding with design principles

In `build`, `fix`, and `feature-change`, when a choice about what users see is not answered by a confirmed entry in the `product-design/` documents, or by an `unconfirmed` entry written about that situation (which is followed, and what is built on it stays `unconfirmed`), the skill SHALL decide it by the recorded design principles in their order, taking the first principle that distinguishes the options, and SHALL name that principle by number and name in the sentence that describes the result, for a choice the product manager will see on the screen and for at most two principles in one reply. It SHALL NOT add a separate sentence for this, and SHALL NOT mention a principle when the documents already answered the choice.

A confirmed entry that answers the choice SHALL win over a principle, and a contradiction between a confirmed entry and a principle SHALL be recorded as an Open Question instead of being resolved silently. When no principle distinguishes the options, the skill SHALL decide from the audience, the design evidence, and conventions, and SHALL NOT stretch a principle to cover the choice. Design principles SHALL NOT override depth thresholds, the logic lock, token rules, or accessibility rules.

When the product manager's request goes against a principle, the skill SHALL do what was asked and SHALL say, in one sentence within the director advice limit, which principle it goes against and what the alternative would be. An `unconfirmed` principle SHALL be used like any other assumption, and the reply SHALL say that it is not yet confirmed. Adding, removing, rewording, or reordering a principle SHALL be handled as a direction change: asked first, then written to `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

When `DESIGN_DIRECTION.md` records no design principles, the skill SHALL NOT invent any in order to decide. It SHALL decide as it did before and SHALL offer, in one sentence and at most once per session, to draft them from the recorded brief and direction. When principles are added to a direction that already has screens, the skill SHALL change only the design documents, SHALL say where an existing screen goes against a drafted principle, and SHALL NOT change that screen as part of adding the principles. When there is no recorded direction, it SHALL make no such offer.

#### Scenario: An unanswered choice is decided by a principle

- **WHEN** `build` adds a way to remove a holding, the documents record the principles in the example, and no confirmed entry says how removal works
- **THEN** the removal asks first and names the holding, and the sentence that describes the result names principle 2 by number and name

##### Example: removing a holding

| Field | Value |
| --- | --- |
| Request | 「每一筆持股加上刪除」 |
| Options the documents leave open | Remove at once and offer an undo; ask first and name the holding |
| First principle that distinguishes them | 2 寧可多一步，不要猜 |
| Built | Ask first, naming the holding |
| Reply | The result sentence contains 「依原則 2「寧可多一步，不要猜」」 |

#### Scenario: A request that goes against a principle is still done

- **WHEN** the product manager asks for a one-tap removal with no confirmation in the same product
- **THEN** the removal is built as asked, and the director advice says in one sentence that this goes against principle 2 and that asking first is the alternative

#### Scenario: A confirmed entry wins over a principle

- **WHEN** `EXPERIENCE_MAP.md` holds a confirmed entry that removal happens at once with an undo, and principle 2 points the other way
- **THEN** the screen follows the confirmed entry, and `DECISION_LOG.md` gains an Open Question naming the entry and the principle that disagree

#### Scenario: No principle is stretched

- **WHEN** a choice between two icon styles is not answered by the documents and none of the recorded principles distinguishes the two
- **THEN** the choice is made from the audience, the design evidence, or the platform convention, and the reply names no principle

#### Scenario: A direction without principles gets none invented

- **WHEN** `build` runs in a project whose `DESIGN_DIRECTION.md` was written before this section existed and a choice is not answered by the documents
- **THEN** the choice is made from the audience, the design evidence, and conventions, the reply cites no principle, no Design Principles row is written, and the reply ends with at most one sentence offering to draft the principles

#### Scenario: Principles are added to an existing direction

- **WHEN** the product manager accepts that offer, or asks for design principles for a product with a confirmed direction
- **THEN** the skill drafts three to five principles from the recorded brief and direction, shows them with their examples in the conversation, says which existing screen goes against any of them, asks which are wrong or missing, and writes them to `DESIGN_DIRECTION.md` with a `DECISION_LOG.md` entry after the product manager answers, changing no UI source file


<!-- @trace
source: add-uiux-director-design-principles
updated: 2026-12-08
code:
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/proactive-use.md
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/theme.ts
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Design principle checks in review

In `review`, when `DESIGN_DIRECTION.md` records design principles, the skill SHALL check the core-task screens against each of them and SHALL report each contradiction as a finding whose Basis names the principle by number and name. Such a finding SHALL be ranked by its impact on users like any other finding. A finding that rests only on an `unconfirmed` principle SHALL say so in its Basis and SHALL be ranked P2.

When `DESIGN_DIRECTION.md` records no design principles, the report SHALL say under Limits that the design principle check did not apply, and the skill SHALL NOT infer principles in order to check the product against them.

#### Scenario: A finding cites the principle it contradicts

- **WHEN** a product records principle 1 「先答案，後明細」 as `confirmed` and its holding detail screen opens on a price chart with the dividend figure below the first viewport
- **THEN** the report holds a finding for that screen whose Basis reads `Principle 1 先答案，後明細` and whose recommendation moves the figure into the first viewport

#### Scenario: An unconfirmed principle gives a P2 finding

- **WHEN** the only basis of a finding is a principle recorded as `unconfirmed`
- **THEN** the finding is listed under P2 and its Basis says the principle is not yet confirmed

#### Scenario: No recorded principles

- **WHEN** `review` runs on a product whose `DESIGN_DIRECTION.md` has no Design Principles section, or on a product with no `product-design/` documents
- **THEN** the report's Limits say the design principle check did not apply, and no finding names a principle

<!-- @trace
source: add-uiux-director-design-principles
updated: 2026-12-08
code:
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/references/md3-token-method.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/tsconfig.json
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/proactive-use.md
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/theme.ts
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Build reply shape

A `build` reply SHALL hold at most four parts, in this order: the result, the check, the director advice, and what needs an answer. The result SHALL name the mode, say what was made or changed, and say where to see it, in at most three sentences, and in one sentence for a small visible edit. A choice the product manager would not expect SHALL be stated inside the sentence about the thing it concerns: the design principle that decided, a signature element that does not apply and why, or an assumption the result depends on. The check SHALL be one sentence that covers both the rendered screen and the motion: the viewport it was looked at, what was adjusted, and how far the motion was checked, or that the check was skipped and why. The director advice SHALL stay within its two sentences. What needs an answer SHALL hold at most one sentence listing what engineering has to supply and at most one question. The sentence about engineering SHALL be a statement, and the skill SHALL NOT ask the product manager who supplies the data.

The reply SHALL NOT list every choice the agent made, the checks that passed without adjustment by name, the token names it used, or how the work was carried out, and SHALL NOT end with a recap. Notices that are said once per session (documents out of date, a companion skill missing, the baseline rules used in place of `anti-ai-style`) SHALL each appear at most once per session and SHALL NOT count toward these limits.

When more advice is due than two sentences hold, the skill SHALL keep, in this order, a core task pushed past its depth threshold, a request that goes against a design principle, the other guardrails, a failed check outside the request, and an offer, and SHALL record what does not fit as an Open Question instead of saying it.

#### Scenario: A reply for one new state stays within the limits

- **WHEN** `build` makes the empty state of a core-task screen, the rendered screen needed one spacing adjustment, no motion was added, and one guardrail applies
- **THEN** the reply has at most three sentences of result, one sentence of check, and at most two sentences of advice, and it does not list the wording, the layout, and the hidden elements as separate decisions

##### Example: sentence counts by part

| Request | Result | Check | Advice | Needs an answer | Total at most |
| --- | --- | --- | --- | --- | --- |
| A new state of a screen, one guardrail applies | 3 | 1 | 2 | 0 | 6 |
| A small visible edit (a label's wording) | 1 | 1 | 0 | 0 | 2 |
| A new control that needs data the product lacks, no instruction file in the project | 3 | 1 | 2 | 1 | 7 |

#### Scenario: Two questions are due in one reply

- **WHEN** a `build` request needs the product manager's approval of a new type step before the work and the project also has no instruction file
- **THEN** the reply is the blocking question alone, and the instruction file question waits for a later reply in the session that asks nothing else

#### Scenario: Engineering items and the instruction file question

- **WHEN** a `build` reply says in one sentence what engineering has to supply and the project has no instruction file
- **THEN** the reply does not ask the product manager who supplies the data, and it can ask the instruction file question after that sentence

#### Scenario: A session notice is not repeated

- **WHEN** the first `build` reply of a session said that the documents are out of date, and a second `build` request follows in the same session
- **THEN** the second reply does not repeat that notice


<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Build record of confirmation

In `build`, the skill SHALL record what the product manager stated in words (that a screen or control exists, where it goes, wording the product manager supplied) as `confirmed`, with the conversation as the confirmer. It SHALL record what the agent chose in order to carry out the request (layout inside the screen, wording the product manager did not supply, state screens, motion the motion plan did not list, which of two allowed places an entry took) as `unconfirmed`. After the product manager explicitly accepts the result, the entries that request added and that the rendered screen shows SHALL become `confirmed`, and entries the screen cannot show (motion not played, reduce-motion behaviour, states not rendered) SHALL stay `unconfirmed`. A following request with no comment on the result SHALL NOT count as acceptance.

The unconfirmed entries one request adds SHALL share one row under Open Questions in `DECISION_LOG.md` that names the screen and each entry it covers by document and heading. The skill SHALL open a separate row only when later work depends on the answer, when the choice conflicts with a confirmed entry or a design principle, or when two options a user would notice were both defensible and no principle decided. An entry that records the absence of something, such as a motion table row whose What moves reads `nothing`, SHALL NOT get a row of its own.

#### Scenario: One request adds several unconfirmed entries

- **WHEN** `build` makes an empty state and adds its copy to Screens And States and two rows to the motion table, none of them dictated by the product manager
- **THEN** the three entries are marked `unconfirmed` and `DECISION_LOG.md` gains one Open Question row that names the screen and the three entries

##### Example: confirmation by source

| Content | Source | Recorded as |
| --- | --- | --- |
| A 「到價提醒」 entry exists on the stock detail screen | The product manager asked for it there | `confirmed` |
| The empty state reads 「還沒有提醒」 | The agent wrote it | `unconfirmed` |
| The sheet enters in 300ms | The agent chose it from the motion character; the plan had no row | `unconfirmed` |
| The list does not move when a row is added | A decision that nothing moves | `unconfirmed`, no row of its own under Open Questions |

#### Scenario: The product manager accepts the result

- **WHEN** the product manager replies 「好，就這樣」 after seeing the screen
- **THEN** the copy and layout entries that request added become `confirmed`, the motion rows that were not played stay `unconfirmed`, and the shared Open Question row is updated to name only what remains

#### Scenario: The product manager moves on without comment

- **WHEN** the product manager's next message is a new request that says nothing about the previous result
- **THEN** the entries the previous request added stay `unconfirmed`


<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Planned features are built in build mode

When a request asks to build a feature that the Feature Registry already lists with status `planned`, the skill SHALL resolve `build` and SHALL NOT run the `feature-change` impact questions again. Before building it SHALL count the feature's path on the product as it is now and compare the result with the recorded tier, entry location, and depth. When they match, it SHALL build the feature, set the row to `active` with the date, and append a `DECISION_LOG.md` entry. When the count differs, it SHALL say what changed, and when a depth threshold or the top-level navigation limit is now crossed it SHALL present options and wait as it does when adding a feature. When the row's Notes name a change proposal, the feature SHALL be built as part of that change, and a request to build it outside the change SHALL get one question about which way to carry it out. The `planned` status SHALL be usable in a project without a spec folder, with no change name in Notes.

#### Scenario: A planned feature in a project without a spec folder

- **WHEN** the Feature Registry lists 「到價提醒」 as `planned` at 2 steps with no change name, the project has no spec folder, and the product manager asks to build it
- **THEN** the reply names `build`, the path is counted again as 2 steps, the feature is built, and the row becomes `active` with today's date

#### Scenario: The navigation changed since the feature was planned

- **WHEN** a secondary feature was planned at 3 steps and the recount on the current product gives 4 steps against a threshold of 3
- **THEN** the skill states the recorded and the counted steps, presents options, and changes no navigation before the product manager chooses


<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Controls that need missing data

When a requested control needs data the product does not have, the skill SHALL first use data the product already loads when that can serve. Otherwise it SHALL build the control and its states against sample data that is kept apart from product data, in the project's existing fixture location or one file whose name marks it as sample data, SHALL NOT add an endpoint, a store, persistence, or new application state (the sample list and a stand-in lookup stay inside the sample file), SHALL say in the reply what engineering has to supply, and SHALL add an Open Question owned by `engineering`. A control whose action cannot run even on sample data SHALL be built in its disabled state, and the reply SHALL say what it waits for. The skill SHALL NOT show a success that did not happen and SHALL NOT leave a control that looks usable and does nothing.

#### Scenario: A search field over data the product does not have

- **WHEN** the product manager asks for a field that searches all listed stocks and the product only holds the user's own watchlist
- **THEN** the field works against a sample list in a file marked as sample data, no endpoint or store is added, the reply says in one sentence that engineering has to supply the full stock list, and `DECISION_LOG.md` gains an Open Question with Owner `engineering`

#### Scenario: Existing data can serve

- **WHEN** the product manager asks for a field that filters the watchlist the product already loads
- **THEN** the field filters that list, no sample data file is added, and no Open Question for engineering is opened


<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Token changes while building

In `build`, `fix`, and the implementation step of `feature-change`, the skill SHALL treat sizes as tokens: a line or outline width other than a hairline, an indicator thickness, a fixed control or region height, an icon size, and the maximum content width recorded in the Density Profile. A 1px hairline for a divider or a control's outline, and a breakpoint in a media query, SHALL be allowed as literal values, and a breakpoint SHALL equal a window size class boundary recorded in the direction.

The skill SHALL add a component token that aliases an existing system token for the component it is building without asking, in the project's existing token file and naming, and SHALL NOT introduce a component tier in a project whose token system has two tiers. A value no system or reference token provides SHALL go through the `ds-governance` Token Gate before it is written. Changing the value of an existing system or reference token whose value the Token Plan records SHALL be handled as a direction change: the skill SHALL count where the token is used, state that count, ask, and log the answer before changing it. A request that names one screen or component SHALL be met by changing that screen's role assignment or component token, and SHALL NOT change a shared token.

#### Scenario: A request about one screen

- **WHEN** the product manager asks for larger text on the watchlist screen and its rows use `--md-sys-typescale-body-medium-size`, which eleven other rules also use
- **THEN** the watchlist rows are moved to a larger typescale role or their component token is changed, and the value of `--md-sys-typescale-body-medium-size` is unchanged

##### Example: which token change needs what

| The request needs | Affects | The skill does |
| --- | --- | --- |
| `--md-comp-alert-row-gap` aliasing an existing spacing token | The new component only | Adds it without asking |
| A new system color role for 「到價」 | Every later screen | Proposes it through the Token Gate and waits |
| `--md-sys-shape-corner-medium` from 12px to 16px | Every component that uses it | States the number of uses, asks, logs the answer, then changes it |
| A 3px selected indicator | The tabs | Uses a size token, not a literal `3px` |
| A 1px divider | One list | Writes `1px` |

#### Scenario: A shared token would have to change

- **WHEN** the product manager asks to round every card more and the Token Plan records the card corner step
- **THEN** the skill states how many components use that step, asks whether to change the recorded value, and changes it only after a yes that is logged in `DECISION_LOG.md`


<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Signature check on states without content

When a rendered state of a core-task screen holds none of the content a recorded signature element presents, such as an empty list, a loading state, or an error state, the skill SHALL report the Appears half of check V12 as not applicable and name the state, and SHALL still check that the signature element does not appear where the direction says it never appears. The reason the signature element is absent SHALL be stated inside the result sentence of the reply.

#### Scenario: An empty watchlist

- **WHEN** the signature element is the day's gain or loss as the largest figure, and `build` makes the screen's empty state, which has no holdings
- **THEN** V12 is reported as not applicable for the empty state, not as failed, and the reply says within the result that the figure is not shown because there are no holdings

<!-- @trace
source: tighten-uiux-director-build-rules
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/fonts.ts
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/.prettierrc
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/src/Page.tsx
  - uiux-director/scripts/reference-measure.mjs
  - uiux-director/references/typeface-plan.md
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Explainer.tsx
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Typeface plan in the design direction

The skill SHALL treat the typeface as part of decision 5, Type, and SHALL record a typeface plan in `DESIGN_DIRECTION.md` under Material Design 3 Token Plan › Typescale. The plan SHALL hold the brand role face, the plain role face, the figure face, the weights in use, the two font stacks as the values of `--md-sys-typescale-brand-font` and `--md-sys-typescale-plain-font`, the delivery (system faces only, or the files that ship with the measured size of each), and the license. Each face SHALL carry a reason that comes from brand evidence, the platform, the audience and task, or the design concept, in that order of precedence. The name and number of decision 5 SHALL NOT change.

Body and data text SHALL use a 黑體 or a 明體 face. A rounded, script, or display face SHALL appear only in the brand role. The plan SHALL list at most two families and one figure face. A license SHALL be recorded with the page it was read on in the current session, and a license that was not read at its source SHALL be recorded as `unverified`. A file size in the plan SHALL be a measured size.

When `discover` drafts candidate directions, each candidate SHALL name its faces with the reason.

#### Scenario: A direction is chosen with a system face and a figure face

- **WHEN** the product manager chooses a candidate whose body text uses the system 黑體 and whose figures use a Latin face placed first in the stack
- **THEN** `DESIGN_DIRECTION.md` › Typescale holds the seven rows of the typeface plan, with Delivery reading `system faces only` when no font file ships

##### Example: plan rows for a stock watchlist product

| Item | Recorded value |
| --- | --- |
| Brand role face | Songti TC for the lead figure label, reason: calm authority for older investors, source: brand guide page 4 |
| Plain role face | PingFang TC, reason: system face on the audience's main platform |
| Figure face | Helvetica Neue, tabular in the price list |
| Weights in use | 400 for text, 600 for the lead figure and titles |
| Font stacks | brand: `"Songti TC", "PMingLiU", serif`; plain: `"Helvetica Neue", "PingFang TC", "Microsoft JhengHei", sans-serif` |
| Delivery | `system faces only` |
| License | system faces, no license to record |

#### Scenario: A license was not read at its source

- **WHEN** a candidate names an openly licensed face and the agent did not open the license page in the session
- **THEN** the License row reads `unverified` and no license name is stated as fact

#### Scenario: A display face is proposed for body text

- **WHEN** a candidate's reasoning leads to a rounded or script face for body or data text
- **THEN** the skill keeps that face to the brand role and sets body and data text in a 黑體 or 明體 face


<!-- @trace
source: add-uiux-director-typeface-plan-and-reference-study
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/typeface-plan.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/build-rules.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/bun.lock
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Typeface shown honestly on the comparison page

The direction comparison page SHALL NOT load a font from the network. It SHALL show a face for real only when the computer that opens the page has it installed, or when its files are in the project under `product-design/fonts/` and the page loads them with `@font-face` from that relative path. Each candidate SHALL mark the faces it intends, and each font stack SHALL list the intended faces first and name the Chinese fallback faces. For each candidate, the page's script SHALL check, when the page is opened, whether the computer has each intended face, and SHALL write under the candidate either that the intended faces are the ones shown, or which intended face is missing and which face in the stack is shown in its place. The script SHALL also report an intended name that is not in the candidate's stacks and an intended face that sits behind another available face in its stack. The script SHALL decide availability by measuring rendered text in the named face against the generic families and SHALL NOT rely on `document.fonts.check()`.

The skill SHALL NOT download a font or add a font file to the project without asking the product manager, and the question SHALL state the file size and the license. When a candidate's point is its kind of typeface and the intended face is missing, the skill SHALL place a face of the same kind that the computer has next in the stack before showing the page. When the demo showed a substitute face, choosing that direction SHALL leave the face `unconfirmed`.

#### Scenario: The intended face is not installed

- **WHEN** a candidate's brand stack is `"Noto Serif TC", "Songti TC", serif`, and the page is opened on a computer that has Songti TC and does not have Noto Serif TC
- **THEN** the line under that candidate says the intended 「Noto Serif TC」 is not on this computer and that 「Songti TC」 is shown

##### Example: the line written under a candidate

| Brand stack | Marked as intended | On this computer | Line under the candidate |
| --- | --- | --- | --- |
| `"Songti TC", serif` | Songti TC | Songti TC installed | States that the computer has the intended 「Songti TC」 and that it is the face shown |
| `"Noto Serif TC", "Songti TC", serif` | Noto Serif TC | Only Songti TC installed | States that the intended 「Noto Serif TC」 is missing and 「Songti TC」 is shown in its place |
| `"Noto Serif TC", serif` | Noto Serif TC | Not installed | States that the intended 「Noto Serif TC」 is missing and the system default face is shown |
| `"Brand Serif", serif` with `@font-face` from `product-design/fonts/` | Brand Serif | File present | States that the computer has the intended 「Brand Serif」 and that it is the face shown |
| `"PingFang TC", "Songti TC", serif` | Songti TC | Both installed | States that the intended 「Songti TC」 sits behind 「PingFang TC」 and that 「PingFang TC」 is shown |

#### Scenario: The product manager is asked before a font is downloaded

- **WHEN** a candidate depends on an openly licensed face that is neither installed nor in `product-design/fonts/`
- **THEN** the skill asks before downloading, states the size and the license in the question, and builds the page with a same-kind substitute when the product manager declines

#### Scenario: The chosen direction was shown in a substitute face

- **WHEN** the product manager chooses a direction whose demo showed Songti TC in place of the intended Noto Serif TC
- **THEN** the brand role face in the typeface plan is recorded as `unconfirmed` with an Open Question


<!-- @trace
source: add-uiux-director-typeface-plan-and-reference-study
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/typeface-plan.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/build-rules.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/bun.lock
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Typeface in build and review

In `build` and `fix`, text SHALL take its family from `--md-sys-typescale-brand-font` or `--md-sys-typescale-plain-font`, or from the existing tokens mapped to them, and SHALL use only the weights the typeface plan lists. The skill SHALL NOT add a font file, a font package, or a link to a font service without asking the product manager first, with the size and the license stated. When the direction records no typeface plan, the skill SHALL use the faces the product already uses, SHALL NOT invent a plan, and SHALL NOT add a font.

The craft checklist SHALL include a check V14, Typeface, appended after V13 without renumbering V1 through V13. V14 SHALL pass when the rendered screen shows the recorded face or the fallback the plan names for the platform, every weight on screen is one the plan lists and none is synthesized by the browser, and figures use the recorded figure face and are tabular where the plan says so. V14 SHALL be not applicable when the direction records no typeface plan, and the skill SHALL say so in one sentence. In `review`, a V14 failure SHALL be a P2 finding, or P1 when text on a core-task screen cannot be read as a result. A product that uses system faces with no recorded plan SHALL NOT be a finding.

#### Scenario: A build would need a font the project does not have

- **WHEN** `build` makes a screen whose direction records a loaded brand face and the font file is not in the project
- **THEN** the skill asks before adding the file, stating its size and license, and does not add it silently

#### Scenario: A weight outside the plan

- **WHEN** a screen sets a title in weight 700 and the typeface plan lists weights 400 and 600
- **THEN** V14 fails for that screen, and in `build` the title is changed to a listed weight or the plan change is asked about

#### Scenario: No typeface plan is recorded

- **WHEN** `build` runs in a project whose `DESIGN_DIRECTION.md` has no typeface plan
- **THEN** V14 is reported as not applicable in one sentence, no plan is written in order to check it, and no font is added


<!-- @trace
source: add-uiux-director-typeface-plan-and-reference-study
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/typeface-plan.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/build-rules.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/bun.lock
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Reference study of liked references

For a reference the product manager likes, the skill SHALL start from what the product manager said they like and SHALL record two to four readings that could produce it, each a count or a ratio, from this set: composition, type contrast, typeface, spacing rhythm, density, color proportion, shape and surface, alignment, and motion on a live product. Each reading SHALL carry a source label: `measured (live page)`, `measured (screenshot)`, or `estimated`. An `estimated` reading SHALL be written as a count or a ratio and SHALL NOT state a pixel value.

The skill SHALL turn each reading into a move for this product by carrying the relation and not the reference's absolute values. A reading that works against the recorded audience SHALL NOT be borrowed, and the skill SHALL say so to the product manager with the reason. The skill SHALL NOT borrow identity: the logo, the signature hues, the illustration style, the product name, or distinctive wording. The skill SHALL tell the product manager what it found in two or three sentences before drafting candidates, and SHALL record the readings in `PRODUCT_BRIEF.md` › PM References › Reference Study after the product manager agrees or corrects them. A candidate that carries a reading's relation only in part SHALL say so, with the reason, in its reference entry. The skill SHALL study at most three references in depth.

#### Scenario: The product manager likes a reference for being clean

- **WHEN** the product manager supplies a PNG screenshot of an app and says 「我喜歡它很乾淨」
- **THEN** the skill runs the measurement script, tells the product manager in two or three sentences which readings produce the clean look, and after the product manager agrees records two to four readings labeled `measured (screenshot)` under Reference Study

##### Example: readings and the moves they become

| Reading | Value on the reference | Source | Move for this product |
| --- | --- | --- | --- |
| Color proportion | One hue group on 2% of the area | `measured (screenshot)` | One accent role, used only on the primary action |
| Type contrast | Three text sizes; the lead is 3 times the body | `measured (screenshot)` | Keep the 3:1 ratio at this audience's 18px body size |
| Spacing rhythm | Sections 4 times further apart than rows | `measured (screenshot)` | Section gap four times the row gap on the existing spacing scale |

#### Scenario: The reference is only an image in the conversation

- **WHEN** the reference is an image the agent can see and cannot open as a file
- **THEN** the readings are labeled `estimated`, are written as counts and ratios, and state no pixel values

#### Scenario: A reading conflicts with the audience

- **WHEN** the reference sets body text at 13px and the product brief records readers aged 55 and older
- **THEN** the skill does not carry the 13px size, records it under Not borrow, and tells the product manager the reason


<!-- @trace
source: add-uiux-director-typeface-plan-and-reference-study
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/typeface-plan.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/build-rules.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/bun.lock
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Reference measurement script

The skill SHALL ship `scripts/reference-measure.mjs`, which reads a PNG screenshot using Node built-in modules only and reports: the image size and the scale with how the scale was decided; the share of the area taken by the most common colors; the totals for neutral, tinted neutral, and chromatic area and the hue groups; the content bands from top to bottom with the gap after each; the repeated gap sizes and band heights; and the left edges at which bands start. It SHALL accept `--scale`, `--region <x,y,w,h>`, and `--json`. It SHALL NOT count the sides of a container, a flat filled block, or a hairline as a content band.

When the file is not a PNG it can decode, the script SHALL exit with code 2 and a message that says how to convert the file. When the scale cannot be matched from the image width, the script SHALL report the scale as assumed and say so in its notes. The script SHALL have tests that run with `node --test`.

#### Scenario: A phone screenshot at a known size

- **WHEN** the script reads a 780 by 1688 pixel PNG
- **THEN** it reports a scale of 2 marked as matched, a point width of 390, and band and gap values in points

##### Example: scale resolution

| Image width × height | `--scale` | Reported scale | Source |
| --- | --- | --- | --- |
| 780 × 1688 | not given | 2 | `matched` |
| 1170 × 2532 | not given | 3 | `matched` |
| 1000 × 700 | not given | 1 | `assumed` |
| 1000 × 700 | 2 | 2 | `given` |

#### Scenario: A file the script cannot decode

- **WHEN** the script is given a JPEG file
- **THEN** it exits with code 2 and its message names the reason and a way to convert the file to PNG

#### Scenario: A card with a filled button

- **WHEN** the screenshot shows a card whose sides run the height of the card and a button with a flat fill and a text label
- **THEN** the card's sides and the button's fill are not reported as bands, and the button's label is reported as one band

<!-- @trace
source: add-uiux-director-typeface-plan-and-reference-study
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/typeface-plan.md
  - uiux-director/references/md3-token-method.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/design-direction.md
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/build-rules.md
  - uiux-director/scripts/reference-measure.mjs
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - uiux-director/references/motion-design.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/direction-comparison.template.html
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - uiux-director/references/proactive-use.md
  - anti-ai-style-explainer/bun.lock
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
-->

---
### Requirement: Design conventions document

The skill SHALL keep the product's own rules for repeated design choices in `product-design/DESIGN_CONVENTIONS.md`, created from the skill's template the first time a convention is recorded. The document SHALL hold six sections, Layout, Wording, Color Use, Type Use, Components And Patterns, and States And Feedback, each a table with one row per convention, followed by a Retired section. Each row SHALL carry an ID made of its section's prefix (`LAY-`, `WORD-`, `COL-`, `TYPE-`, `COMP-`, `STATE-`) and a number that is never reused, the convention in one sentence, an example screen, the screens the product manager excepted, the source, the confirmation, and the date it was recorded.

A section SHALL hold at most twelve active rows. Before adding a thirteenth, the skill SHALL merge two rows that say the same thing, move one to the token, shared component, or direction decision that can hold it, or retire one that no screen follows. A retired row SHALL move to the Retired section with the date and the reason and SHALL NOT be deleted. A choice that changes how the whole product looks SHALL be recorded as a direction decision in `DESIGN_DIRECTION.md` and SHALL NOT be recorded as a convention.

#### Scenario: The first convention creates the document

- **WHEN** a convention is recorded in a project whose `product-design/` folder has no `DESIGN_CONVENTIONS.md`
- **THEN** the file is created from the template with the six sections and the Retired section, and the convention is the first row of its section with the ID ending in `-1`

#### Scenario: A full section is tidied before it grows

- **WHEN** the Wording section holds twelve active rows and a new wording convention is to be recorded
- **THEN** one existing row is merged, moved, or retired first, the Wording section still holds at most twelve active rows, and any retired row appears under Retired with a date and a reason

##### Example: row shape

| ID | Convention | Example | Exceptions | Source | Confirmation | Since |
| --- | --- | --- | --- | --- | --- | --- |
| WORD-1 | 按鈕用動詞開頭，四個字以內 | 新增股票面板 | — | PM 在對話中說的，2026-12-08 | confirmed | 2026-12-08 |
| LAY-1 | 主要操作固定在畫面底部，一個區域只有一個 | 自選股首頁 | 設定 | 自選股首頁、新增股票面板，2026-12-08 | unconfirmed | 2026-12-08 |


<!-- @trace
source: add-uiux-director-project-memory
updated: 2026-12-08
code:
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/companion-skills.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/bun.lock
  - uiux-director/references/build-rules.md
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/assets/EXPERIENCE_MAP.template.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Conventions learned from the conversation

The skill SHALL record a convention when one of the following happens, and SHALL NOT wait to be asked.

- When the product manager states a rule that applies beyond the screen at hand, the skill SHALL record it in the product manager's words as `confirmed` and SHALL say in one sentence of the reply which convention was recorded.
- When the product manager corrects a result and the same situation will occur on other screens, the skill SHALL record the correction as an `unconfirmed` convention and SHALL say in one sentence that later screens will follow it unless the product manager limits it to this screen.
- When the agent makes, on a second screen or for a second element of the same kind, the same choice it made earlier, the skill SHALL record that choice once as an `unconfirmed` convention whose source names both screens, and SHALL NOT record it again for each screen.
- When the product manager explicitly accepts a screen, the conventions first recorded from that screen that the rendered screen shows SHALL become `confirmed`.
- When the designer's answer in a designer check is a rule, the skill SHALL record it as `confirmed (designer)`. When `fix` resolves a selected finding at a layer shared by several screens, the skill SHALL record the resulting rule as `confirmed` with the finding ID as its source.

An `unconfirmed` convention SHALL NOT have a row under Open Questions: its Confirmation value is the record. The sentence that states a convention SHALL NOT be rewritten to say something else: when the rule changes, the skill SHALL retire the row with the new row's ID as the reason and SHALL write the new rule as a new row under the next number. Recording or replacing a convention SHALL NOT change screens outside the request; the screens known to do it another way SHALL be named in one row under Open Questions owned by the product manager, and the reply's sentence SHALL give their count.

A correction that applies to one screen only SHALL be recorded in that screen's entry and SHALL NOT become a convention. When `review` runs in a project that has no `DESIGN_CONVENTIONS.md`, the skill SHALL record at most eight practices that the product already follows on two or more core-task screens as `unconfirmed` conventions whose source names the review and the screens.

#### Scenario: The product manager states a rule

- **WHEN** the product manager writes 「以後按鈕都用動詞開頭」 during `build`
- **THEN** the Wording section gains a `confirmed` row in those words, and the reply says in one sentence that it was recorded as a convention and that later screens follow it

#### Scenario: A correction that will come up again

- **WHEN** the product manager writes 「這個空狀態太囉嗦，一句話就好」 about one screen and the product has other screens with empty states
- **THEN** the screen is changed, the States And Feedback section gains an `unconfirmed` row, and the reply says in one sentence that later screens will do the same unless the product manager says it is only for this screen

#### Scenario: A correction replaces a convention

- **WHEN** `STATE-1` is `unconfirmed` as an empty state of a bold line and a sentence, two screens follow it, and the product manager says about a third screen that one sentence is enough
- **THEN** the third screen is changed, `STATE-1` moves to Retired with `STATE-2` named in its reason, `STATE-2` is added as `unconfirmed`, the two earlier screens are not changed, and one row under Open Questions names them and asks whether to change them too

#### Scenario: A correction for one screen only

- **WHEN** the product manager writes 「這一頁的標題改成『我的清單』」
- **THEN** the title is changed and recorded in that screen's entry, and `DESIGN_CONVENTIONS.md` gains no row

#### Scenario: The agent repeats its own choice

- **WHEN** `build` places the primary action at the bottom of a second screen, as it did on an earlier screen, and no convention covers it
- **THEN** the Layout section gains one `unconfirmed` row whose source names both screens, and neither screen's entry records the placement separately

#### Scenario: First review of an existing product

- **WHEN** `review` runs in a product with twelve screens and no `DESIGN_CONVENTIONS.md`
- **THEN** `DESIGN_CONVENTIONS.md` is created with at most eight `unconfirmed` rows, each naming at least two screens where the practice shows

##### Example: confirmation by source

| What happened | Recorded as | Reply |
| --- | --- | --- |
| PM: 「金額一律顯示到小數點後兩位」 | `confirmed`, Wording | One sentence naming the convention |
| PM: 「這個表格太擠」 on a screen, and the product has four tables | `unconfirmed`, Layout | One sentence: later tables follow it unless told otherwise |
| PM: 「這一頁的按鈕改成藍色」 | The screen's own entry, no convention | No convention sentence |
| The agent writes a second empty state in the same pattern as the first | `unconfirmed`, States And Feedback | No sentence, and no row under Open Questions |
| Designer: 「卡片之間一律用 12 的間距」 | `confirmed (designer)`, Layout | Recorded with the designer check |


<!-- @trace
source: add-uiux-director-project-memory
updated: 2026-12-08
code:
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/companion-skills.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/bun.lock
  - uiux-director/references/build-rules.md
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/assets/EXPERIENCE_MAP.template.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Deciding with conventions

When the documents leave a choice about what users see open, the skill SHALL decide it from the first of these that speaks to it: a `confirmed` entry about that screen or element, a recorded convention, the recorded design principles in their order, and then the audience and the design evidence. A `confirmed` convention SHALL be treated as a confirmed entry. An `unconfirmed` convention SHALL be followed for consistency, SHALL give way to a confirmed entry or a design principle that disagrees with it, and SHALL then be retired with what it gave way to as the reason.

A choice that follows a recorded convention SHALL NOT be recorded again in the screen's entry and SHALL NOT open a row under Open Questions. When the reply describes a choice that a convention decided, that sentence SHALL name the convention's ID; conventions that decided details the reply does not describe SHALL NOT be listed. Wording or placement that a document recorded before a `confirmed` convention existed, and that the record does not attribute to the product manager, SHALL follow the convention when it is built, and the reply SHALL say what changed; what is already built SHALL be left as it is.

When a request goes against a `confirmed` convention, the skill SHALL do what was asked, SHALL say in one sentence within the director advice limit which convention it differs from, and SHALL ask whether this is an exception for this screen or a change of the rule. Without an answer, the skill SHALL record the screen's entry as `confirmed` and add the screen to the convention's Exceptions. When the product manager says it is the new rule, the skill SHALL retire the row and record the new rule as a `confirmed` row. When a convention reaches three exceptions, the skill SHALL ask once whether it is still the rule. A request that goes against a `confirmed (designer)` convention SHALL follow the rule for designer-confirmed entries.

#### Scenario: A later session follows the conventions

- **WHEN** a new session runs `build` for a new screen in a project whose `DESIGN_CONVENTIONS.md` holds a wording convention for buttons and a layout convention for the primary action
- **THEN** the new screen follows both without the product manager repeating them, a sentence of the reply that describes the button or the primary action names its convention ID, and `DECISION_LOG.md` gains no Open Question about button wording or the primary action's place

#### Scenario: A request that departs from a convention

- **WHEN** `LAY-1` is `confirmed` as 「主要操作固定在畫面底部」 and the product manager asks for the settings screen's save button at the top
- **THEN** the button is placed at the top, the reply says in one sentence that this differs from `LAY-1` and asks whether it is an exception or the new rule, and after no answer the settings screen is listed under the Exceptions of `LAY-1`

#### Scenario: A convention with three exceptions

- **WHEN** `LAY-1` already lists 設定 and 匯出 under Exceptions and the product manager asks for the button on a third screen, 個人資料, to go at the top
- **THEN** 個人資料 is added to the Exceptions of `LAY-1` and the reply asks once whether `LAY-1` is still the rule

#### Scenario: An unconfirmed convention against a principle

- **WHEN** an `unconfirmed` convention says empty states show an illustration and a confirmed design principle says content comes before decoration
- **THEN** the screen follows the principle and the convention row moves to Retired with the principle named in its reason


<!-- @trace
source: add-uiux-director-project-memory
updated: 2026-12-08
code:
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/companion-skills.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/bun.lock
  - uiux-director/references/build-rules.md
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/assets/EXPERIENCE_MAP.template.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Bounded decision log

Each entry the skill appends to `DECISION_LOG.md` SHALL state in one sentence what changed, naming the document and the heading that now hold the content, and in one sentence why, written to fit in about 300 characters. The content itself, such as copy, sizes, states, and token names, SHALL be written in the file that owns it and SHALL NOT be repeated in the entry, and the entry SHALL NOT list what was left unchanged or how the result was checked.

The unconfirmed entries one request adds SHALL share one row under Open Questions that names the screen, how many entries wait, and the documents and headings that hold them, and SHALL NOT repeat what the entries say.

When the Entries section holds more than 30 entries, the skill SHALL move the oldest entries to `product-design/log/<YYYY>.md`, by the year of each entry's date, so that the newest 20 remain. When Resolved Questions holds more than 20 rows, the skill SHALL move the oldest to the same yearly files so that the newest 10 remain. A moved entry SHALL keep its text unchanged, and no entry SHALL be rewritten, summarized, or deleted. `DECISION_LOG.md` SHALL keep a line under each of the two headings that names the yearly files and how many rows each holds.

When the rows under Open Questions owned by the product manager and the `unconfirmed` conventions number eight or more together, the skill SHALL offer once per session, in one sentence after the result, to go through them in one pass. When other offers are due in the same reply, this offer SHALL be made before the ones that propose further work (a designer check for waiting screens, a first review, drafting design principles). After a yes it SHALL list them numbered in one message, the `unconfirmed` conventions first, each by its sentence, then every such row with what the agent currently does about it; SHALL mark the conventions and entries the product manager answers `confirmed`; and SHALL move the answered rows to Resolved Questions. Before listing, a row whose entry no longer exists SHALL be moved to Resolved Questions with the answer `no longer applies` and the reason.

#### Scenario: An entry points to the document instead of repeating it

- **WHEN** `build` makes an empty state with new copy and two motion rows
- **THEN** the `DECISION_LOG.md` entry names the screen and the documents and headings changed and gives the reason in one sentence, and the copy and the motion values appear only in `EXPERIENCE_MAP.md` and `DESIGN_DIRECTION.md`

##### Example: one entry

| Date | Mode | Change | Reason | Confirmed by |
| --- | --- | --- | --- | --- |
| 2026-12-08 | build | 自選股首頁新增空狀態：`EXPERIENCE_MAP.md` › Screens And States › 自選股；`DESIGN_DIRECTION.md` › Motion 兩列 | PM 要求沒有自選股時也要有畫面 | PM in the conversation (the screen); unconfirmed (copy, motion) |

#### Scenario: Old entries move out when the log passes its limit

- **WHEN** the Entries section holds 31 entries, 5 dated 2025 and 26 dated 2026
- **THEN** the 11 oldest are moved, `product-design/log/2025.md` holds 5 and `product-design/log/2026.md` holds 6 with their text unchanged, `DECISION_LOG.md` keeps the newest 20, and the line under the Entries heading names both files with those counts

#### Scenario: Open questions are offered in one pass

- **WHEN** a `build` reply is due in a project whose Open Questions holds six rows owned by the product manager and whose `DESIGN_CONVENTIONS.md` holds three `unconfirmed` rows
- **THEN** the reply ends with one sentence offering to go through the nine in one pass, and the offer is not repeated in that session

#### Scenario: The pass is offered before a first review

- **WHEN** a `build` reply is due in a project where eighteen things wait for the product manager and the build has just added the fifth screen with no review recorded
- **THEN** the reply offers the one pass and does not offer the review, which is left for a later reply

#### Scenario: A planned label gives way to a later convention

- **WHEN** the Feature Registry records a planned feature's entry as 「紀錄」 without saying who chose the word, `WORD-1` is `confirmed` as buttons starting with a verb, and `build` makes that feature
- **THEN** the entry is built as 「看紀錄」, the Result says the label changed and names `WORD-1`, and the entries already built on that bar are not changed

#### Scenario: The pass lists conventions first

- **WHEN** the product manager accepts the offer in that project
- **THEN** one message lists nine numbered lines, the three conventions first and each by its sentence, and after the answer 「都可以」 the three conventions read `confirmed` and the six rows are under Resolved Questions

#### Scenario: A question about a screen that was removed

- **WHEN** the pass is prepared and one row names a screen that the Feature Registry marks `removed`
- **THEN** that row is moved to Resolved Questions with the answer `no longer applies` and the reason, and it is not listed for the product manager


<!-- @trace
source: add-uiux-director-project-memory
updated: 2026-12-08
code:
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/companion-skills.md
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/bun.lock
  - uiux-director/references/build-rules.md
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/package.json
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/assets/EXPERIENCE_MAP.template.md
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Reading the documents by need

Before UI work in any mode, the skill SHALL read five core documents: `PRODUCT_BRIEF.md`, `DESIGN_DIRECTION.md`, `DESIGN_CONVENTIONS.md`, `EXPERIENCE_MAP.md`, and `DECISION_LOG.md`. It SHALL read the other files in `product-design/` only when the work needs them: the yearly files in `log/` when someone asks why or when something was decided or when a current entry appears to contradict an earlier decision; the latest report in `reviews/` in `review`, `fix`, `designer-check`, and `handoff`; the latest page in `designer-checks/` in `designer-check` and `handoff`; a page in `handoffs/` only when someone asks what a person was told when they joined or took over; `PERSONAS.md` for a persona walkthrough; `direction-comparison.html` and `color-system.html` when the direction or the colors change; and the screenshots in `references/` for a reference study.

#### Scenario: A build does not read the history

- **WHEN** `build` runs in a project that holds the five core documents, three review reports, and two yearly log files
- **THEN** the session reads the five core documents and does not read the review reports or the yearly log files

#### Scenario: A question about why

- **WHEN** the product manager asks 「為什麼當初選綠色表示上漲？」 and `DECISION_LOG.md` no longer holds that entry
- **THEN** the session reads the yearly files in `product-design/log/` and answers from the entry it finds, with its date

#### Scenario: A handoff reads the latest review and designer check

- **WHEN** `handoff` runs in a project that holds the five core documents, two review reports, and one designer check page
- **THEN** the session reads the five core documents, the later of the two review reports, and the designer check page, and does not read the earlier report


<!-- @trace
source: reduce-uiux-director-reading-load
updated: 2026-12-08
code:
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/Explainer.tsx
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/package.json
  - uiux-director/references/reading-list.md
  - uiux-director/scripts/reading-list.mjs
  - anti-ai-style-explainer/src/Page.tsx
tests:
  - uiux-director/scripts/test_skill_consistency.test.mjs
  - uiux-director/scripts/test_reading_list.test.mjs
-->

---
### Requirement: Project memory status script

The skill SHALL ship `scripts/project-memory.mjs`, runnable with Node and no installation or network access, with commands that take the target project's root.

`status` SHALL report the size in characters of each core document and their total; the number of entries, open questions by owner, and resolved questions in `DECISION_LOG.md`, with the yearly files and their counts; for the newest ten entries, their average length in characters and how many exceed 400 characters, where an entry's length is that of its Change and Reason cells, or of the whole item when the log is written as bullets; the number of active, unconfirmed, and retired conventions and the active count per section; how many decisions wait for the product manager, as the sum of their open questions and the unconfirmed conventions; the number of non-merge commits outside `product-design/` since the documents last changed and that date, or that the check was skipped and why; for `AGENTS.md` and `CLAUDE.md` at the project root, whether the file is absent, has no block, holds a setup block, holds a full block that is current, outdated, or newer than the skill's, or holds markers that are not one pair, and for `CLAUDE.md` whether it imports `AGENTS.md` through a line reading `@AGENTS.md` or `@./AGENTS.md`; and the list of what is due. It SHALL list `write-block` as due when `DECISION_LOG.md` holds no `Instruction block: declined` line and any of these holds: `AGENTS.md` is absent, has no block, or holds a setup block; `CLAUDE.md` is absent or holds a setup block; `CLAUDE.md` has no block and does not import `AGENTS.md`. It SHALL read a log whose decisions are bullets instead of table rows and report that shape. `--json` SHALL print the same as JSON.

`rotate` SHALL carry out the move the Bounded decision log requirement describes. It SHALL verify before writing that the rows kept and the rows moved add up to the rows before and that each moved line appears unchanged in its yearly file; when that fails it SHALL write nothing and exit with code 2. When no limit is passed it SHALL write nothing and say so. `--dry-run` SHALL report what would move and write nothing.

`refresh-block` SHALL replace, in each root instruction file that holds a full block whose version is lower than the skill's or absent, the text between and including the two markers with the skill's current block, and SHALL change nothing outside the markers. It SHALL NOT create a file, add a block to a file that has none, replace a setup block, replace a block whose version is higher, or touch a file whose markers are not one pair.

The script SHALL write only `product-design/DECISION_LOG.md`, files in `product-design/log/`, and root instruction files that already hold a block; `write-block` alone SHALL also create a root instruction file or add a block to one that has none, as the Write-block command requirement describes. Every command except `write-block` SHALL exit with code 1 when `product-design/DECISION_LOG.md` is missing, and every command SHALL exit with code 1 when the arguments are wrong.

#### Scenario: Status names what is due

- **WHEN** `status` runs on a project with 34 entries, 9 open questions owned by the product manager, and a `CLAUDE.md` whose block has no version line
- **THEN** the output lists the three counts, reports `CLAUDE.md` as outdated, and lists `rotate`, `confirm-open-questions`, and `refresh-block` as due

##### Example: what is due

| Condition | Due value |
| --- | --- |
| 31 entries | `rotate` |
| 30 entries, 21 resolved questions | `rotate` |
| 30 entries, 20 resolved questions | (not due) |
| 8 open questions owned by the product manager | `confirm-open-questions` |
| 7 owned by the product manager, 5 by engineering | (not due) |
| 5 open questions owned by the product manager, 3 unconfirmed conventions | `confirm-open-questions` |
| 4 open questions owned by the product manager, 3 unconfirmed conventions | (not due) |
| 12 active rows under Wording | `conventions-full:Wording` |
| 10 commits since the documents changed | `documents-behind` |
| Core documents total 60,001 characters | `core-size` |
| `AGENTS.md` absent, `CLAUDE.md` holds a current block | `write-block` |
| `AGENTS.md` holds a current block, `CLAUDE.md` holds the line `@AGENTS.md` and no block | (not due) |
| `AGENTS.md` holds a current block, `CLAUDE.md` holds project instructions, no block, and no import | `write-block` |
| `AGENTS.md` absent and `DECISION_LOG.md` holds `Instruction block: declined 2026-12-01` | (not due) |

#### Scenario: Rotation keeps every line

- **WHEN** `rotate` runs on a log with 31 table-row entries, 5 dated 2025 and 26 dated 2026
- **THEN** `DECISION_LOG.md` holds the newest 20, `log/2025.md` holds 5 and `log/2026.md` holds 6, each moved line is identical to its original, and the exit code is 0

#### Scenario: Rotation of a log written as bullets

- **WHEN** `rotate` runs on a log whose 32 decisions are top-level bullets, one of them with two indented continuation lines
- **THEN** the 12 oldest bullets move with their continuation lines, and `status` afterwards reports 20 entries in the `bullets` shape

#### Scenario: Nothing to rotate

- **WHEN** `rotate` runs on a log with 30 entries and 20 resolved questions
- **THEN** no file is written, the output says there is nothing to rotate, and the exit code is 0

#### Scenario: An outdated block is replaced and the rest of the file is kept

- **WHEN** `refresh-block` runs on a project whose `CLAUDE.md` holds project instructions before and after a full block without a version line
- **THEN** the text between the markers equals the skill's current block, the instructions before and after are unchanged byte for byte, and a second run changes nothing

#### Scenario: A newer block is left alone

- **WHEN** `refresh-block` runs on a project whose `AGENTS.md` block carries a version higher than the skill's
- **THEN** `AGENTS.md` is unchanged and the output reports the block as newer

#### Scenario: No decision log

- **WHEN** any command other than `write-block` runs on a folder without `product-design/DECISION_LOG.md`
- **THEN** nothing is written, the error names the missing file, and the exit code is 1

#### Scenario: Status reports entries that run long

- **WHEN** `status` runs on a log with 12 table-row entries whose newest ten have Change and Reason cells of 450 characters together in three rows and 200 in the other seven
- **THEN** the output reports an average of 275 characters and 3 entries over 400 for the newest ten, and the list of what is due gains nothing from it


<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Team and decision areas

`DECISION_LOG.md` SHALL hold a Team section, after its header lines and before the entries, with one row per person: who they are, their role, the areas they decide, the date they joined, and the date they left when they have. The areas SHALL be `product` (audience, purpose, features, and flows), `design` (the look and feel: the direction and the conventions), and `engineering` (technical constraints, where data comes from, and logic). A person MAY decide more than one area. Without another statement from the person, a product manager SHALL decide `product`, and `design` as well when the team has no designer; a designer SHALL decide `design`; an engineer SHALL decide `engineering`; a person who does everything SHALL decide all three; and any other role SHALL decide none. The section SHALL NOT record an email address. A person who leaves SHALL keep their row with the date they left.

In a project whose `DECISION_LOG.md` has no Team section, the skill SHALL treat the person in the conversation as deciding `product` and SHALL add the section the first time a role is recorded.

#### Scenario: A solo builder decides every area

- **WHEN** the person answers the role question with 「都自己來」
- **THEN** the Team section gains one row for them with Decides `product, design, engineering`, and their confirmations in all three areas are recorded as `confirmed`

#### Scenario: A project from before the Team section

- **WHEN** `build` runs in a project whose `DECISION_LOG.md` has a `Designer: none` line and no Team section, and the person does not say who they are
- **THEN** the request is carried out as for a person who decides `product`, in plain language

##### Example: default areas by role

| Role the person gives | `Designer:` line | Decides |
| --- | --- | --- |
| PM | `none` | `product, design` |
| PM | `Amy` | `product` |
| designer | any | `design` |
| engineer | any | `engineering` |
| 都自己來 | any | `product, design, engineering` |
| 行銷 | any | — |


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Knowing who is in the conversation

The skill SHALL resolve who is in the conversation from the first of these that applies: what the person says about their role in this conversation; the Team row whose name, or the git user name written in parentheses after it, equals the git user name configured for the project, compared without regard to case (when no git user name is configured, the only row of a team of one); otherwise the person is unknown. The skill SHALL ask an unknown person once what they are mainly responsible for in the product, offering product, design, engineering, and all of them, and SHALL record the answer in the Team section so that the person is not asked again. When the name the person gives differs from the git user name and the git user name is theirs, the row SHALL hold the git user name in parentheses after the name; when the git user name is another person's name or another current row already holds it, the row SHALL NOT hold it. A row whose leaving date is filled in SHALL match nobody. When the answer shows that a request this session recorded as `confirmed` lies outside the person's areas, the skill SHALL correct those records to `unconfirmed` in place and open the question for the area's decider.

In `discover` the role question SHALL be asked with the document language question, before any other question. In every other mode the skill SHALL carry out the request first and ask after the result, as the one question of that reply. The first-touch question SHALL be asked alone, and the role question SHALL follow in the next reply. When the role question and the offer to go through open questions in one pass are both due, the role question SHALL come first, and that offer SHALL be made only to a person who decides `product`. When the host cannot ask or the person does not answer, the skill SHALL treat the person as deciding `product` and SHALL record nothing.

#### Scenario: Role is confirmed at the start of discover

- **WHEN** `discover` starts in a project with no `product-design/` folder
- **THEN** the first message asks the document language and what the person is mainly responsible for, and no interview question comes before both are answered

#### Scenario: A known person is not asked

- **WHEN** a session starts in a project whose Team section holds a row for `Harry` and the git user name is `Harry`
- **THEN** the skill uses that row's areas and asks no role question

#### Scenario: An unknown person in build

- **WHEN** `build` is requested by a person no Team row matches and who has not said who they are
- **THEN** the screen is made first, and the reply ends with the role question as its one question

#### Scenario: A name that differs from the git user name

- **WHEN** a person answers the role question with 「我是 PM，叫我 Harry」 and the git user name is `harrychuang`
- **THEN** the Team row reads `Harry (harrychuang)`, and a later session with the same git user name asks no role question

#### Scenario: A shared machine

- **WHEN** a person answers the role question with 「工程，我是 Ray」 and the git user name is `Harry Chuang`
- **THEN** the Team row reads `Ray` without the git user name, and a later session with git user name `Harry Chuang` is not taken for Ray

#### Scenario: Someone who left is not recognized

- **WHEN** the Team row that matches the git user name has its leaving date filled in
- **THEN** the person is treated as unknown and is asked the role question after the result

#### Scenario: What the person says wins over the recorded row

- **WHEN** the Team row for the git user says `PM` and the person writes 「這次我幫設計師 Amy 轉達她的決定」
- **THEN** the decisions in that message are recorded as the designer's, relayed by the product manager


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Status reports the team and the person

The `status` command of `scripts/project-memory.mjs` SHALL report the Team section: whether it exists, how many people it lists who have not left, and who decides each of `product`, `design`, and `engineering`. It SHALL report the person at the keyboard: the configured git user name, whether a Team row matches it, and that row's name, role, and areas. When more than one current row matches, the person SHALL be reported as not known, with the rows that match. It SHALL list `ask-role` as due, after every other due value, when no single row matches. It SHALL NOT write the Team section.

#### Scenario: A known person

- **WHEN** `status` runs with git user name `Tester` on a project whose Team section lists `Tester` as PM deciding `product` and `Amy` as designer deciding `design`
- **THEN** it reports two people, `Tester` under `product` and `Amy` under `design`, the person as known with role `PM`, and `ask-role` is not due

#### Scenario: An unknown person

- **WHEN** `status` runs on a project whose `DECISION_LOG.md` has no Team section
- **THEN** it reports that there is no Team section, the person as not known, and `ask-role` as due

##### Example: who is recognized

| Team rows (Who, Until) | Git user name | Known | `ask-role` |
| --- | --- | --- | --- |
| `Tester`, — | `Tester` | yes | not due |
| `Harry (tester)`, — | `Tester` | yes | not due |
| `Amy`, — | `Tester` | no | due |
| `Tester`, 2026-12-05 | `Tester` | no | due |
| `Mia`, — | none | yes (team of one) | not due |
| `Mia`, — and `Amy`, — | none | no | due |
| `Ray (Tester)`, — and `小陳 (tester)`, — | `Tester` | no | due |


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Speaking and recording by area

The skill SHALL fit what it says to the person it is talking to. To a person who decides `product` it SHALL use plain language, lead with the conclusion and what it means for users, and explain any design term in the same sentence. To a person who decides `design` it MAY use design terms and SHALL name the entries, check IDs, tokens, and conventions concerned. To a person who decides `engineering` it SHALL say what was made, in which files and components, with which tokens and states, which logic was left untouched, and what data is still missing. The parts and limits of a `build` reply SHALL stay the same for every role.

A person SHALL confirm only within the areas they decide. A request outside those areas SHALL still be carried out, SHALL be recorded as `unconfirmed` with who asked for it, and SHALL be covered by an Open Question owned by the area's decider. When such a request would change a `confirmed` entry, the skill SHALL name the entry and who decides it and SHALL ask whether that person agreed; without that agreement it SHALL change the screen only when the person says to go ahead, SHALL leave the entry unchanged, and SHALL open a question for the decider that names the screen that now differs. A question that blocks the work SHALL be put only to a person who decides its area; otherwise the skill SHALL take the option that stays within the recorded limits and record the trade-off as an Open Question.

A technical constraint stated by a person who decides `engineering`, or their answer to an Open Question owned by engineering, SHALL be recorded as `confirmed (engineering)` without resolving a mode. When it answers part of an Open Question, that part SHALL move to Resolved Questions; when it leaves a choice in another area open, the skill SHALL open that question for the area's decider.

#### Scenario: An engineer asks for a visual change

- **WHEN** a person who decides only `engineering` asks to move the primary button of a screen to the top, against no confirmed entry
- **THEN** the button is moved, the placement is recorded as `unconfirmed` with the engineer named as the one who asked, and an Open Question owned by the product manager or the designer covers it

#### Scenario: An engineer's request would change a confirmed entry

- **WHEN** a person who decides only `engineering` asks to remove a feature that the Feature Registry lists as `active` and confirmed
- **THEN** the reply names the entry and says the product manager decides it, asks whether the product manager agreed, and the registry row is unchanged until that answer exists

#### Scenario: An engineering constraint is recorded

- **WHEN** a person who decides `engineering` writes 「這個清單 API 一次最多回 50 筆」
- **THEN** the screen's entry records the limit as `confirmed (engineering)` and the Open Question about it, when one exists, moves to Resolved Questions

##### Example: the same result, said to three people

| To | The result sentence |
| --- | --- |
| A person who decides `product` | 「到價提醒的面板做好了，從首頁右上的『提醒』打開；沒有提醒時會看到一句說明和『新增提醒』。」 |
| A person who decides `design` | 「到價提醒面板做好了：沿用底部面板（COMP-1），空狀態一句話（STATE-1），目標價用 title-large；V4 的間距在 390px 調過一次。」 |
| A person who decides `engineering` | 「到價提醒面板在 `index.html` 的 `#alerts-sheet`，樣式在 `styles/app.css`，只用 `--md-sys-*` token；提醒清單讀 `sample-alerts.js` 的範例資料，沒有動 `app.js` 既有的函式，真實資料需要一支列出提醒的 API。」 |


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Handoff mode

In `handoff` mode the skill SHALL prepare a page for a person who joins the product or takes over a role other than the designer's, and SHALL NOT modify UI source. It SHALL ask at most one question first, who takes over and in which role, when the request does not say. It SHALL write `product-design/handoffs/<YYYY-MM-DD>-<role>.md` from the skill's template, in the document language, with these sections: the product in at most three lines; the direction in at most five lines; who decides what; what waits for this person, at most ten rows, each with what the agent currently does; what is settled in this person's areas, at most ten rows; the ten most recent changes; what matters for this role; which documents to read first; and how to work with the skill. For a product manager the role section SHALL cover the feature registry by status, the core tasks with their counted steps, and the trade-offs not yet decided. For an engineer it SHALL cover where the tokens live in code, the conventions for components and states, the screens and their states, which files hold sample data, the limits of the logic lock, and the questions that wait for engineering.

After the person confirms, the skill SHALL add them to the Team section and, when the request says someone leaves, SHALL fill that person's leaving date with the day the decisions pass on, adding a row for them when they have none. When the person in the conversation is the one taking over, the reply SHALL give the briefing in five to seven sentences before naming the page. A handoff to the designer SHALL be handled by `designer-check`.

#### Scenario: A new product manager takes over

- **WHEN** the product manager writes 「我下週離開，交接給新的 PM 小陳」
- **THEN** `product-design/handoffs/<today>-pm.md` exists with the nine sections, its Waiting For You section lists at most ten Open Questions owned by the product manager, no UI source file has changed, and the Team section gains a row for 小陳 after the answer and an Until date for the leaving product manager

#### Scenario: A new engineer asks to be briefed

- **WHEN** a person no Team row matches writes 「我是新來的工程師，幫我了解這個產品的設計」
- **THEN** the reply gives a briefing of five to seven sentences that names where the tokens are and which files hold sample data, then the path of `product-design/handoffs/<today>-engineer.md`, and the Team section gains a row for them with Decides `engineering`

#### Scenario: Handing over to the designer

- **WHEN** the product manager writes 「把這個產品交接給設計師」
- **THEN** the skill resolves `designer-check` and writes no file under `product-design/handoffs/`


<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Answering design questions

When a person asks why something is designed as it is, how a state or element should be done, or which of two options fits the product, and asks for no change, the skill SHALL answer directly, SHALL NOT resolve or name a mode, and SHALL NOT ask which mode is meant. It SHALL answer from the `product-design/` documents and SHALL name the document and heading, or the convention ID, that the answer rests on, reading the yearly log files when the answer is there. When the documents do not answer, it SHALL give a recommendation decided in the order that applies while building, a confirmed entry about that screen, a convention, the design principles, then the audience and the evidence, and SHALL say that it is not yet a recorded decision. A question alone SHALL NOT change any document. When the person, within the areas they decide, says the recommendation stands, the skill SHALL record it as their decision.

#### Scenario: A question the documents answer

- **WHEN** an engineer asks 「停用的按鈕要用什麼顏色？」 and a convention `COL-2` covers disabled controls
- **THEN** the reply answers from `COL-2`, names it, names no mode, and no document changes

#### Scenario: A question about an old decision

- **WHEN** a person asks 「為什麼上漲用紅色？」 and the entry that decided it is in `product-design/log/2025.md`
- **THEN** the reply gives the reason from that entry with its date

#### Scenario: A question the documents do not answer

- **WHEN** a person asks 「匯出失敗時要用對話框還是提示條？」 and no entry or convention covers it
- **THEN** the reply recommends one, names the principle or audience reason behind it, says it is not yet recorded, and writes nothing until the person asks for it to be built or, deciding that area, says it stands

<!-- @trace
source: add-uiux-director-team-roles-and-handoff
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/theme.ts
  - uiux-director/references/roles.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/skill-routing.md
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/package.json
  - uiux-director/references/project-memory.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/bun.lock
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - uiux-director/references/companion-skills.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - uiux-director/references/build-rules.md
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/changes.ts
tests:
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Routing to repository skills

The skill SHALL hold a routing table in `references/skill-routing.md` that names every skill of the cm-skills repository that has a `SKILL.md`, and for each one states when it is used, what the skill hands to it, what it returns, and where this skill picks the work up again. The table SHALL mark each skill as a companion, as used on demand, or as not routed, and SHALL list separately the skills it uses that are not kept in cm-skills.

When a request asks for what a routed skill does and that skill is installed, the skill SHALL say in one sentence which skill takes the work and what it is given, and SHALL follow that skill's `SKILL.md`. It SHALL hand over the `product-design/` documents the table names, with `DESIGN_DIRECTION.md` as the recorded direction. Routed work SHALL resolve no mode: the reply SHALL name the skill instead, and the session's status and companion checks SHALL still run first. The skill SHALL hand over the document language with the documents and SHALL recommend it when the routed skill asks which language to write in. When the routed skill requires something to exist before it starts, the skill SHALL follow that skill's order and say so in one sentence. When the routed skill stops partway, the skill SHALL say where its progress is kept and what comes next, and SHALL pick the work up only when it finishes. When a routed skill's rules disagree with a confirmed entry, the confirmed entry SHALL win. The skill SHALL NOT offer a skill the table marks as not routed and SHALL NOT install one on its own initiative; it MAY say what such a skill is for when asked, and MAY install one when the person asks for that skill by name.

#### Scenario: An existing product has no written design system

- **WHEN** a product manager writes 「這個產品已經有畫面了，先幫我整理出設計系統」 and `design-system-extractor` is installed
- **THEN** the reply says in one sentence that the work goes to `design-system-extractor`, the extraction follows that skill's instructions, and afterwards the `design-system/` package is read as design evidence for the direction

#### Scenario: A routed skill that needs an earlier step first

- **WHEN** a product manager whose documents are in 繁體中文 asks for the design system to become a Storybook library, and the `design-system/` package was only started
- **THEN** the reply names `design-system-to-storybook`, says that the design-system package has to be finished first, recommends 繁體中文 when the extractor asks for a language, and records no pick-up yet

#### Scenario: Every repository skill is in the table

- **WHEN** the consistency test runs inside the cm-skills repository
- **THEN** it passes only when each folder with a `SKILL.md` is named in `references/skill-routing.md` and each skill the table marks as kept in cm-skills has a folder

##### Example: situations and the skill that takes them

| The request | Skill |
| --- | --- |
| 「先幫我整理出現有的設計系統」 | `design-system-extractor` |
| 「把設計系統做成 Storybook 元件」 | `design-system-to-storybook` |
| 「做一個可以點的原型和交接文件」 | `storybook-product-prototype` |
| 「方向定了，開始正式做 web 版」 | `frontend-product-implementation` |
| 「做 iOS 和 Android 版」 | `native-product-implementation` |
| 「把範例資料換成真的 API」 | `production-data-integration` |
| 「畫面和 Figma 不一樣，幫我修」 | `ui-compare-to-reference` |
| 「幫我把這個方向做成給主管的簡報」 | `executive-presentation` |


<!-- @trace
source: add-uiux-director-skill-routing
updated: 2026-12-08
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/README.md
  - uiux-director/references/skill-routing.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/changes.ts
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - uiux-director/references/build-rules.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/companion-skills.md
  - uiux-director/references/project-memory.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/roles.md
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Installing a routed skill on demand

When a request asks for what a skill marked as used on demand does and that skill is not installed, and this skill's own copy is installed at user scope with a cm-skills checkout found, the skill SHALL run that checkout's `scripts/install_agent_skills.mjs` with `--skill <name> --missing-only` for that one skill, SHALL say in one sentence what was installed and from where, and SHALL then read the installed `SKILL.md` and use it in the same session. It SHALL NOT pass `--force`, SHALL NOT remove or replace an installed skill, and SHALL NOT install a name the routing table does not hold.

When a routed skill would only help with a next step, the skill SHALL NOT install it; it SHALL say in at most one sentence, within the limit of one offer per reply, what the skill would do, and SHALL install it only after the person agrees. When installing is not possible, because no checkout is found, the copy sits inside a project, the host cannot run commands, or the command fails or is declined, the skill SHALL give the install command in one sentence and SHALL continue with what it can do itself. A skill that is not kept in cm-skills SHALL never be installed by this skill.

#### Scenario: A needed skill is missing

- **WHEN** a product manager asks for the existing product's design system to be extracted, `design-system-extractor` is not installed, and `uiux-director` is installed in `~/.claude/skills` with a recorded checkout
- **THEN** the installer runs once with `--skill design-system-extractor --missing-only`, the reply says in one sentence that `design-system-extractor` was installed and from which folder, and the extraction proceeds in the same session

#### Scenario: A skill that would only help next

- **WHEN** `build` finishes a third screen and letting the designer adjust tokens directly in Storybook would be a sensible next step, while `storybook-code-layer` is not installed
- **THEN** no installer runs, and the reply holds at most one sentence that names a next step

#### Scenario: Installing is not possible

- **WHEN** a routed skill is needed, it is not installed, and no cm-skills checkout is found
- **THEN** no installer runs, the reply names the missing skill with the command to install it, and the work continues with what this skill does itself

##### Example: need or suggestion

| The request | Skill in question | Treated as | Installer runs |
| --- | --- | --- | --- |
| 「幫我整理出這個產品的設計系統」 | `design-system-extractor`, missing | Needed | Yes, for that one skill |
| 「做一個設定頁」 | `storybook-product-prototype`, installed | Not involved | No |
| 「做一個設定頁」, and adjusting tokens in Storybook would help later | `storybook-code-layer`, missing | Suggestion | No |
| 「幫我建 Figma Variables」 | `figma-m3-variables`, missing | Not kept in cm-skills | No |

<!-- @trace
source: add-uiux-director-skill-routing
updated: 2026-12-08
code:
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/README.md
  - uiux-director/references/skill-routing.md
  - uiux-director/SKILL.md
  - anti-ai-style-explainer/src/changes.ts
  - uiux-director/scripts/project-memory.mjs
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - uiux-director/references/build-rules.md
  - uiux-director/assets/EXPERIENCE_MAP.template.md
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - uiux-director/references/companion-skills.md
  - uiux-director/references/project-memory.md
  - uiux-director/references/design-principles.md
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/index.ts
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/references/roles.md
tests:
  - uiux-director/scripts/test_reference_measure.test.mjs
  - uiux-director/scripts/test_color_check.test.mjs
  - uiux-director/scripts/test_project_memory.test.mjs
  - uiux-director/scripts/test_skill_consistency.test.mjs
-->

---
### Requirement: Reading list by mode

The skill SHALL hold `references/reading-list.md`, which names the sections of the skill's reference files that each kind of request needs, each section written as `<file> › <Heading>`. It SHALL hold one list of the sections every mode needs, one list for each of `build`, `review`, `fix`, `feature-change`, `designer-check`, `handoff`, and `story`, three lists for `discover` (the interview and research, the direction, and the experience map), and one list each for a design question, routed work, the first-touch question, and enabling the skill for a project. Each list SHALL state a limit in characters and SHALL name the cases in which a further section or list is needed. The `build` list together with the sections every mode needs SHALL NOT exceed 90,000 characters. Every `##` section of every reference file, other than a `When To Read` section, SHALL be named by at least one list or case, either as a whole or through each of its `###` sections.

The skill SHALL ship `scripts/reading-list.mjs`, runnable with Node and no installation or network access, which reads only the skill's own folder and writes no file. Given the name of a list, it SHALL print the text of every section that list names, unchanged and each section once, each preceded by a line that gives its file and heading; for a mode's list it SHALL print the sections every mode needs first. Before the sections it SHALL print the number of sections and characters, a statement that the output is all the reference text the request needs, the `--after` value that a later list in the same session uses, and each case with the command that prints what the case needs, naming only the sections that the output and the `--after` lists do not already hold, and leaving out a case with none left. With `--after` and one or more list names it SHALL omit the sections those lists print and name them instead; where a section it prints holds one of them, it SHALL print that section with one line in place of the part already printed. With `--section` it SHALL print only the named sections. With `--sizes` it SHALL print, for each list, its number of sections, its characters, the characters of the whole files those sections come from, and its limit. It SHALL exit with code 1 and print nothing to standard output when the list name is unknown, a named section does not exist, or no argument is given.

After a mode is resolved, the skill SHALL run the script once for that mode and SHALL NOT also open the reference files its output was drawn from. It SHALL load a further section only when one of the listed cases arises or a step of `SKILL.md` names a section the output does not hold. When the host cannot run the script, the skill SHALL read the sections the reading list names for the mode.

The consistency test SHALL fail when a list names a section that does not exist, when a list exceeds its limit, or when a section of a reference file is named by no list and no case.

#### Scenario: A build prints only what a build needs

- **WHEN** `node scripts/reading-list.mjs build` runs in the skill's folder
- **THEN** the output holds the text of `build-rules.md › The Reply` and of `visual-craft.md › The Craft Checklist`, does not hold the text of `design-direction.md › Candidate Directions And The Comparison Page` or `proactive-use.md › First Touch`, and reports at most 90,000 characters

#### Scenario: A second mode in the same session

- **WHEN** `node scripts/reading-list.mjs fix --after build` runs
- **THEN** no section that `build` prints is printed again, the output names the omitted sections, the sections only `fix` needs are printed, and the output gives `--after build,fix` as the value a later list uses

#### Scenario: A case loads one section

- **WHEN** a `build` request needs a token whose value has to change, and the session runs `node scripts/reading-list.mjs --section "md3-token-method.md › Changing Tokens While Building"`
- **THEN** the output is that section's text and nothing else from `md3-token-method.md`

#### Scenario: An unknown list

- **WHEN** `node scripts/reading-list.mjs polish` runs
- **THEN** nothing is printed to standard output, the error names the lists that exist, and the exit code is 1

#### Scenario: A list that grows past its limit fails the test

- **WHEN** a section is added to the `build` list so that the list holds more characters than its stated limit
- **THEN** the consistency test fails and its message names the list, its size, and its limit

#### Scenario: A new section must be placed

- **WHEN** a `##` section is added to a reference file and no list or case in `references/reading-list.md` names it
- **THEN** the consistency test fails and its message names the file and the heading

#### Scenario: The host cannot run the script

- **WHEN** `build` is resolved on a host that cannot run Node
- **THEN** the session reads the sections that `references/reading-list.md` names for `build` and for every mode, and the request is carried out as usual

##### Example: what each command prints

| Command | Sections printed |
| --- | --- |
| `reading-list.mjs build` | Those of Every Mode, then those of `build` |
| `reading-list.mjs fix --after build` | Those of `fix` that neither Every Mode nor `build` names |
| `reading-list.mjs question` | Those of `question` only |
| `reading-list.mjs --section "roles.md › Handoff"` | That one section |
| `reading-list.mjs polish` | None; exit code 1 |

#### Scenario: A story prints the story rules and not the build rules

- **WHEN** `node scripts/reading-list.mjs story` runs in the skill's folder
- **THEN** the output holds the text of `story.md › Making A Story` and of `screen-history.md › Reading The History`, does not hold the text of `build-rules.md › The Reply` or `visual-craft.md › The Craft Checklist`, and names `story.md › Without Snapshots` and `story.md › The Video` as cases


<!-- @trace
source: add-uiux-director-iteration-story
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
-->

---
### Requirement: Screen history

After `build`, `fix`, or `feature-change` changes a screen, and once the result has been rendered, looked at, and corrected, the skill SHALL keep one screenshot of each changed screen in the target project's `product-design/history/` by running the `add` command of `scripts/screen-history.mjs`. It SHALL take the screenshot in the state where the change shows, including a state that needs an interaction to reach; when one change shows in several states of a screen, it SHALL keep the state the screen opens in and at most one other. It SHALL name the screen, the state, and the feature as `EXPERIENCE_MAP.md` names them, without what a cell adds in parentheses, with `default` for the state a screen opens in. In `review` it SHALL keep one screenshot of each core-task screen it rendered, in its default state.

Before changing a screen that already exists, the skill SHALL list that screen's snapshots; when none exists for the state it is about to change and the screen can be rendered, it SHALL keep a screenshot of the screen as it is, with the mode `baseline`. It SHALL keep at most six screenshots for one request, core-task screens first. It SHALL render a screen at the pixel size of that screen's earlier snapshots, or at the target viewport from the brief for a first one (when the brief gives a range or no height: the size of the project's other snapshots, and otherwise 390 by 844 for a phone screen and 1440 by 900 for a desktop one), with sample or test data, and SHALL keep no screenshot of a screen that shows real customer data. When a screen cannot be rendered it SHALL keep none and SHALL NOT draw or simulate one.

The Change cell SHALL be one sentence, in the document language, saying what a viewer sees on this screenshot that differs from the one before it. The reason for the change SHALL stay in `DECISION_LOG.md` and SHALL NOT be copied into the index.

The first time a screenshot is kept in a project, the reply SHALL say in one sentence where the screenshots are kept and that the person can decline. When the person declines, the skill SHALL write the line `Screen history: declined <YYYY-MM-DD>` among the header lines of `DECISION_LOG.md`, SHALL keep no further screenshot and SHALL NOT run the script's `list` or `add` for that purpose, SHALL NOT ask again, and SHALL leave the screenshots already kept unless asked to delete them. Declining SHALL resolve no mode and SHALL append no `DECISION_LOG.md` entry; the reply SHALL say that no more are kept and how many stay.

The skill SHALL NOT read `product-design/history/INDEX.md` before UI work. It SHALL read the history through the script's `list` command, and only when someone asks how a screen or a feature came to look the way it does.

#### Scenario: A build on an existing screen keeps the screen before and after

- **WHEN** `build` changes a screen that already exists, can be rendered, and has no snapshot in the index
- **THEN** `product-design/history/` holds a `baseline` screenshot taken before the change and a `build` screenshot taken after the self-check, the index holds one row for each, and the reply says once where the screenshots are kept and that the person can decline

#### Scenario: A change behind an interaction

- **WHEN** `build` changes the content of a bottom sheet that opens from a button
- **THEN** the screenshot is taken with the sheet open, and its row names the sheet's state and not `default`

#### Scenario: The project declined

- **WHEN** the person answers that screenshots are not to be kept
- **THEN** `DECISION_LOG.md` holds the line `Screen history: declined` with the date, later requests keep no screenshot and add no row, the question is not asked again, and the screenshots kept before stay in place

#### Scenario: The screen cannot be rendered

- **WHEN** `build` changes a screen in a project the host cannot run
- **THEN** no screenshot is kept, no row is added, and the reply says that the screen could not be rendered

#### Scenario: A review keeps the core-task screens

- **WHEN** `review` renders the screens of the core tasks
- **THEN** each of those screens has one `review` snapshot in its default state, and a screen whose image equals its newest snapshot gains no row

#### Scenario: A build does not read the index

- **WHEN** `build` runs in a project whose index holds 40 rows
- **THEN** the session reads the index only through `list` filtered to the screen it is about to change


<!-- @trace
source: add-uiux-director-screen-history
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
-->

---
### Requirement: Screen history script

The skill SHALL ship `scripts/screen-history.mjs`, runnable with Node and no installation or network access, which writes only inside the target project's `product-design/history/` and never rewrites or deletes a row or a file there.

`add` SHALL take a project root, a screen name, a PNG file, and a change sentence, with an optional state (`default` when absent), feature, mode (one of the seven modes, `baseline`, or `rebuilt`; `build` when absent), folder name, date, and commit. It SHALL copy the image to `history/<folder>/<YYYY-MM-DD>-<n>.png`, where the folder is the one the screen's earlier rows use and `<n>` counts that folder's files of that date from 1, and SHALL append one row to `history/INDEX.md` holding the date, screen, state, feature, mode, change sentence, the image's pixel size, the commit, and the file path relative to `history/`. The commit SHALL be the project's short HEAD, followed by `+` when files outside `product-design/` have uncommitted changes, or `—` when the project is not a git repository. It SHALL create the index when it does not exist and report that this was the first snapshot. `<n>` SHALL be one more than the highest number that a file of that folder and date or a row of the index already holds. After each stored image it SHALL report the number of snapshots, the number of screens, and the total bytes, and SHALL report an image larger than 1,500,000 bytes. When the index is created and the document language is Traditional or Simplified Chinese, its headings SHALL carry their translation in that script; in any other language they SHALL be in English alone.

When the image is byte for byte the newest snapshot of the same screen and state, `add` SHALL store nothing, append nothing, and report `unchanged`. When its pixel size differs from that snapshot's, `add` SHALL store nothing, append nothing, and report `size-mismatch` with both sizes, unless `--resized` is given, in which case it SHALL store the image and report the earlier size. When `DECISION_LOG.md` holds a line starting `Screen history: declined`, `add` SHALL store nothing, append nothing, and report `declined`. `add` SHALL exit with code 1 and write nothing when the file is not a PNG, when the screen, the image, or the change sentence is missing, when the folder name is not lowercase letters and digits joined by single hyphens, when the folder that the screen's earlier rows name is not such a name, when the mode or the date is not valid, or when the project has no `product-design/` folder.

`list` SHALL print the rows oldest first, rows of one date in the order they were written, limited to one screen with `--screen` or one feature with `--feature`, as text or as JSON with `--json`. `check` SHALL report each row whose file does not exist, each PNG under `history/` at any depth that no row names, and the totals, and SHALL exit with code 1 when it reports a problem.

#### Scenario: The first snapshot creates the index

- **WHEN** `add` runs in a project whose `product-design/` holds no `history/` folder
- **THEN** the image is stored under `history/`, `history/INDEX.md` exists with one row, and the output reports the first snapshot

#### Scenario: An identical image is not stored twice

- **WHEN** `add` runs with an image that is byte for byte the newest snapshot of the same screen and state
- **THEN** no file is written, the index is unchanged, the output reports `unchanged`, and the exit code is 0

#### Scenario: A declined project keeps nothing

- **WHEN** `add` runs in a project whose `DECISION_LOG.md` holds `Screen history: declined 2026-12-08`
- **THEN** no file is written, the output reports `declined`, and the exit code is 0

#### Scenario: A file that is not a PNG

- **WHEN** `add` is given a JPEG file
- **THEN** nothing is written, the error names the file, and the exit code is 1

#### Scenario: The history of one feature

- **WHEN** `list --feature "到價提醒"` runs on an index that holds rows for three features
- **THEN** only the rows of that feature are printed, oldest first

#### Scenario: A row without its file

- **WHEN** `check` runs on a project where one row's file was deleted
- **THEN** the output names that row's file as missing and the exit code is 1

##### Example: what add reports

| State of the project | Image | Reported | Rows after |
| --- | --- | --- | --- |
| No `history/` folder | 390×844 PNG | `kept`, `first`, 1 snapshot of 1 screen | 1 |
| One row for the same screen and state, same bytes | the same PNG | `unchanged` | 1 |
| One row for the same screen and state, 390×844 | a different 780×1688 PNG | `size-mismatch` naming 390×844 | 1 |
| One row for the same screen and state, 390×844 | a different 780×1688 PNG with `--resized` | `kept`, `size-changed` naming 390×844 | 2 |
| One row for the same screen, state `default` | the same PNG with `--state "sheet open"` | `kept` (another state is another timeline) | 2 |
| `Screen history: declined 2026-12-08` in the log | any PNG | `declined` | unchanged |
| Any | a PNG of 1,600,000 bytes | `kept`, `large` | one more |

<!-- @trace
source: add-uiux-director-screen-history
updated: 2026-12-08
code:
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
-->

---
### Requirement: Story mode

In `story` mode the skill SHALL tell how one screen or one feature came to look the way it does, as a page of slides to present from, SHALL NOT modify UI source or the five core documents, apart from the Team row of the person in the conversation, and SHALL append no entry to `DECISION_LOG.md`; it SHALL write only inside the target project's `product-design/stories/`, except for that row and for snapshots it rebuilds into `product-design/history/` after the person agreed. It SHALL name the subject as `EXPERIENCE_MAP.md` names the feature or the screen, and SHALL ask one question naming the two closest when the request fits neither.

The skill SHALL draft the story with the `draft` command of `scripts/story.mjs`, fill the story file, build the page with the `build` command, and, when the host can render a page, look at the title slide, the step with the longest text, and the last slide before handing it over. Every `why` SHALL be taken from the `DECISION_LOG.md` entry of the step's date and mode that names its screen, shortened to one or two plain sentences without token names, file names, check IDs, or a convention ID without its words; when no entry gives a reason, `why` SHALL stay empty and the skill SHALL NOT write a likely reason. `decidedBy` SHALL say who the entry names, and `status` SHALL say whether the document that holds the decision marks it confirmed today. The skill SHALL keep the order of the steps, SHALL leave out only a step whose two pictures a viewer could not tell apart, a `baseline` step in the middle of the story whose picture the next step of that screen and state shows as the one before, a `rebuilt` step whose picture it gave to the step of that date without one that tells the same change, or, in a story of more than twelve steps, the steps that matter least to it, SHALL say how many steps it left out, not counting those `baseline` and `rebuilt` steps, and SHALL NOT otherwise merge steps or add a step that has neither a snapshot nor a log entry. A step that `draft` made from a log entry alone SHALL get a headline written from that entry, and SHALL be left out when the entry did not change what the screen shows.

The reply SHALL give the page's path and how to open it, how to present from it, the number of steps, and the steps that have no reason or no picture, and SHALL make one offer in one sentence: the video, unless it was asked for, or rebuilding the earlier screens when steps before the first picture are told from the log.

When no snapshot of the subject is kept, the skill SHALL say so and since when the project keeps pictures, SHALL offer, as the reply's one question, a story told from the log alone or rebuilding the screens from the project's git history first, and SHALL write nothing before the answer. When snapshots of the subject are kept and the log names it on earlier dates, the skill SHALL tell those earlier steps from the log, each without a picture, SHALL say in the reply from which date pictures exist, and SHALL offer rebuilding those screens from git. In a project whose `DECISION_LOG.md` holds `Screen history: declined`, the skill SHALL NOT offer rebuilding and SHALL say that pictures can be rebuilt once keeping is turned on again. When rebuilding, it SHALL export each old commit to a temporary folder outside the project, SHALL NOT check an old commit out in the working folder, SHALL NOT install anything to make an old version run, SHALL NOT draw, simulate, or edit a picture, SHALL keep each rebuilt picture through `scripts/screen-history.mjs add` with the mode `rebuilt`, the entry's date, and the commit, and SHALL delete the temporary folder. It SHALL offer rebuilding only for dates for which git holds a commit, SHALL keep a rebuilt picture only when it shows its step's change, giving a date's picture to the date's last step in that state and keeping it under the feature that step's entry names, and SHALL then write each kept picture into its step of the story file and build the page again without drafting again.

When a video is asked for, the skill SHALL run the `video` command. When it answers that the browser or ffmpeg is missing, the skill SHALL say that no video was made and that the page is ready to present from, SHALL ask whether to install what is missing, and SHALL install nothing before a yes. It SHALL report what the script answered and SHALL say that the film itself was not watched.

#### Scenario: A screen's story from the kept snapshots

- **WHEN** a person asks to turn how the home screen changed into something to present, in a project whose history holds four snapshots of that screen and whose log holds an entry for each change
- **THEN** `product-design/stories/` holds a story file and a page of the same name, each step's reason says what its log entry says, the reply gives the page's path, how to present from it, and the number of steps, and no UI source file, core document, or log entry has changed

#### Scenario: A step the log gives no reason for

- **WHEN** a step's date has no log entry that says why the screen changed
- **THEN** the step's `why` is empty, its slide says that the log gives no reason, and the reply names that step

#### Scenario: No snapshot is kept of the subject

- **WHEN** a person asks for the story of a feature whose changes were all made before screenshots were kept
- **THEN** the skill says that no picture of it exists and from which date pictures are kept, and asks whether to tell it from the log alone or to rebuild the older screens from git first, and writes nothing before the answer

#### Scenario: Pictures start later than the log

- **WHEN** a person asks for the story of a screen whose history holds snapshots of one date only and whose log names the screen in three earlier entries
- **THEN** the story holds a step without a picture for each earlier entry that changed what the screen shows, each of those slides says that no picture was kept, the reply says from which date pictures exist, and its one offer is rebuilding the earlier screens from git

#### Scenario: Older screens are rebuilt from git

- **WHEN** the person chooses rebuilding, and the old versions of the project can be run with what is already installed
- **THEN** each rebuilt screen is kept in `product-design/history/` with the mode `rebuilt`, the date of its log entry, and its commit, the working folder's checkout is unchanged, and no temporary folder remains

#### Scenario: A video on a machine without ffmpeg

- **WHEN** a video is asked for and the `video` command answers `no-ffmpeg`
- **THEN** the reply says that no video was made and that the page is ready to present from, asks whether to install ffmpeg, and nothing is installed


<!-- @trace
source: add-uiux-director-iteration-story
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
-->

---
### Requirement: Story script

The skill SHALL ship `scripts/story.mjs`, runnable with Node and no installation or network access, and `assets/story.template.html`. The script SHALL download and install nothing.

`draft` SHALL take a project root and either a feature name or a screen name, with an optional state and file name. It SHALL read the snapshots through the screen history index, oldest first, and SHALL write `product-design/stories/<YYYY-MM-DD>-<slug>.json` holding one step for each snapshot of the subject, each with the snapshot's date, mode, screen, state, image path, change sentence as its headline, commit, and the path of the previous snapshot of the same screen and state in the whole index, none for a `baseline`, with empty `why`, `decidedBy`, and `status`. For each entry of `DECISION_LOG.md` and of the files under `log/` that names the subject, and the state when one was given, and that no snapshot tells, it SHALL add a step without an image and with an empty headline, carrying the entry's date and the mode the entry starts with, in date order with the other steps. The snapshots of a date, other than `baseline` ones, tell every such entry of that date when the date has no more such entries than features with a picture, and otherwise only an entry that names the feature a snapshot was kept for, in that snapshot's mode when the entry states a mode and the snapshot is not a `rebuilt` one; a step made from another entry of that date SHALL stand after the date's pictures when the log holds its entry after one that the pictures tell, and before them otherwise. It SHALL take the entries in the order they were made: the files under `log/` before `DECISION_LOG.md`, and a file whose first entry is newer than its last from its end. It SHALL report how many steps have a picture and how many come from the log alone, SHALL name for each step without a picture the entry it was made from, and SHALL say from which date pictures start when steps from the log are older, telling the skill to offer rebuilding unless the log holds `Screen history: declined`. It SHALL mark a `baseline` step that is not the first step and whose picture a later step shows as its picture before, and a `rebuilt` step whose date also has a step without a picture. It SHALL print the steps and the entries of `DECISION_LOG.md` and of the files under `log/` that carry the steps' dates: for each date the entries that name the story's screen or feature, or every entry of that date, marked as such, when none names them. It SHALL give a second draft of the same name and date its own file. When the project has no screen history or no snapshot matches, it SHALL write nothing, SHALL say so, and SHALL report how many log entries name the subject and since when the project keeps snapshots; given `--log` and at least one such entry, it SHALL instead write a story of the steps made from those entries. It SHALL exit with code 1 when neither or both of the feature and the screen are given, when the file name is not lowercase letters and digits joined by hyphens, or when the project has no `product-design/` folder.

`build` SHALL take a project root and a story file, found from the current folder or from the project root, SHALL refuse a story file that is not in `product-design/stories/`, SHALL refuse a story file that is not valid, naming every problem and writing nothing, and SHALL otherwise write a page of the same name ending in `.html` next to the story file. A story file is valid when it holds a title, at least one step, and for each step a date, a headline, and a screen; when each image and each previous image it names exists inside `product-design/` and is a PNG; and when its theme, accent color, seconds, and closing lists, where given, are well formed. The page SHALL be one HTML file that loads nothing from the network and holds every picture, each once; it SHALL show a title slide, one slide for each step with the previous and the current picture, the headline, the reason, who decided, and the status, and a closing slide when the story file holds what stands now or what is still open; it SHALL say on the slide when a step has no reason or no picture, SHALL show a `rebuilt` step without a reason as a state and not as a change that lacks one, SHALL lay a step without a picture out as text alone, and SHALL keep a short quoted word of a headline on one line. It SHALL lay each slide out on a stage of 1920 by 1080 scaled to the window, SHALL move between slides with the keyboard and by itself when asked, and SHALL show a slide without motion and without key hints when the address ends in `#still-<n>`. Its own labels SHALL be in Traditional Chinese, Simplified Chinese, or English according to the story file's language. `build` SHALL report the number of slides and bytes, each step without a picture, each step without a reason other than a `baseline` step and a `rebuilt` step, an accent color whose contrast on the page's background is under 3:1 and was replaced by a neutral one, and a story of more than twelve steps.

`frames` SHALL take a page that `build` wrote and SHALL write one PNG of 1920 by 1080 for each slide, using a Chromium browser found through `--chrome`, the `CHROME_PATH` variable, the usual places of the platform, or the `PATH`. `video` SHALL write an MP4 of those pictures, each held for the story's seconds or for `--seconds`, using ffmpeg found through `--ffmpeg`, the `FFMPEG_PATH` variable, or the `PATH`; it SHALL blend each picture into the next when that ffmpeg has the `xfade` filter and SHALL join them without a blend, and say so, when it has not. `frames` SHALL remove the pictures of an earlier run in the same folder that the new run does not replace, and `video` SHALL ask ffmpeg for its filters before any slide is photographed. When the browser or ffmpeg is not found, or does not finish, the command SHALL say which, SHALL leave no partial video and no partial set of pictures, SHALL leave the video and the pictures of an earlier run as they were, and SHALL exit with code 2.

#### Scenario: A draft of one screen

- **WHEN** `draft --screen "自選股首頁"` runs on a history that holds three snapshots of that screen and one of another screen
- **THEN** the story file holds three steps, oldest first, the second and third naming the snapshot before them, and the output prints the log entries of the steps' dates that name the screen

#### Scenario: A draft without a history

- **WHEN** `draft` runs in a project whose `product-design/` holds no `history/INDEX.md`
- **THEN** no file is written, the output says that there is no screen history yet and how many log entries name the subject, and the exit code is 0

#### Scenario: A draft whose log is older than its pictures

- **WHEN** `draft` runs for a screen with three snapshots from 2026-12-04 on, in a project whose log names that screen in one entry of 2025-10-02 and one of 2026-11-21
- **THEN** the story file starts with two steps of those dates without an image and with an empty headline, followed by the three steps of the snapshots, and the output says that three steps have a picture, that two come from the log alone, and that pictures start on 2026-12-04

#### Scenario: A day whose pictures show one of its changes

- **WHEN** `draft` runs for a screen whose only snapshots were kept on 2026-12-08 for the feature 新增股票, in a project whose log names that screen in three entries of that date, the second of which names 新增股票
- **THEN** the story file holds a step without an image for the first entry, then the steps of the snapshots, then a step without an image for the third entry

#### Scenario: A rebuilt picture finds its entry

- **WHEN** `draft` runs for a screen that has a `rebuilt` snapshot of 2026-12-04 kept for the feature 股票名稱, in a project whose log names that screen and 股票名稱 in an entry of that date
- **THEN** the story file holds the step of that snapshot and no step without an image for that entry

#### Scenario: A draft from the log alone

- **WHEN** `draft` runs with `--log` for a screen that has no snapshot and that two log entries name
- **THEN** a story file with two steps without an image is written, and the output says that no picture of the subject is kept

#### Scenario: A page that holds its pictures

- **WHEN** `build` runs on a valid story file of three steps
- **THEN** a page of the same name exists next to it, it references no address on the network, it holds each picture once as embedded data, and the output reports the number of slides

#### Scenario: A story file that cannot be shown

- **WHEN** `build` runs on a story file whose second step names an image that does not exist
- **THEN** no page is written, the error names that step and that image, and the exit code is 1

#### Scenario: A step without a reason

- **WHEN** `build` runs on a story file in which one step other than the first has an empty `why`
- **THEN** the page is written, the output names that step as having no reason, and its slide says that the log gives none

#### Scenario: A video without ffmpeg

- **WHEN** `video` runs on a machine where no ffmpeg is found
- **THEN** no file is written, the output says that ffmpeg was not found and that the page is ready to present from, and the exit code is 2

#### Scenario: A film that fails halfway

- **WHEN** `video` runs for a page that already has a video next to it, and ffmpeg stops with an error after it began to write
- **THEN** the command answers `ffmpeg-failed` with what ffmpeg said and exits with code 2, the earlier video is unchanged, and no other file was added next to the page

#### Scenario: Pictures of a story that got shorter

- **WHEN** `frames` runs for a page of five slides whose folder holds seven pictures of an earlier run
- **THEN** the folder holds `slide-01.png` to `slide-05.png` of this run and no `slide-06.png` or `slide-07.png`

#### Scenario: An ffmpeg without the blend filter

- **WHEN** `video` runs with an ffmpeg that has no `xfade` filter
- **THEN** the MP4 is written with the pictures joined one after another, and the output says that the slides change without a blend

##### Example: what video and frames report

| Browser | ffmpeg | Command | Reported | Exit code |
| --- | --- | --- | --- | --- |
| found | found, with `xfade` | `video` on a page of 5 slides, 6 seconds each | `video`, 5 slides, 27.6 seconds | 0 |
| found | found, without `xfade` | `video --seconds 4` on a page of 5 slides | `video`, 5 slides, 20 seconds, and `cuts` | 0 |
| found | not found | `video` | `no-ffmpeg` | 2 |
| not found | not looked for | `frames` | `no-chrome` | 2 |
| found, fails on a slide | any | `frames` | `chrome-failed` naming the slide | 2 |
| found | found, fails | `video` | `ffmpeg-failed` with what ffmpeg said | 2 |
| found | not needed | `frames` on a page of 5 slides | `frames`, 5 pictures | 0 |

<!-- @trace
source: add-uiux-director-iteration-story
updated: 2026-12-08
code:
  - anti-ai-style-explainer/eslint.config.mjs
  - anti-ai-style-explainer/src/AfterScreen.tsx
  - anti-ai-style-explainer/README.md
  - anti-ai-style-explainer/src/Explainer.tsx
  - anti-ai-style-explainer/tsconfig.json
  - anti-ai-style-explainer/public/fonts/NotoSansTC-700-0.woff2
  - anti-ai-style-explainer/src/theme.ts
  - anti-ai-style-explainer/bun.lock
  - anti-ai-style-explainer/src/Page.tsx
  - anti-ai-style-explainer/src/Root.tsx
  - anti-ai-style-explainer/src/fonts.ts
  - anti-ai-style-explainer/.prettierrc
  - anti-ai-style-explainer/src/BeforeScreen.tsx
  - anti-ai-style-explainer/src/scenes/SceneCompare.tsx
  - anti-ai-style-explainer/package.json
  - anti-ai-style-explainer/public/fonts/NotoSerifTC-700-0.woff2
  - anti-ai-style-explainer/remotion.config.ts
  - anti-ai-style-explainer/src/index.ts
  - anti-ai-style-explainer/src/scenes/SceneAfter.tsx
  - anti-ai-style-explainer/src/scenes/SceneBefore.tsx
  - anti-ai-style-explainer/src/changes.ts
  - anti-ai-style-explainer/public/fonts/NotoSansTC-500-0.woff2
-->

---
### Requirement: Instruction files written without asking

Once the skill is in use in a project, it SHALL make its managed block reach both root instruction files without asking the user: `AGENTS.md`, which Codex and Cursor read, and `CLAUDE.md`, which Claude Code reads. A project is in use when `product-design/DECISION_LOG.md` exists, when the first-touch answer is the review or the direction, or when the user asks to enable the skill. The skill SHALL write the block into `AGENTS.md`, creating the file when it is missing. It SHALL write the block into an existing `CLAUDE.md`, except that a `CLAUDE.md` with no block that imports `AGENTS.md` through a line reading `@AGENTS.md` or `@./AGENTS.md` SHALL be left unchanged. When `CLAUDE.md` is missing, the skill SHALL create it holding only the line `@AGENTS.md`, so that an `AGENTS.md` that carries other project instructions stays in effect for Claude Code. When the two names are one file on disk, the skill SHALL write it once. The skill SHALL NOT ask which file to create, before or after the requested work, and SHALL write in the same way when the host cannot ask a question. It SHALL NOT write any other tool's instruction file, such as a file under `.cursor/rules/`.

In the reply in which a file was created or first received the block, the skill SHALL say in one sentence, after the requested result, which files were written, that they need committing before teammates' agents follow them, and that the user can have the block removed. It SHALL NOT repeat the sentence when nothing was created or added.

While `DECISION_LOG.md` holds an `Instruction block: declined` line, the skill SHALL write no block and create no instruction file until the user asks to enable the skill. When the user declines after that sentence or asks to remove the block in a project that has documents, the skill SHALL remove the block from both files, SHALL delete an `AGENTS.md` that the removal leaves empty together with a `CLAUDE.md` that holds only the line `@AGENTS.md`, SHALL write `Instruction block: declined <YYYY-MM-DD>` among the header lines of `DECISION_LOG.md`, and SHALL NOT write the block again in any session. Before documents exist, a refusal SHALL be recorded as `Status: off <YYYY-MM-DD>` in the block, which stays in the files.

#### Scenario: A project with only CLAUDE.md gains AGENTS.md

- **WHEN** a `build` request runs in a project with `product-design/` documents, a `CLAUDE.md` that holds project instructions and no block, and no `AGENTS.md`
- **THEN** the requested screen is made, `CLAUDE.md` gains one managed block with its other content unchanged, `AGENTS.md` is created holding the managed block, no question about instruction files is asked, and the reply ends with one sentence naming both files

#### Scenario: A project with only AGENTS.md keeps its instructions in Claude Code

- **WHEN** a mode runs in a project with `product-design/` documents, an `AGENTS.md` that holds project instructions and no block, and no `CLAUDE.md`
- **THEN** `AGENTS.md` gains one managed block with its other content unchanged, and `CLAUDE.md` is created holding only the line `@AGENTS.md`

#### Scenario: A CLAUDE.md that imports AGENTS.md is not given a second block

- **WHEN** a mode runs in a project whose `CLAUDE.md` holds the line `@AGENTS.md` and no block, and whose `AGENTS.md` has no block
- **THEN** `AGENTS.md` gains one managed block and `CLAUDE.md` is unchanged

#### Scenario: An earlier refusal is kept

- **WHEN** a `build` request runs in a project whose `DECISION_LOG.md` holds `Instruction block: declined 2026-12-01` and whose root has no instruction file
- **THEN** no instruction file is created and the reply says nothing about instruction files

#### Scenario: The user has the block removed

- **WHEN** the reply says that `AGENTS.md` and `CLAUDE.md` were created, and the product manager answers 「不要，移掉」
- **THEN** both files are deleted, `DECISION_LOG.md` holds `Instruction block: declined` with that day's date, and a `build` request in a later session creates no instruction file

##### Example: what each starting state becomes once the skill is in use

| `AGENTS.md` before | `CLAUDE.md` before | `AGENTS.md` after | `CLAUDE.md` after |
| --- | --- | --- | --- |
| absent | absent | created, holds the block | created, holds the line `@AGENTS.md` |
| absent | project instructions, no block | created, holds the block | block appended |
| project instructions, no block | absent | block appended | created, holds the line `@AGENTS.md` |
| project instructions, no block | project instructions, no block | block appended | block appended |
| project instructions, no block | the line `@AGENTS.md`, no block | block appended | unchanged |
| holds the current block | holds the current block | unchanged | unchanged |


<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
-->

---
### Requirement: Write-block command

`scripts/project-memory.mjs` SHALL provide `write-block <project-root>` with the options `--status <not-started|started|deferred|off>`, `--enable`, `--date <YYYY-MM-DD>`, `--dry-run`, and `--json`, and SHALL run it in a project that has no `product-design/` folder. It SHALL write the full block when `product-design/DECISION_LOG.md` exists and the setup block otherwise. In a setup block it SHALL write the status that `--status` gives, as `Status: not started` or as `Status: <value> <date>` with the date from `--date` or the current day; without `--status` it SHALL keep the status already recorded in the file, and `Status: not started` when none is recorded. When it writes the full block it SHALL ignore `--status` and say so.

For each of `AGENTS.md` and `CLAUDE.md` at the project root the command SHALL do what the Instruction files written without asking requirement describes: create a missing file, append the block after one blank line to a file that has none, replace the text between and including the two markers of a setup block or of a full block whose version is not higher than the skill's, and leave a file whose block has a higher version or whose markers are not one pair. It SHALL change nothing outside the markers, and a second run SHALL write nothing. With `--status deferred` or `--status off` it SHALL create no file. While `DECISION_LOG.md` holds an `Instruction block: declined` line it SHALL write nothing and report each file as declined, unless `--enable` is given, in which case it SHALL remove that line and write. `--dry-run` SHALL report what would be written and write nothing. `--json` SHALL print the form written, the status, and one action per file. The command SHALL exit with code 1 when the status value or the date is not valid or the project root is not a folder.

#### Scenario: A second run writes nothing

- **WHEN** `write-block` runs twice on a project with `product-design/DECISION_LOG.md` and no instruction file
- **THEN** the first run creates `AGENTS.md` holding the full block and `CLAUDE.md` holding the line `@AGENTS.md`, and the second run reports both files unchanged and leaves their bytes the same

#### Scenario: A setup block becomes the full block once documents exist

- **WHEN** `write-block` runs on a project with `product-design/DECISION_LOG.md` whose `CLAUDE.md` holds project instructions around a setup block reading `Status: started 2026-12-10`
- **THEN** `CLAUDE.md` holds exactly one block, it is the full block without a `Status:` line, and the instructions before and after it are unchanged byte for byte

#### Scenario: A recorded status survives a rewrite

- **WHEN** `write-block` runs without `--status` on a project with no `product-design/` whose `AGENTS.md` holds a setup block reading `Status: deferred 2026-12-03`
- **THEN** the block in `AGENTS.md` still reads `Status: deferred 2026-12-03`

#### Scenario: An off answer creates no file

- **WHEN** `write-block --status off --date 2026-12-16` runs on a project with no `product-design/`, a `CLAUDE.md` without a block, and no `AGENTS.md`
- **THEN** `CLAUDE.md` gains a setup block reading `Status: off 2026-12-16` and `AGENTS.md` does not exist

#### Scenario: A refusal stops the command until the skill is enabled

- **WHEN** `write-block` runs on a project whose `DECISION_LOG.md` holds `Instruction block: declined 2026-12-01` and whose root has no instruction file, and then runs again with `--enable`
- **THEN** the first run writes nothing and reports both files as declined, and the second run removes the line from `DECISION_LOG.md` and creates both files

#### Scenario: A dry run writes nothing

- **WHEN** `write-block --dry-run` runs on a project with documents and no instruction file
- **THEN** the output says that `AGENTS.md` and `CLAUDE.md` would be created and neither file exists afterwards

##### Example: the action reported for each file

| File | State before | Action |
| --- | --- | --- |
| `AGENTS.md` | absent | `created` |
| `CLAUDE.md` | absent | `created-import` |
| `AGENTS.md` | no block | `added` |
| `CLAUDE.md` | no block, holds the line `@AGENTS.md` | `imports-agents` |
| `CLAUDE.md` | setup block, documents exist | `replaced` |
| `AGENTS.md` | current full block | `unchanged` |
| `AGENTS.md` | full block with a higher version | `newer` |
| `CLAUDE.md` | a second START marker | `broken` |
| `CLAUDE.md` | a symbolic link to `AGENTS.md` | `same-file` |
| either | `Instruction block: declined` recorded, no `--enable` | `declined` |

<!-- @trace
source: auto-write-uiux-director-instruction-files
updated: 2026-12-17
code:
  - uiux-director/README.md
  - docs/skills-usage.md
  - uiux-director/scripts/project-memory.mjs
  - uiux-director/references/project-memory.md
  - README.md
  - uiux-director/references/proactive-use.md
  - uiux-director/references/reading-list.md
  - uiux-director/references/build-rules.md
  - uiux-director/assets/DECISION_LOG.template.md
  - uiux-director/SKILL.md
tests:
  - uiux-director/scripts/test_project_memory.test.mjs
-->