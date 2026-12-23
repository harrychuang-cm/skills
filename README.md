# CM Skills

Reusable Cursor / Codex / Claude Code skills for UI implementation, engineering automation, executive presentations, and presentation review.

Open the visual guide at [`docs/skills-guide.html`](docs/skills-guide.html) for a simple overview of each skill, when to use it, and common prompts.

For designers, [`docs/designer-guide-storybook-to-production.html`](docs/designer-guide-storybook-to-production.html)（「從 Storybook 到上線」, Traditional Chinese）is an interactive walkthrough of how a Storybook prototype or the component library becomes production code: a scenario wizard that picks the route and the exact prompt to say, a six-station user journey, and simulated approval-gate dialogues. It is also published online at <https://claude.ai/code/artifact/392505bf-6e24-4299-9d4a-1e536a329a4b> (private to the owner until shared from the artifact's share menu).

For people who use Code Layer, [`docs/code-layer-guide.html`](docs/code-layer-guide.html)（「Code Layer 使用指南」, Traditional Chinese）is an interactive guide: a working simulator of the inspector that walks through six user journeys, an annotated tour of every control, the three scopes of a change, why a row is locked, how to read the result of an apply, an FAQ and a changelog. It is the one guide for the tool and is updated in the same change whenever the tool gains a feature.

## Skills

`agent-automation-orchestrate` is the automation entry point. Every other skill describes work to be done; that skill is what schedules it, runs it, and proves it finished.

Prototype-to-production work is split across **three ownership stages**, one skill per stage: `storybook-product-prototype` owns UI behavior, flow, fixtures, and contract expectations; `frontend-product-implementation` (web) or `native-product-implementation` (iOS/Android) assembles the real screens and delivers typed DataSource seams with mock implementations, never real data; `production-data-integration` wires real APIs, auth, cache, and persistence behind those seams. The Production Handoff names the third stage in its `Data Integration Ownership` field — an unknown owner is recorded as an open decision with someone assigned to resolve it, not guessed (a legacy handoff without the field is flagged as a warning).

Those stages expand into a **six-station pipeline** documented in `storybook-product-prototype/references/pipeline-stations.md`: prototype authoring → team demo confirmation → handoff finalization → frontend assembly in mock mode → data integration → visual and acceptance QA. Station 2 is a human stop that no automation can pass. Stations 1–3 are platform-neutral, so the web/native split happens only from station 4, and both branches emit the same `IMPLEMENTATION_MAP.md` format — stations 5 and 6 never need to know which branch ran. That reference also carries a ready-to-adapt `agent-automation-orchestrate` orchestration example.

### `agent-automation-orchestrate`

Bootstrap, guide, validate, run, resume, and inspect reusable engineering automation across repositories, keeping repository-specific instructions, verification, artifacts, and domain decisions in a project contract instead of the shared runner:

1. Resolve exactly one mode per request: `bootstrap`, `guide`, `run`, `resume`, or `status`. Inspecting, explaining, or reporting status is read-only and never starts a paid agent process.
2. Resolve the target root with `scripts/inspect-project.mjs`, then create or refine `.agent-automation/config.json` — vendor-specific CLI command, argv, preflight, timeout, and environment names in `runners`; project-specific instruction, companion skill, verification commands, and required artifacts in `tasks`. Credential values never belong in the contract.
3. Or use `guide` mode to reach the same contract through a plain-language, scenario-based interview aimed at designers, driven by the templates in `assets/scenario-templates/`.
4. Execute one configured task with ordered runner fallback across Claude Code, Codex, Cursor, or any other headless CLI, stopping fallback after the first zero-exit runner.
5. Check the project's verification commands and required artifacts, then write a sanitized, auditable run summary that `resume` and `status` read back.

Use this when a project needs a portable multi-agent automation contract, when a designer describes a repeatable design-to-engineering automation in plain scenario language, when an existing `.agent-automation/config.json` task should run or resume, or when adapting one automation workflow to a repository with different build, test, artifact, or framework requirements. `design-automation-hub-install` installs its Figma cleanup task on top of this skill rather than replacing it.

One-page navigation guide (zh-TW): `agent-automation-orchestrate/README.md`.

### `ds-governance`

Apply the target project's design-system rules before UI changes: discover tokens/themes, shared components, layout, motion, localization and verification surfaces. Preserve existing layers and platform conventions; reuse scoped approval and ask only for unresolved token or shared-component changes. Visual style comes from the product's design evidence.

The maintained source is [`ds-governance/SKILL.md`](ds-governance/SKILL.md). Cursor, Codex and Claude Code can read this file directly. To install the same source for all three agents, run from this repository:

```bash
node scripts/install_agent_skills.mjs --agent all --scope user --skill ds-governance --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill ds-governance
```

For an existing installation, inspect the diff before adding `--force`. For project scope, use `--scope project --project-root <product-repo>`. Naming a skill with `--skill` also installs the skills registered for it in [`scripts/skill-dependencies.json`](scripts/skill-dependencies.json), so an implementation skill that requires `ds-governance` brings it along; add `--no-deps` to install only the named skill. The opt-in `--record-usage` project delivery mode also records the skills used in that repo; see Usage below.

### `design-system-extractor`

Extract a reusable design-system package from screenshots, Figma references, exports, existing app folders, or prototype code:

1. Build evidence-backed design principles and design elements.
2. Define `ref -> sys -> comp` token architecture and token files.
3. Inventory components and write component token specs.
4. Generate static HTML documentation and run source/token/component audits.

Use this before implementation when the design system needs to be documented and reviewed as a source of truth.

The package's `ANTI_AI_STYLE_RULES.md` is written with `anti-ai-style` when that skill is installed; the extractor carries a baseline for when it is not.

### `anti-ai-style`

Find the places where a UI looks AI-generated and replace each one with a decision that belongs to the product. The skill treats the AI look as unmade decisions that a default filled in, so a pattern is judged by whether anything supports it, not by what it is: a gradient the product's own design uses stays, the same gradient added to fill an empty area goes. Removal alone is not a fix either; every finding names what replaces it.

1. Resolve the authority: the project's `design-system/ANTI_AI_STYLE_RULES.md`, then design evidence, then a stated direction, then the generic catalog. With none of the first three, write a short Design Direction before building or judging.
2. Collect candidates from the source (`scripts/scan_ai_tells.mjs`, 18 mechanical tells with `file:line`), from the rendered result, and from the copy and data.
3. Give each candidate a verdict (`evidenced`, `chosen`, `default`, `wrong genre`, `open`) and plan fixes in decision order: genre, content, hierarchy, density, type, color, surface, decoration, motion.
4. In `fix` mode, apply at the right layer (token, shared component, composition, page) under the project's design-system approval gates, then re-scan and re-check the rendered result.

Four modes: `review` (default, read-only report), `fix`, `prevent` (state the decisions before generating UI, self-review after), and `rules` (write a project's `ANTI_AI_STYLE_RULES.md`). The tell catalog lives in [`anti-ai-style/references/tells.md`](anti-ai-style/references/tells.md) with stable IDs across content, layout, type, color, surface, decoration, and motion; when you name a new tell, only that file and the scanner change. `design-system-extractor` uses this skill to write its project rules file and keeps a baseline reference for when it is not installed.

```bash
node anti-ai-style/scripts/scan_ai_tells.mjs <ui source path> --rules design-system/ANTI_AI_STYLE_RULES.md
```

Scanner hits are candidates, not verdicts. Tell IDs listed in the project file's `Evidenced Exceptions` table are reported as allowed instead of as findings.

Use this before generating UI, when a screen or prototype looks templated or vibe-coded, or when someone says 去 AI 味、很 AI、罐頭感. Not for pixel comparison against a reference; that is `ui-pixel-align-report` and `ui-compare-to-reference`.

Guide for people: [`anti-ai-style/README.md`](anti-ai-style/README.md) (zh-TW) and [`anti-ai-style/README.en.md`](anti-ai-style/README.en.md) (English).

### `ui-compare-to-reference`

Compare an implemented UI against a reference, then apply the visual fixes. The reference can be a Figma frame, a design export or screenshot, or **another platform's source code** — a web implementation used as the truth for an app, or an app implementation used as the truth for web. Project-agnostic: it discovers the target repo's references, routes, components, Storybook stories, styling system, and design tokens before editing.

Supported target examples:

```text
reports/design-pixel-align/wallet/findings.json
https://www.figma.com/design/...?node-id=1-234 src/screens/WalletHome.tsx
apps/web/src/pages/Wallet.tsx apps/mobile/src/screens/WalletHome.tsx
screen-2.png http://localhost:3000/dashboard
screen-2.png src/pages/Dashboard.tsx
http://localhost:3000/dashboard
Dashboard.stories.tsx
```

Fixes are layered — token/theme, then shared primitive, then composition, then page-only — and classified before they are applied, so genuine platform adaptations (font substitution, touch-target minimums, safe areas, density across form factors) are not "fixed" into bugs. `references/apply-to-platform.md` covers how to express each correction idiomatically in web, React Native, Flutter, SwiftUI, and Compose.

Use this when an app or web UI does not match its design, when porting a screen between web and native, or when repairing layout and token drift.

### `ui-pixel-align-report`

Audit an implemented UI against a design or code reference and produce a screenshot-backed pixel alignment report. Same six comparison directions as `ui-compare-to-reference`; this skill produces evidence rather than edits, and its `findings.json` is the handoff into the fix skill.

Rather than eyeballing two surfaces, it extracts **both** sides into a platform-neutral UI Spec and diffs the specs:

```text
reference ──┐
            ├─► UI Spec ──► parity-aware diff ──► candidates ──► review ──► findings.json ──► HTML report
implement ──┘
```

1. Extract the reference — Figma MCP first for exact values and variable names, image measurement only as a fallback (recorded as `estimated` fidelity).
2. Extract the implementation, preferring a measured rendered surface over source reading.
3. Diff with `scripts/diff_spec.mjs`, which matches nodes, compares with unit-aware tolerances, and applies `assets/parity-policy.json` to classify each difference as drift, accepted adaptation, required adaptation, or ignored.
4. Review the candidates, add per-finding crops, and render with `scripts/generate_report.mjs`.

Expected report inputs include:

```text
https://www.figma.com/design/...?node-id=1-2 http://localhost:3000/dashboard
https://www.figma.com/design/...?node-id=1-2 src/screens/WalletHome.tsx
apps/web/src/pages/Wallet.tsx apps/mobile/src/screens/WalletHome.tsx
reference/dashboard.png Dashboard.stories.tsx
```

Use this when you need reviewable evidence, design QA documentation, cross-platform parity audits, or a handoff artifact before applying visual fixes.

### `ui-screenshot-to-storybook-product`

Turn a UI screenshot, mockup, or Figma export into a token-backed implementation workflow:

1. Parse the image into reusable UI building blocks.
2. Map blocks to existing design-system components and tokens.
3. Build or extend Storybook, or the project's equivalent component catalog, first.
4. Compose product screens from documented components.

Use this when implementing a new screen from an image and you want reusable components, documented examples, and token-backed styles to remain the source of truth.

### `design-system-to-storybook`

Build or update Storybook from an already extracted design-system package:

1. Read `design-system/` Markdown specs and `tokens/`.
2. Map token layers and component specs into the target product repo.
3. Install and configure the Figma export addon for compatible React Storybook 10 projects. Its Visual Comments let reviewers pin comments on a Story; a comment marked **Tracking** carries an analytics requirement, and the report's `Copy tracking prompts` hands every open Tracking comment to a coding assistant as one request (event name, parameters, recording timing, value definitions). Commenting is press `C`, click, type beside the pin, `Cmd/Ctrl+Enter`: no meeting has to be started first, and saving does not reload the preview. In the panel's **Meetings** list, each meeting with comments on the current Story has a **View** switch: turning it on lays that meeting's comments and numbered pins over the Story (one meeting at a time, closed meetings included, all switches off by default), and the panel copies that meeting's open Tracking comments without leaving the Story.
4. Plan large inventories into dependency-aware batches when there are many components.
5. Create or update Storybook foundations, shared components, and stories.
6. Verify each batch with Storybook, lint/typecheck, tests, or visual checks.
7. Check finished components with `audit_storybook_gates.mjs`: state coverage, parity report, dependencies, component document, story, Autodocs, and implementation-map entry. `next_component.mjs` prints the next component with its records, so a long build can resume without rereading the whole plan.

Use this after `design-system-extractor` when the extraction is complete and you want the design-system documentation to become a token-backed component catalog in a product project.

### `figma-sync-back`

Detect which Storybook stories need updating from Figma-side edits and produce a routed sync-back report — the reverse direction of the export pipeline above. Classification only; it never modifies product code:

1. Build the story-to-node mapping from `component-review-status.json`, the shared plugin data the importer plugin (≥ 1.10.0) writes on every import (`storybook/storyId`), or name matching as a low-confidence fallback.
2. Run a deterministic three-way comparison per story with `scripts/compare_payload_baseline.mjs`: base = the synced baseline payload (frozen by the review-server's promote endpoint), ours = the current Storybook export, theirs = the current Figma state normalized into a figma-facts JSON.
3. Classify each story — `synced`, `figma-only`, `code-only`, `conflict` — after filtering out known exporter fidelity noise (font metrics, sRGB clamping, raster caps); suppressed diffs stay in the report for audit.
4. Route every real difference: token changes to `design-system-extractor`'s Late-Arriving Authoritative Source Pass, visual changes to `ui-compare-to-reference`, structural changes to manual handling.
5. End with the promote commands that freeze the new baseline once the user confirms both sides match again.

Use this when components or pages exported with the `design-system-to-storybook` Figma export addon were refined in Figma and you need to know what changed, in which direction, and how each change should flow back.

### `storybook-product-prototype`

Create PRD-led product prototypes and implementation handoff docs — for web and native targets alike — in Storybook:

1. Turn a product idea into PRD, Flow Spec, UI Spec, Data Spec, Production Handoff, and Acceptance Criteria.
2. Scaffold a prototype folder with typed route metadata, deterministic fixtures, and Storybook story files. Every fixture group is written twice — as `.ts` and as `fixtures/<group>.json` — so native platforms and mock adapters read the JSON directly instead of hand-translating it.
3. Attach `parameters.prototype` metadata for Story, Docs, Data, and UI Flow review.
4. Validate that docs, frontend handoff, flow routes, transition metadata, fixtures, and story wiring stay consistent.
5. Freeze a versioned handoff: `--handoff-ready` refuses a handoff whose `🚧 擋開工` (blocking) decision list still has an open item or whose `docs/flow.json` is stale; on a fully passing run it writes `docs/HANDOFF_MANIFEST.json` (per-doc sha256, route/fixture snapshot, Review Status, an incrementing changelog version annotated with `--changelog "<summary>"`), and `--verify-manifest` catches docs edited after the team confirmed the demo — it lists the drifted files and exits non-zero.
6. Export machine-readable contracts: `scripts/export_prototype_contracts.py` turns the CSS `--proto-*` alias block into `docs/TOKENS.json` (W3C DTCG) for downstream token codegen, and `scripts/export_flow.py` writes `docs/flow.json` (canvas layout fields stripped) and can generate a Swift route `enum` (`--swift`) or Kotlin sealed class (`--kotlin`) navigation skeleton.

Acceptance criteria carry stable IDs across all three stages — `AC-S-*` (Storybook), `AC-H-*` (handoff), and a new `AC-P-*` product section whose entries are tagged `(assembly)` when mock mode can verify them or `(integration)` when they need real data. The validator checks ID format and uniqueness.

Flow contracts gained four optional fields — Route `params` and `deepLink`, Transition `presentation` (push/modal/sheet/fullscreen/replace) and `backBehavior` (pop/popToRoot/dismiss/none) — which promote the Flow Spec's Production Navigation Map to a Route id × Web path × iOS destination × Android route table; existing prototypes need no changes. For multi-platform handoff, `meta.components` takes an optional `targets` field (web/ios/android, `null` meaning "needs building") and the Prototype To Frontend Map supports split `Scope(web)` / `Scope(app)` columns. API contracts gained a `Semantics` column covering pagination, sort/filter, freshness, mutation (idempotency, optimistic updates), and error taxonomy.

An analytics requirement that starts as a Tracking visual comment on a Story enters the Data Authority registry only as a `proposed` `analytics` contract; the comment, demo confirmation, or an implemented call never confirms it.

Use this when a team wants a clickable Storybook prototype and an implementation handoff before production repo work.

### `frontend-product-implementation`

Implement frontend products and features from handoff docs:

1. Read PRD, Flow Spec, UI Spec, Data Spec, Production Handoff, Acceptance, and Implementation Guide docs, checking the Review Status gate first — a `pending` status or a missing section stops the work with a question, doubling up with the prototype-side validator.
2. Inspect the target repo to detect routes/screens, design tokens, shared components, Storybook, i18n, data patterns, and tests.
3. Follow the repository's `ds-governance`: reuse tokens/components first, carry forward scoped authorization, and resolve missing-token or shared-component decisions before affected changes.
4. Build greenfield products or add features to existing products behind mock data adapters — a `<Feature>DataSource` interface with a `Mock<Feature>DataSource` implementation, one method per fixture group.
5. Accept in mock mode at the flow level: the primary journey and every branch state must run in the product environment on mock adapters, with every transition interactively reachable, before the work counts as done.
6. Write `IMPLEMENTATION_MAP.md` with its four fixed sections (Consumed Manifest, Route Outcomes, Acceptance Traceability, Data Adapter Seams) and audit it with `scripts/validate_implementation.py` — route outcome coverage, evidence paths that actually exist, resolved AC-P `(assembly)` entries, and consumed manifest hashes that have not drifted.
7. Verify with the repo's typecheck, tests, build, Storybook, or app preview commands.

Real data is never wired here, under any circumstance — the earlier "unless the user asks" exception is gone. Once the DataSource interfaces and mocks are delivered, the replacement work and its contracts are handed to the named third stage (`production-data-integration`, or the team the handoff names).

Visual parity covers **every Scope B (newly built) screen**, each compared side by side with the prototype, not just newly built components. Scope A (already shipped) screens are explicitly excluded — prototype fidelity is not a reason to change a live screen. Token bootstrapping now looks at `docs/TOKENS.json` (DTCG) first, and its output format table adds SwiftUI and Jetpack Compose rows.

Use this after `storybook-product-prototype` or any equivalent handoff when you want the docs to become frontend product code while preserving design-system governance. This skill keeps the web targets; native targets go to `native-product-implementation`.

### `native-product-implementation`

Implement the same handoff docs on native targets — iOS SwiftUI and Android Jetpack Compose. It is the sibling of `frontend-product-implementation`: identical handoff contracts and identical gates, different execution layer.

1. Resolve the native architecture from repo evidence — `.xcodeproj` / `.xcworkspace` / `Package.swift`, or `settings.gradle(.kts)` / `AndroidManifest.xml` — inheriting a clear existing app without re-asking, and never re-platforming on a feature request.
2. Inherit the shared contracts verbatim: doc reading order, the Review Status gate, Scope A/B/C/U classification, the Consumed Manifest record, the four `IMPLEMENTATION_MAP.md` sections, and acceptance-ID traceability.
3. Generate tokens from `docs/TOKENS.json` into SwiftUI `Color`/`Font` extensions or a Compose theme object.
4. Map flow navigation semantics onto the platform: every `presentation` value has both a SwiftUI and a Jetpack Compose counterpart — `push` is a `NavigationStack` path append or `navController.navigate(route)`, `modal` a blocking modal presentation or a dialog destination, `sheet` a `.sheet` or a Material bottom sheet, `fullscreen` a `.fullScreenCover` or a full-screen dialog destination, and `replace` a path-root replacement or `navigate` with `popUpTo(...) { inclusive = true }`. `backBehavior` (pop / popToRoot / dismiss / none) has its own two-platform table; both tables live in `references/implementation-workflow.md`.
5. Verify with `xcodebuild build` / `test` and `swiftlint`, or `gradlew assembleDebug` / `test` / `lint` and `detekt`, plus a simulator or emulator smoke run.

As with the web sibling, real data wiring is out of scope: it delivers a `<Feature>DataSource` protocol/interface with a Mock implementation reading `fixtures/*.json`, and hands the replacement to the named data-integration owner.

Maturity note: the mechanism is complete, but this skill has **not yet been run end to end against a real Xcode or Gradle project**.

### `production-data-integration`

Stage 3 of the prototype-to-production chain: replace the mock adapters the assembly stage delivered with real API clients, auth/session, cache, storage, persistence, and environment configuration, then prove the swap with contract tests. Previously the prototype pointed real integration at the "receiving implementation" while `frontend-product-implementation` declared it out of scope, so nobody owned it; this skill fills that gap.

Four fixed inputs:

1. The Production Handoff's API And Data Contracts table, including its Adapter interface and Semantics columns.
2. The Implementation Map's Data Adapter Seams table.
3. `fixtures/*.json`.
4. The Data Spec's `Data Schemas (JSON Schema)` section.

Contract tests are the gate, one set per fixture group: validate real responses against the JSON Schema, assert the UI error-state mapping for every error-taxonomy class (retryable / non-retryable / needs re-auth), cover each Semantics entry with at least one behavioral assertion, and use `fixtures/*.json` as the golden shape reference — comparing field types, not values. It reuses the project's existing test framework and introduces no new one.

The boundary is strict: it never changes UI behavior, route flow, components, or tokens. When a contract and the real API disagree it reports back and amends the handoff docs rather than patching the UI in place, and when an endpoint or auth scheme is unknown it stops and asks the named owner instead of inventing one.

Use this after `frontend-product-implementation` or `native-product-implementation`, or whenever a Production Handoff names a data-integration owner.

### `storybook-tools-install`

Install and bind a suite of generic Storybook「Tools」pages into any React + Vite Storybook project — currently the Component Coverage Analyzer and the Component Timeline:

1. Copy the bundled template verbatim, per tool (all tools by default, or a named subset): the Component Coverage Analyzer (tool UI, dev API vite plugin, check scripts, companion `component-coverage-analyze` / `component-coverage-implement` project skills) and the Component Timeline (git-derived component birth dates joined with the catalog, live story previews, build/check scripts).
2. Install both companion skills from one upstream source into shared `.agents/skills/` paths for Cursor/Codex and byte-identical `.claude/skills/` mirrors for Claude Code.
3. Generate a project-specific component catalog by reading the target project's components and stories (the AI binding step — see `references/catalog-authoring.md`).
4. Wire `.storybook/main.ts` (`viteFinal` plugin + `staticDirs`), create the `outputs/component-coverage/` data directory, and verify end to end (checks, skill hashes, typecheck, dev API, tool page, static build).
5. Update a previously installed copy via the `TEMPLATE_MANIFEST.json` version, overwriting only template-owned files and retiring obsolete managed skill mirrors safely — including upgrading legacy component-coverage-only installations to the multi-tool layout.

Use this to bring the Storybook tools suite — the UI-image/PRD → coverage report → developer review → implementation workflow, and the component timeline page — to a new Storybook project.

Developer-facing install & usage guide (zh-TW): `storybook-tools-install/README.md`.

### `storybook-code-layer`

Install, check, update and remove Code Layer — a Figma-like design mode inside a Vite-based Storybook:

1. A toolbar toggle turns on a selection mode: click a rendered element, drill in with a double-click or Enter, and read its layout, spacing, size, appearance, fill, stroke and typography in an inspector that floats over the canvas (draggable, collapsible, and it leaves Storybook's own panels alone). Each property is one compact row — icon, value, token — traced to the declaration and the token chain that sets it; explanations and file locations are on demand.
2. Click a value to re-bind it to another existing token at the reach you choose (only here, this component, or — when the project opens it — the whole system), with a live preview; nothing is written until Apply. On a flex container, the direction, alignment, distribution and wrapping rows open a fixed list of options instead: these are CSS keywords, not tokens, so the chosen keyword replaces the declared one, or one declaration is appended to the rule that declares the element's `display`.
3. Apply writes the token source of truth and its mirror, the component stylesheet and the matching Token Contract row of the component specification in one journaled transaction, runs the project's token checks on a candidate tree first, then verifies that the page shows what the files say. Undo restores the exact bytes; a reverse apply handles files edited since.
4. Optionally (off until a person enables it for the project and the machine), a dialog beside the inspector sends a plain-language request about the selected element to a local agent CLI (Claude Code by default, Codex as an opt-in fallback) through `agent-automation-orchestrate`. Every request is approved outside the browser (a native macOS dialog whose default is deny, or a one-time code printed in the Storybook terminal), the agent works on a copy of the workspace, and a scope gate accepts only modifications of existing files in the allowed set (writable token sources, component files, component specifications); an accepted result is imported as one undoable apply, anything else leaves the project unchanged. Request text is never written to the journal or returned by any route.
5. The installer derives a project binding from evidence for a person to confirm, copies a versioned template, wires `.storybook/main` with one array element, and tracks everything in a receipt so `--update` never overwrites local changes and `--uninstall` removes only what it added.

Use this when a design-system Storybook (three-tier `ref → sys → comp` tokens) should let designers adjust token bindings on the rendered component and have the change land in source. For values, colors and type it only re-binds existing tokens and never invents a value; for layout it writes only keywords from a fixed list. Requires Chromium for the panel; exists only in `storybook dev`.

Usage guide (zh-TW): `storybook-code-layer/README.md`.

### `design-automation-hub-install`

Install the project-neutral Design Automation Hub into an explicit target repository:

1. Preview a zero-write plan and validate the versioned template inventory.
2. Reuse the canonical `agent-automation-orchestrate` dependency from the same complete `cm-skills` checkout.
3. Install the Figma Plugin, portable standalone/compatible Coordinator, deterministic cleanup checker, and byte-identical `figma-design-automation` skill mirrors.
4. Add only the `figma-cleanup` task to an existing valid project automation config while preserving runners and unrelated tasks.
5. Update managed files with receipt-based collision protection and keep the Figma Desktop manifest import as an explicit manual handoff.

Use this when another project needs the same safe Figma cleanup → AI plan → human confirmation workflow without copying the product repository or embedding a second generic runner.

Install & usage guide (zh-TW): `design-automation-hub-install/README.md`.

### `pipeline-board`

Render a designer-readable automation pipeline board as one self-contained HTML file, derived entirely from evidence already on disk:

1. Declare the pipeline order, candidate sources, and handoffs in a per-project sidecar definition (`.pipeline-board/pipeline.json`, seeded from `pipeline-board/assets/default-pipeline.json`).
2. Build a derived status object with `scripts/build-pipeline-status.mjs` — source presence, produced vs verified stages, satisfied / blocked / stale handoffs, pending designer decisions, and honest run progress from the orchestrator's durable summaries.
3. Render `scripts/render-pipeline-board.mjs` into a single HTML file that opens over `file://` with no server, port, install, or network, and never contains prompts, credentials, or environment values.

The board is read-only: it starts nothing, animates nothing, and shows "possibly stopped — please confirm" instead of fake progress when a run record goes quiet past its timeout.

Use this when a designer needs to see what an automation pipeline does, where it currently stands, and when it is their turn — without reading Markdown contracts, run summary JSON, or asking an engineer.

### `portfolio-dashboard`

Aggregate many projects' pipeline boards into one self-contained overview dashboard:

1. List the tracked projects in a portfolio definition file (`portfolio-dashboard/assets/default-portfolio.json` is the starting point; each entry is an id, a display name, and a project root).
2. Build with `scripts/build-portfolio-status.mjs` — it re-runs the existing `pipeline-board` commands per project and derives one attention item per card by fixed priority: possibly-stopped run → first unmet or stale handoff → pending designer decisions → healthy.
3. Render `scripts/render-portfolio-dashboard.mjs` into one HTML overview: one card per project with its current stage, why it is stuck, and a link to that project's own board, all inside a single shareable output directory.

A project whose root is missing or whose definition is invalid becomes an error card with a stable error code instead of aborting the batch. Like the per-project board, the overview is a read-only static snapshot: no server, no port, no run button, no polling.

Use this when a designer watches several automated projects and needs one page answering which project is where and who is blocked.

### `executive-presentation`

Help UIUX designers turn meeting notes, source material, or a feature idea into a plain-language product proposal. [Skill instructions](executive-presentation/SKILL.md) take a UIUX product director's perspective: explain the recommendation and product value, the user problem and priority, the proposed approach with reference cases, and the next steps with a way to check the improvement.

The default output is four slides of Traditional Chinese Markdown content, ready to paste into a presentation tool. The skill checks support for key claims, uses available authorized search tools to fill evidence gaps, and aims to find one or two relevant cases with readable sources. It asks for missing screenshots or links while continuing independent drafting, respects source restrictions, and explains unavailable tools or documents. Design references are distinguished from measured outcomes; missing data and proposed commitments stay explicit. Explicit requests for another language, length, or file format override the defaults. File generation uses capabilities available in the host environment.

Install only this skill for all three agents, from the repository root:

```sh
node scripts/install_agent_skills.mjs --agent all --scope user --skill executive-presentation --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill executive-presentation
```

Invocation examples (append your topic or source material):

| Agent | Prompt |
|---|---|
| Codex | `使用 $executive-presentation，將以下新功能想法整理成白話的四頁產品提案，補找參考案例並說明產品價值：…` |
| Claude Code | `/executive-presentation 將以下新功能想法整理成白話的四頁產品提案，補找參考案例並說明產品價值：…` |
| Cursor | `/executive-presentation 將以下新功能想法整理成白話的四頁產品提案，補找參考案例並說明產品價值：…` |

You can also ask the agent to use `executive-presentation` by name. If a running session does not discover the newly installed skill, start a new session or reference its `SKILL.md` directly.

### `uiux-director`

A UI/UX design director and motion designer for a product team: product managers, designers, and engineers. [Skill instructions](uiux-director/SKILL.md) clarify who the product is for and why, research comparable products with sources, and record a design direction and an experience map as durable documents in the target project's `product-design/` folder (`PRODUCT_BRIEF.md`, `DESIGN_DIRECTION.md`, `EXPERIENCE_MAP.md`, `DECISION_LOG.md`), so later sessions in any agent continue from them. Unlike an agent's own memory, which holds what one tool knows about one person and stays in that person's account or machine, these documents hold the product's decisions, live in the repository, and are read by the whole team and every agent; unlike a spec folder such as `openspec/`, which says how each feature behaves and how it is verified, they cover who the product is for, how it looks, and how people move through it (compared in `uiux-director/README.md`). A managed block in the target's `AGENTS.md` and `CLAUDE.md` points agents to those documents; once the skill is in use in a project it writes that block into both files without asking, creating a missing `AGENTS.md` and a `CLAUDE.md` that holds the line `@AGENTS.md`, so Cursor, Codex, and Claude Code use the skill without being named, says in one sentence which files it wrote, and writes nothing again after the user has the block removed. It asks separately for the product's own brand materials (design evidence) and for websites, apps, or screenshots the PM likes (direction, with a follow-up on what they like about each, translated into what to borrow and what not to borrow); supplied screenshots are kept in `product-design/references/`. In `review`, the PM can choose a persona walkthrough: the AI drafts one to three personas from the target users (saved as `product-design/PERSONAS.md` after the PM confirms), plays them on the running product using only what the screen shows, records each step with a screenshot and a simulated thought, turns the places they get stuck into findings, and has the same persona repeat a task after its fix; it is labeled as an AI simulation, not testing with real users, needs a running product, and stops before irreversible actions. When the team has a designer, the skill brings them into the decisions instead of replacing them: the PM's choice makes a direction usable, the designer's check settles it, and a waiting check never blocks.

Eight modes, one per request:

| Mode | For | Output |
|---|---|---|
| `discover` | Shaping a product from an idea | The four documents and `product-design/direction-comparison.html`, which shows the same content in two or three candidate directions, each with a design concept, one or two signature elements, a motion character that its demo plays when the viewer presses the primary action, a steadier or bolder label, and its own composition, plus real reference products and source links; below the candidates, the product's three to five drafted design principles |
| `build` | Making screens inside the recorded direction | The requested UI carrying the recorded signature elements, with choices the documents leave open decided by the recorded design principles; guardrails add at most two sentences of advice and never block; motion from the recorded motion plan; when the screen can be rendered, one self-check pass against the craft checklist, reported in one sentence, and a motion check that says how far it went |
| `review` | Checking a half-built or vibe-coded product | `product-design/reviews/<date>-review.md` with P0/P1/P2 findings, each with its basis, plus `<date>-review.html` for people with a real screenshot of each finding's screen (before and after once fixed); no UI source changes |
| `fix` | Applying the findings the PM selected | UI-only changes; data structures, state, API calls, and event logic stay untouched; each selected finding's outcome (fixed or deferred with the reason, files changed, how it was verified) is appended to the review report's Fix Log |
| `feature-change` | Adding, removing, parking, or moving a feature | An impact check on navigation and core-task depth before the change |
| `designer-check` | Bringing the team's designer in | `product-design/designer-checks/<date>-designer-check.md`: at most seven questions sized for 30 minutes, each a choice with a suggestion; answers are written back as `confirmed (designer)`; no UI source changes |
| `handoff` | Briefing a person who joins the product or takes over a role | `product-design/handoffs/<date>-<role>.md`: what waits for them, what is settled, recent changes, and what matters for their role, plus a short briefing in the reply; no UI source changes |
| `story` | Showing a team how a screen or a feature came to look the way it does | `product-design/stories/<date>-<name>.html`: one page of slides to present from, each step with the screen before and after, what changed, why, and who decided; an MP4 of it when asked; no UI source changes and no log entry |

Proactive use is described in `uiux-director/references/proactive-use.md`. The skill applies without being named to any request that makes or changes something users see (a screen, a page, navigation, a feature's entry), and never to backend, data, script, or test work. In a project with no direction yet, the first such request gets one question, once per project (review first, direction first, do it now, or not in this project), and the answer is recorded as a `Status:` line in the managed block. 「在這個專案啟用 uiux-director」 writes that block without an interview, so a lead can commit it for the whole team. With documents in place, the skill states a feature's impact before adding it, looks at a rendered screen after changing it, and offers a review in one sentence when five or more screens have none or the PM mentions a release: at most one offer per reply, once per session each, never blocking.

Projects that run features through Spectra or OpenSpec change proposals are connected by `uiux-director/references/spec-changes.md`, and only when the spec folder (`spec_dir` in `.spectra.yaml`, otherwise `openspec/`) has a `config.yaml`. After the PM agrees, the skill adds marked rules from `uiux-director/assets/spec-rules.snippet.yaml` to that file, so a proposal that touches screens, navigation, or a feature's entry states its experience impact, and its task list ends with three closing tasks: update `EXPERIENCE_MAP.md`, render and recount, and log the change by name. The skill verifies that the rules still load and restores the file when they do not. `feature-change` can hand its impact check to the proposal step as a brief and record the feature as `planned`. Nothing requires Spectra to be installed, and a project without a spec folder is unaffected.

Visual character is handled by `uiux-director/references/visual-craft.md`. A feeling word from the PM (沉穩, 專業, 高級) is not rejected: the skill asks what it has to make this audience feel or do, translates it into concrete moves, and records the word with them; the word alone is still not a reason. Every direction states a design concept and one or two signature elements, which are treatments of the product's own content that pass a removal test and a swap-the-logo test, never decoration; they are recorded in `DESIGN_DIRECTION.md` › Concept And Signature, beside the unchanged eight decisions. Candidates on the comparison page share content and the primary action but may differ in composition, never in hue alone, and stay distinguishable in the page's greyscale view (`#no-color`). Each demo is a finished screen at the device viewport (status bar, top bar with its actions, navigation, one icon family, the charts and images its content has), not a sketch; material that does not exist yet is replaced by the nearest real asset and named as a stand-in. After the PM chooses, the chosen demo is saved as the direction's reference screen (`product-design/reference-screens/`, recorded in `DESIGN_DIRECTION.md` › Reference Screen), and later screens are held to its finish. The file's numbered craft checklist (V1–V15: one lead, type contrast, Chinese typography, spacing rhythm, alignment, proportion, shape and surface, color restraint, icons, data display, state voice, signature present, swap test, typeface, reference finish) is used by `build` and `fix` for a one-pass self-check on the rendered screen, limited to the request and skipped with a stated reason when nothing can be rendered, and by `review` for findings that cite the check ID. Material Design 3 baseline type sizes and corner steps are a starting ladder: the direction records its type and shape character.

Typefaces follow `uiux-director/references/typeface-plan.md`. Decision 5 (Type) records a typeface plan under Token Plan › Typescale: the brand and plain role faces (body and data text only in a 黑體 or 明體), the figure face, the weights in use, the two font stacks, the delivery (system faces only, or shipped files with measured sizes), and the license (read at its source, or `unverified`). System faces are the default; a loaded face goes to the brand role, and no font file, package, or font service link is added without asking. The comparison page never loads a font from the network: a face shows when the computer has it or its files are in `product-design/fonts/`, and the page writes under each candidate whether the intended faces are present and what stands in. V14 checks the rendered face, weights, and figures.

Liked references are studied with `uiux-director/references/reference-study.md`: starting from what the PM likes, two to four readings (composition, type contrast, typeface, spacing rhythm, density, color proportion, shape and surface, alignment, motion), each labeled `measured (live page)`, `measured (screenshot)`, or `estimated`, carried into this product as relations rather than the reference's numbers, never borrowing identity, and recorded in `PRODUCT_BRIEF.md` › PM References › Reference Study. `node uiux-director/scripts/reference-measure.mjs <image.png> [--scale <n>] [--region <x,y,w,h>] [--json]` reads a PNG screenshot with Node built-ins only and reports color shares (neutral, tinted, chromatic, hue groups), content bands with the gaps between them, and left edges.

Build replies and records follow `uiux-director/references/build-rules.md`. A `build` reply has at most four parts with fixed limits: the result (three sentences), one sentence on what was checked on the rendered screen and its motion, two sentences of director advice, and one question. What the PM asked for in words is recorded as `confirmed` and what the agent chose to carry it out as `unconfirmed`, with one Open Question row per request. The same file and the references it points to settle the cases the build steps left open: a feature already listed as `planned` is built in `build` after a recount, a control that needs data the product lacks is built on sample data kept apart with a note for engineering, sizes are tokens while a 1px hairline and a breakpoint stay literal, a request about one screen never changes a shared token, and a project with a missing instruction file gets it written without a question, with one sentence after the result.

Project memory is handled by `uiux-director/references/project-memory.md`. Fine-grained decisions become the product's own conventions in `product-design/DESIGN_CONVENTIONS.md`, one row each under Layout, Wording, Color Use, Type Use, Components And Patterns, and States And Feedback: a rule the PM states is recorded as `confirmed`, a correction that will come up again or a choice the agent repeats on a second screen as `unconfirmed`, and the reply says in one sentence what was recorded. Later screens follow the conventions without being told and do not record those choices again; a request that differs from one is still done, as an exception or a change of the rule. What has to be read stays bounded: five core documents before UI work and everything else only when needed, two-sentence log entries whose reason, when it comes from someone's plain words, names the design idea in easy design terms and ends with their words, at most 30 characters (`uiux-director/references/design-terms.md`), at most 30 entries and 20 answered questions in `DECISION_LOG.md` with older rows moved unchanged to `product-design/log/<YYYY>.md`, twelve conventions a section, and an offer to go through the PM's open questions in one pass at eight. `uiux-director/scripts/project-memory.mjs` (`status`, `rotate`, `refresh-block`, `write-block`, `redesign`) does the counting and the moves, replaces an instruction block written by an earlier version of the skill, and writes the block into `AGENTS.md` and `CLAUDE.md`; `uiux-director/scripts/test_skill_consistency.test.mjs` checks the skill's own links, heading references, limits, and checklist IDs.

Roles and handoff are handled by `uiux-director/references/roles.md`. `DECISION_LOG.md` holds a Team section that says who decides `product`, `design`, and `engineering`. The skill knows the person in the conversation from what they say or from the Team row that matches the git user name, and otherwise asks once (with the document language question in `discover`, after the result in every other mode). It fits what it says to that person, and a person confirms only inside their areas: a request outside them is still carried out, recorded as `unconfirmed` with who asked, and left as an open question for whoever decides it; a constraint stated by engineering is recorded as `confirmed (engineering)`. A seventh mode, `handoff`, writes one page to `product-design/handoffs/` for a person who joins or takes over (what waits for them, what is settled, recent changes, what matters for their role) and updates the Team section. A question about why or how something is designed is answered from the documents without resolving a mode, and changes none of them. `scripts/project-memory.mjs status` reports the team and whether the git user is on it.

Skill routing is described in `uiux-director/references/skill-routing.md`, which names every skill in this repository: the three companions, the skills used on demand (extracting a design system, Storybook components, building from a mockup, production implementation for web and native, real data, comparison against a design file, presentations), the skills it never suggests, and the two it uses that are kept elsewhere. Each row says when the skill is the right tool, which `product-design/` documents it is handed, what it returns, and where the director takes the work back. A skill that is installed is used when a request asks for what it does, with one sentence naming it. A missing one is installed with `--skill <name> --missing-only` only when the request asks for exactly what it does; a skill that would only help with a next step is offered in one sentence and installed after a yes. It never passes `--force` and never installs a name the table does not hold. A consistency test fails when a skill folder is missing from the table. Its section The Route sets out the order most products follow (direction, design system, component library, prototype, production, real data): `project-memory.mjs status` prints a `skill route` line naming the next station from what the project holds (three or more UI source files, `design-system/` documents, a `.storybook/` folder or story files, a prototype's `PRODUCTION_HANDOFF.md`), and the director offers that skill in one sentence only at the moment the section gives for it (Offers row 4). A project that says not to offer one again gets a `Skill offers declined:` line in `DECISION_LOG.md`; the line never adds to the `due` list.

A project adds its own skills through `product-design/SKILLS.md`, described in `uiux-director/references/skill-registry.md`. Asked to register a skill (「把 dataviz 接進 uiux-director」), the director reads that skill's `SKILL.md`, shows a draft entry, asks one question, and writes nothing before a yes. An entry names one or more of nine slots, each a step of `SKILL.md` (`discover.research`, `discover.direction`, `build.before`, `build.compose`, `build.check`, `review.checks`, `fix.recheck`, `feature-change.impact`, `on-request`), and a `When` condition; only when both hold is the skill read and used, at most two at one slot. An entry can also replace a companion or on-demand skill (`Relation: replace anti-ai-style`) or turn a routed skill off (`disable`); `project-memory.mjs status` shows both in every session, and `project-memory.mjs skills <project root>` lists each entry with what is wrong with it. A registered skill ranks with the companions, below confirmed design entries, and is bound by the mode's limits. Registering never installs anything, because the file is cloned with the repository: a skill that is not on the machine is skipped and named once. When a reply's work is exactly what an installed, unregistered skill is for, the director offers in one sentence to register it, after every other offer and at most once per session.

The component library is handled by `uiux-director/references/component-library.md`. In a project with a component library (usually Storybook), `uiux-director/scripts/component-library.mjs scan` finds the Storybook configuration, every story file, a `componentCatalog.ts`, component specifications, and components without a story, and prints a fingerprint; `usages <Name>` lists the files that compose a component. The director writes `product-design/COMPONENT_GUIDE.md`: what each component is for and not for in this product, and recipes (`REC-<n>`) for composites, modules, screens, and features, recorded and confirmed the same way as conventions. `build`, `fix`, and `feature-change` compose from recipes and components and never rebuild a library component locally; a missing variant becomes a Gaps row for the `ds-governance` Composition Gate. `project-memory.mjs status` prints a `component library` line and lists `component-guide` or `component-guide-behind` when the guide is missing or its fingerprint no longer matches the library. When the project has a library, `review` adds CL1 to CL3: a component rebuilt or restyled on a screen, a component used against its Not for, and one composition built two ways without a recipe.

Inspiration research is handled by `uiux-director/references/inspiration-research.md`. During `discover` research, and in `feature-change` when a feature brings a pattern the product does not have yet (no screen, convention, or recipe covers it), the director looks at how shipped products solve it on design platforms such as Mobbin, Page Flows, Pinterest, and Dribbble, says in one sentence where it is looking without waiting, and groups what it saw into two or three patterns. It browses only through a tool that drives the person's own signed-in browser, opens about fifteen pages per decision, stops at any sign-in wall or paywall without signing in, and saves no images; without such a tool it searches public platforms or hands over search words and links. The result is `product-design/decisions/<YYYY-MM-DD>-<topic>.html`, built from `uiux-director/assets/decision-board.template.html`: the recommendation first, then each option as a wireframe redrawn in the product's own words, its effect on users (counted steps) and on code (screens, components named as `COMPONENT_GUIDE.md` names them, engineering confirmation for new data), the principles it follows, and where it was seen, marked shipped or concept. The board loads nothing from outside the file. `feature-change` waits for the choice; the board then records it, and a repeated pattern becomes an unconfirmed convention or a recipe.

Screen history is kept by `uiux-director/references/screen-history.md`. After `build`, `fix`, or a `feature-change` changes a screen, and once the result has been rendered and checked, one screenshot of each changed screen goes into the project's `product-design/history/`, in the state where the change shows, with a row in `history/INDEX.md`: date, screen, state, feature, mode, what a viewer sees that changed, pixel size, commit, and file. A screen that already existed gets a `baseline` snapshot before its first recorded change, `review` keeps the core-task screens it rendered, one request keeps at most six, and only sample data is photographed. `scripts/screen-history.mjs add` stores the image, names the file, writes the row, records the commit, and keeps nothing when the image equals the newest one of that screen and state; `list` prints the timeline of a screen or a feature and `check` compares the index with the files. The first snapshot is announced in one sentence, and a person who declines gets the line `Screen history: declined` in `DECISION_LOG.md`, after which nothing is kept or asked. The index is not a core document: it is read through `list`, and only when someone asks how a screen or a feature came to look the way it does.

Iteration stories are told by `uiux-director/references/story.md`, in the mode `story`. Asked to present how a screen or a feature evolved, the skill drafts one step per kept snapshot with `scripts/story.mjs draft`, which writes `product-design/stories/<date>-<name>.json` and prints the log entries of the steps' dates. It fills each step's reason from the log entry of that date, in words a person outside the team understands, and leaves the reason empty when the log gives none: the slide then says so, and a likely reason is never written. `build` turns the story file into one HTML file that holds every picture and loads nothing from the network: a title slide, one slide per step with the screen before and after, and a closing slide with what stands now and what is still open, on a 1920 by 1080 stage with keyboard navigation and its own playback. `video` photographs each slide with a Chromium browser already on the machine and joins them into an MP4 with an ffmpeg already on the machine; `frames` writes the pictures alone. Neither is installed by the script: when one is missing the skill says that no video was made and asks before installing. A log entry that names the subject on a date without a snapshot becomes a step without a picture, so a story can begin before its pictures do: the skill hands that story over, says from which date pictures exist, and offers to rebuild the earlier screens from git, exported to a folder outside the project and marked `rebuilt`. When no picture of the subject is kept at all, it asks first whether to tell the story from the log alone (`draft --log`) or to rebuild. `story` changes no UI source and no design document, and appends no log entry.

Redesigns are handled by `uiux-director/references/redesign.md`, in `discover`. In a project with a brief, a request that asks for a redesign, or would change the design concept, the target users or purpose, or three or more of the eight design decisions at once, first gets one question: change the entries one at a time, or redesign. A redesign asks which parts it reopens (the audience and purpose, the look, the navigation) and reruns only their Discover steps. Before the first document is rewritten, `scripts/project-memory.mjs redesign` copies the documents unchanged to `product-design/archive/<date>/`, moves the log rows dated before the redesign to `product-design/log/<YYYY>.md`, and writes a `Redesign:` line in `DECISION_LOG.md`, after checking that every copy and moved row is intact. Once the new direction is written, the earlier conventions are gone through in one pass, sorted into kept, replaced, and to decide (at most seven), with designer-confirmed ones left to the designer; until then, an earlier convention that disagrees with the new direction gives way to it, and `status` reports how many wait as `redesign-pass`. When people already use the product, the redesign then lists what returning users will notice (changed core-task paths, colors or words whose meaning changed, moved or renamed entries, and the look, at most eight lines, read by comparing the archive with the new documents), asks how it reaches them (all at once, screen by screen, part of the users first, or old and new side by side, the last two left to engineering), names the Success Measures whose baseline has to be read before the switch without inventing any, and proposes the lightest temporary aid for each habit it breaks. The answer is recorded in `EXPERIENCE_MAP.md` › Transition; every aid has an end date, and once it passes the skill offers to remove the aid, so temporary help does not become permanent. Existing screens are not changed: they are listed for the PM, with a review against the new direction offered once these steps are settled.

What a session reads of the skill itself is set by `uiux-director/references/reading-list.md`. It holds one list per kind of request (the eight modes, the three steps of `discover`, a design question, routed work, the first-touch question, enabling the skill), each with the reference sections that request always needs, the cases that need a further section, and a limit in characters; `build` is limited to 90,000. A `build` that only changes wording, one size, one spacing, or one color to another existing token on one screen reads the shorter list `build-small`, limited to 55,000, and reads the rest of `build` first when the edit turns out not to be small. Once the mode is resolved the agent runs `node uiux-director/scripts/reading-list.mjs <mode>`, which prints those sections word for word, so the rules exist in one place only. `--after <lists>` leaves out what an earlier mode in the session already printed, `--section` prints one section, `--sizes` reports every list against its limit, and `--check` reports a list entry that names no section, a list over its limit, or a reference section that no list places; the consistency test runs the same check, so a new section has to be given a place. Measured with a fresh agent on the same `build` request, the text read from this skill fell from 197,705 to 145,698 characters (26% less) with the same conventions followed. `SKILL.md` and the companion skills are still read whole.

Design principles are handled by `uiux-director/references/design-principles.md`. Before the candidate directions, the skill drafts three to five principles for the product: each names which of two defensible options the product takes, what it gives up, the audience or task reason, and one case it decides. A principle has to pass five tests, so 「簡單易用」 is never recorded. The comparison page lists them below the candidates, with where each one shows in the demos, and the PM's answer confirms them. Afterward `build`, `fix`, and `feature-change` decide what the documents leave open by these principles, in their order, and say which one decided; `review` reports a screen that contradicts one. A direction without principles gets none invented, only one offer to draft them.

Motion is designed by `uiux-director/references/motion-design.md`, as decision 8 of the direction. Every motion does one of five jobs (feedback, continuity, attention, waiting, or the product's signature moment); content that is simply present does not animate in, and nothing loops for ambience. A direction records a motion character (tempo, easing, travel, choreography) with an audience reason, at most one signature motion, what never animates, and a motion table whose durations and easing curves are Material Design 3 motion tokens. `build` gives every pressable control feedback and every overlay an entering and a shorter leaving motion, uses the project's existing animation means, asks before adding a dependency, keeps reduce-motion behaviour, and never lets motion change logic or delay an action. Motion is checked at the deepest of three levels the host allows (frames at the start, middle, and end read from the running page; the end state only; or source only), and the reply says which. `review` reports motion failures against the checklist MO1–MO10.

Colors are chosen and checked by `uiux-director/references/color-system.md`: key colors from evidence or a stated audience reason, derived secondary and neutral palettes, proportion, brand colors too light for actions, semantic colors and local conventions (Taiwan stock prices rise in red), color-vision safety, dark themes from the palette rather than inversion, and chart palettes. Every contrast ratio, tonal palette, and color-vision result comes from the bundled `uiux-director/scripts/color-check.mjs` (Node built-ins only: `palette`, `contrast`, `cvd`, `check`), and a confirmed direction gets a `product-design/color-system.html` page with palettes, light and dark roles, contrast, color-vision simulations, and a preview. Experience rules are checkable: a step is one navigation action from the entry screen to the screen where the task's primary action appears; core tasks allow at most two steps and secondary features three (overridable with a reason), and a core task reachable only through an overflow menu, settings, or a hover-only control fails. Breathing room is a density level derived from the audience, written as concrete values. Design tokens follow Google Material Design 3's method, not its look: `--md-ref-*` → `--md-sys-*` → `--md-comp-*` (matching `design-system-extractor`), palettes from evidence-backed key colors, named extension roles for domain meanings, no M3 baseline violet or Roboto without a recorded reason; an existing non-M3 token system is mapped rather than replaced. The document language is asked once, with Traditional Chinese as the default. Changing an entry the designer confirmed is asked about first, logged with a reason, and listed for the designer on the next check. Before relying on the documents, the skill counts the commits made since `product-design/` last changed and says so when ten or more have piled up; it never blocks on that. Specifications the project already keeps elsewhere (`openspec/`, `docs/`, a PRD) are linked from the brief, not copied, and supplied meeting notes are read before the interview. Generic AI-look judgment goes to `anti-ai-style` and token and component gates to `ds-governance` (both registered as support dependencies); Storybook prototypes go to `storybook-product-prototype`. The step-count check script is deferred to a second phase; for now the agent counts steps by the rules in `uiux-director/references/experience-review.md` and lists each counted path.

```sh
node scripts/install_agent_skills.mjs --agent all --scope user --skill uiux-director --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill uiux-director
```

This also installs `anti-ai-style`, `ds-governance` and `storybook-product-prototype`; copies that are already installed are left unchanged. A copy of `uiux-director` installed from this version on (for example with `--no-deps`) checks for them once per session: when it finds this checkout it runs the installer with `--missing-only` and says so in one sentence, otherwise it gives the command and continues with its baseline rules (`uiux-director/references/companion-skills.md`). A copy installed before this version has no such check: run the command above once with `--missing-only` to add what is missing, or with `--force` to update `uiux-director` as well. `figma-m3-variables` is not maintained here and is never installed by this repository.

Guide for the team: [`uiux-director/README.md`](uiux-director/README.md) (zh-TW).

### `presentation-review`

Review an existing deck against a versioned rule set instead of drafting one. [Skill instructions](presentation-review/SKILL.md) check every slide for three things: the title states one conclusion made of a viewpoint plus an action, the subtitle gives the reasons, and the slide carries one to three pieces of evidence that support that conclusion — which product did what, what growth or result it reported, and where the source is.

The default output is a Traditional Chinese review report: an overall verdict, the title-only storyline, a per-slide table of pass / needs change / missing judgments with quoted evidence, a prioritized must-fix list, rewrite suggestions, and a list of evidence still to be supplied. Missing evidence is written as a labeled placeholder, never invented. On request the skill rewrites the whole deck under the same rules, or drafts new slides (optionally via `executive-presentation` first). The rules live in [`presentation-review/references/rules.md`](presentation-review/references/rules.md) with stable IDs, origin labels, severities, and a change log; when you add or change a rule, only that file changes.

Install only this skill for all three agents, from the repository root:

```sh
node scripts/install_agent_skills.mjs --agent all --scope user --skill presentation-review --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill presentation-review
```

Invocation examples (append or attach the slide content):

| Agent | Prompt |
|---|---|
| Codex | `使用 $presentation-review，逐頁審查以下簡報：標題是否為一個結論（觀點＋行動）、副標是否用理由補充、每頁是否有 1–3 個支持結論的證據：…` |
| Claude Code | `/presentation-review 逐頁審查以下簡報：標題是否為一個結論（觀點＋行動）、副標是否用理由補充、每頁是否有 1–3 個支持結論的證據：…` |
| Cursor | `/presentation-review 逐頁審查以下簡報：標題是否為一個結論（觀點＋行動）、副標是否用理由補充、每頁是否有 1–3 個支持結論的證據：…` |

To evolve the rules, tell the agent the new rule in plain words (for example「以後每頁最後要有一句『所以我們要做什麼』」); it adds the rule to `rules.md` with the next free ID, bumps the version, and restates it for confirmation.

### `platform-parity-handoff`

Hand a feature from the lead platform to the follower platform with evidence instead of narrative: after the lead slice (for example iOS) merges to its integration branch, `export` derives a nine-chapter handoff pack from the merged diff and source — freeze point, change inventory, screen-by-state matrix, visual values with file and symbol, string ids with locale status, behavior contract split into "current lead behavior" and "intended behavior", API / remote-config / event keys, shared-component impact, and declared platform differences — plus a media index (SHA-256; media stays local) and machine-generated inventories. `audit` then runs on the follower side before implementation (map every item to a component, flag manual decisions, scan pre-existing screen differences) and after it (classify each item as 一致 / 差異 / 允許差異 / 未驗 / 待決 with evidence), ending with one write-back list for the project's requirement system.

Project-specific paths and patterns (string accessor, generated strings file, locale folders, mapping id fields, remote-config and event patterns) live in a JSON project profile; [`platform-parity-handoff/assets/profile.example.json`](platform-parity-handoff/assets/profile.example.json) carries the ToastEnglish values that the prototype was back-tested with, and [`platform-parity-handoff/references/project-profile.md`](platform-parity-handoff/references/project-profile.md) explains how to derive each value from source. The five scripts in `platform-parity-handoff/scripts/` are read-only (git history and working trees only, no network, no builds, `--out` refused inside any input repo). Visual comparison is delegated to `ui-pixel-align-report` / `ui-compare-to-reference` when they are installed and falls back to manual comparison otherwise. The ToastEnglish workspace keeps its own bound copy (`toastenglish-platform-parity-handoff`); this folder is the reusable source.

Install only this skill for all three agents, from the repository root:

```sh
node scripts/install_agent_skills.mjs --agent all --scope user --skill platform-parity-handoff --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill platform-parity-handoff
```

Invocation examples (run from the workspace that contains both platform repos, with a project profile in hand):

| Agent | Prompt |
|---|---|
| Codex | `使用 $platform-parity-handoff，profile 在 docs/handoff/parity-profile.json，對 <feature> 在 develop 的合併提交 <sha> 執行 export，輸出到 docs/features/<feature>/handoff/` |
| Claude Code | `/platform-parity-handoff profile 在 docs/handoff/parity-profile.json，對既有交接包 docs/features/<feature>/handoff/<date>/ 在 Android 端做 audit pre（實作前定位）` |
| Cursor | `/platform-parity-handoff 對 docs/features/<feature>/handoff/<date>/ 做 audit post，對凍結 SHA 逐項判定並列出一次回寫清單` |

### `iphone-duo-adaptation`

Adapt any iOS app to Apple's foldable iPhone Duo and verify it with automated fold/unfold screenshot QC. The prototype is SaraStock (a CMoney Lego production-line app, six design-review rounds in 2026-10); three non-Lego apps did their own rounds with different choices, so the skill never assumes one layout is right — it makes sure every decision is asked, recorded, implemented behind large-screen-only switches, and shown to the designer as before/after screenshots:

1. **Inventory** (`scripts/inventory_screen_deps.py`): find and remove screen-size-dependent layout (`UIScreen.main`, cached `screenWidth`, orientation/model checks), rules r1–r5 with P1/P2 priorities.
2. **Questionnaire** (`references/questionnaire.md`): ten display-style questions the designer answers (system vertical bar, button placement and grouping, header, column colour, list+detail split, underline tabs, orientation, tab bar); "follow the system" is the only default.
3. **Layout rulebook** (`references/layout-rules.md`) backed by measured iOS 27.1 behaviour and limits (`references/device-and-system.md`) and the Apple HIG (`references/hig-summary.md`).
4. **Two implementation tracks**: `references/track-lego.md` (opt-in switches already in the shared framework) and `references/track-uikit.md` (`axisBehavior`, `toolbarItems`, `sharesBackground`, split containers, system tab bar — with the pitfalls three apps hit).
5. **QC harness** (`scripts/run_qc.py`, `assets/DuoQCHarness.swift` + a JSON walk plan): folds/unfolds the simulator via Device Hub HID events, walks screens, dumps the accessibility tree, screenshots the lit panel, applies rules (`scripts/analyze.py`) and builds an HTML report (`scripts/report.py`).
6. **Report and handoff** (`references/report-and-handoff.md`): before/after blocks where every "after" is the current build, verification table, known limits, open questions for the designer.

Use this whenever an iOS app must be checked or optimized for iPhone Duo, or someone mentions 摺疊、直欄、開合、內／外螢幕. Not for Android, iPad multitasking or general responsive layout.

One-page navigation guide (zh-TW): `iphone-duo-adaptation/README.md`. Visual guide (zh-TW, single HTML file): `iphone-duo-adaptation/guide.html`.


## Usage

Install or reference these folders as agent skills in Claude Code, Codex, or Cursor. Each skill lives in its own directory and exposes a `SKILL.md` with frontmatter metadata and workflow instructions.

Install all skills for your user account:

```sh
node scripts/install_agent_skills.mjs --agent all --scope user
```

Install all skills into a project repo:

```sh
node scripts/install_agent_skills.mjs --agent all --scope project --project-root <repo>
```

Install one skill:

```sh
node scripts/install_agent_skills.mjs --agent codex --scope user --skill design-system-extractor
```

Use `--dry-run` to preview destinations and `--force` to replace existing copies of the named skills.

Naming skills with `--skill` also installs what they need: the `required` and `support` dependencies registered in [`scripts/skill-dependencies.json`](scripts/skill-dependencies.json), followed all the way down, and the `companion` skills of the named skills. Companions are followed one level only, so one name never pulls in the whole pipeline. For example, `--skill uiux-director` also installs `anti-ai-style`, `ds-governance` and `storybook-product-prototype`. The output lists what was added and for which skill.

- A dependency that is already installed is left unchanged, even with `--force`: `--force` replaces only the named skills. To update a kept copy, name it with `--skill` and add `--force`. The installer does not say whether a kept copy is older than this repository.
- When a named skill already exists and `--force` is absent, the installer stops before copying anything.
- `--no-deps` installs only the named skills.
- `--missing-only` installs what is not there yet and leaves every existing copy unchanged, the named skills included. It completes an older installation: `--skill uiux-director --missing-only`.
- Links are handled as they stand. A link at a destination counts as an existing copy even when its target is gone, and `--force` replaces the link, not what it points to. When two agents' skills folders are one folder (one linked to the other), each skill is handled there once. When a skills folder is a link into this checkout, replacing a skill there is refused, because it would remove the folder being copied from.
- A user-scope install writes `.cm-skills-source.json` in the skills folder with the path of this checkout, so an installed skill can find the installer again. Nothing is added inside the skill folders, and project-scope installs do not write it.
- `--skill all` installs everything and does not read the registry.

Record skills actually used in a project and deliver their required files with the repo:

```sh
node scripts/install_agent_skills.mjs --agent all --scope project --project-root <repo> --skill storybook-product-prototype,native-product-implementation --record-usage --dry-run
node scripts/install_agent_skills.mjs --agent all --scope project --project-root <repo> --skill storybook-product-prototype,native-product-implementation --record-usage
```

`--record-usage` requires project scope and an explicit `--skill` list excluding `all`. The caller declares that those selected skills were used; dependencies are listed separately. [`scripts/skill-dependencies.json`](scripts/skill-dependencies.json) adds `ds-governance` for frontend implementation and adds both `ds-governance` and frontend support for native implementation. Frontend support supplies shared contracts, references and `validate_implementation.py`; it does not start web implementation. Next-stage receivers such as `production-data-integration` are only installed when explicitly selected. `companion` entries of the registry are not part of a recorded delivery either, and `--no-deps` and `--missing-only` cannot be combined with this mode. The prototype retains its standalone governance fallback; include any optional companion actually used in the explicit list.

This mode upserts `docs/SKILL_USAGE.json` with source repository, Git commit (or `null`), dirty state (or `null` when unknown), actual source/installed content hashes, usage/dependency roles and project-relative installed paths. Prior usage survives subsequent selections, and an explicitly selected dependency becomes declared used. It maintains bounded `CM-SKILLS:USAGE` blocks in `CLAUDE.md` and `AGENTS.md` with relative links, preserving other bytes. Identical copies need no `--force` in this mode; changed copies still require it after inspection. Missing selections/dependencies, dependency cycles, malformed usage/markers, destination conflicts and nonportable symlinks fail before copying. Dry-run writes nothing.

Review the printed delivery allowlist and include the skill folders, usage JSON and both instruction files in version control so another clone has the same files. Ignored delivery paths are reported for deliberate inclusion; the installer does not edit `.gitignore`, stage files or commit. Usage recording is local delivery, not publication. Without `--record-usage`, no usage record or managed block is written.

Default install locations:

| Agent | User scope | Project scope |
|---|---|---|
| Claude Code | `~/.claude/skills/<skill>/` | `<repo>/.claude/skills/<skill>/` |
| Codex | `~/.agents/skills/<skill>/` | `<repo>/.agents/skills/<skill>/` |
| Cursor | `~/.cursor/skills/<skill>/` | `<repo>/.cursor/skills/<skill>/` |

Cursor also discovers project skills from `<repo>/.agents/skills/<skill>/`. The component coverage workflow uses that shared project location for Cursor and Codex, avoiding an unnecessary third `.cursor/skills/` copy; its Claude Code compatibility mirror stays byte-identical and hash-checked.

### Running an automation

`agent-automation-orchestrate` drives the automation itself. Inspect the target repository, write or refine its contract, validate, then preview before executing:

```sh
node agent-automation-orchestrate/scripts/inspect-project.mjs --project-root <absolute-repo>
node agent-automation-orchestrate/scripts/validate-project-config.mjs --project-root <absolute-repo>
node agent-automation-orchestrate/scripts/run-task.mjs --project-root <absolute-repo> --task <task-id> --dry-run
node agent-automation-orchestrate/scripts/run-task.mjs --project-root <absolute-repo> --task <task-id> --request "<user-request>"
```

Start the contract from `agent-automation-orchestrate/assets/agent-automation.config.example.json`, or ask the skill for a plain-language guided setup based on the scenario templates in `agent-automation-orchestrate/assets/scenario-templates/`:

```text
Use agent-automation-orchestrate to set up automation for <repo>. I want ready-for-dev Figma components built into Storybook.
```

Read a run summary, or resume a non-terminal run:

```sh
node agent-automation-orchestrate/scripts/status.mjs --project-root <absolute-repo>
node agent-automation-orchestrate/scripts/status.mjs --project-root <absolute-repo> --run-id <run-id>
node agent-automation-orchestrate/scripts/run-task.mjs --project-root <absolute-repo> --task <task-id> --resume <run-id> --request "<remaining-work>"
```

Validation must pass before every run or resume. Config validation, agent completion, project verification, Git commit, and Git push stay separate claims.

### Viewing the pipeline board

Generate the designer-facing board for any project with a `.pipeline-board/pipeline.json` definition, then open the HTML directly in a browser:

```sh
node pipeline-board/scripts/build-pipeline-status.mjs --project-root <absolute-repo>
node pipeline-board/scripts/render-pipeline-board.mjs --status <absolute-repo>/.pipeline-board/status.json --out <absolute-repo>/.pipeline-board/board.html
```

### Running the team task board

`task-board/` is a team-shared Trello-style board for the automation above: a cloud
control plane (Next.js + PostgreSQL, deployable to Zeabur) plus a zero-dependency
worker daemon that runs on each designer's machine, polls for claimable cards, and
wraps `agent-automation-orchestrate/scripts/run-task.mjs` with that machine's own AI
accounts. Card columns are event-driven (claimable / running / needs attention /
awaiting review / done); humans intervene only via commands (rerun with a note,
approve). See `task-board/README.md` for local development, Zeabur deployment,
worker installation, and the end-to-end acceptance script.

### Viewing the portfolio dashboard

Aggregate every tracked project into one overview (all output lands in a `dashboard/` directory next to the portfolio definition), then open the overview HTML directly:

```sh
node portfolio-dashboard/scripts/build-portfolio-status.mjs --portfolio <path-to-portfolio.json>
node portfolio-dashboard/scripts/render-portfolio-dashboard.mjs --status <path-to-portfolio.json-dir>/dashboard/portfolio-status.json
```

### Per-skill installers

For `design-system-to-storybook`, use the bundled installer to install the full skill package into Claude Code, Codex, or Cursor:

```sh
node design-system-to-storybook/scripts/install_agent_skill.mjs --agent all --scope user
```

For a project-local install:

```sh
node design-system-to-storybook/scripts/install_agent_skill.mjs --agent all --scope project --project-root <repo>
```

Preview a Design Automation Hub installation:

```sh
node design-automation-hub-install/scripts/install-design-automation-hub.mjs \
  --project-root <absolute-repo> \
  --host-mode standalone \
  --dry-run \
  --json
```

After installation, validate the target and manually import the reported absolute manifest path in Figma Desktop under **Plugins → Development → Import plugin from manifest**.

Propose a Code Layer project binding, then preview and run the installation (use `--update` or `--uninstall` on an existing one; add `--json` for machine-readable output):

```sh
node storybook-code-layer/scripts/derive_binding.mjs --project-root <storybook-root>
node storybook-code-layer/scripts/derive_binding.mjs --project-root <storybook-root> --write <confirmed-binding.json>
node storybook-code-layer/scripts/install_code_layer.mjs --project-root <storybook-root> --dry-run
node storybook-code-layer/scripts/install_code_layer.mjs --project-root <storybook-root>
node storybook-code-layer/scripts/install_code_layer.mjs --project-root <storybook-root> --check
```

Allow Code Layer's AI requests on this machine (only after the person has agreed: each request starts a paid CLI after an approval outside the browser; the binding also needs `"agent": { "enabled": true }`), or stop allowing them:

```sh
node storybook-code-layer/scripts/enable_agent.mjs --project-root <storybook-root> --dry-run
node storybook-code-layer/scripts/enable_agent.mjs --project-root <storybook-root>
node storybook-code-layer/scripts/enable_agent.mjs --project-root <storybook-root> --disable
```

When invoking the visual comparison skill, provide the most specific target pair available. For example, prefer:

```text
Use ui-compare-to-reference on reference/dashboard.png and http://localhost:3000/dashboard
```

or:

```text
Use ui-compare-to-reference on reference/dashboard.png and src/pages/Dashboard.tsx
```

If only a screenshot, URL, route, or file is available, the skill will attempt to infer the matching target.

When invoking the pixel alignment report skill, provide the original design source and implemented target when possible:

```text
Use ui-pixel-align-report on reference/dashboard.png and http://localhost:3000/dashboard
```

The generated report is a static HTML + CSS artifact, usually under `reports/design-pixel-align/<target>/`.

## Repository Structure

```text
.
├── executive-presentation/
│   ├── SKILL.md
│   └── agents/
│       └── openai.yaml
├── presentation-review/
│   ├── SKILL.md
│   ├── agents/
│   │   └── openai.yaml
│   └── references/
├── platform-parity-handoff/
│   ├── SKILL.md
│   ├── agents/
│   │   └── openai.yaml
│   ├── assets/
│   │   └── profile.example.json
│   ├── references/
│   ├── scripts/
│   └── templates/
├── iphone-duo-adaptation/
│   ├── SKILL.md
│   ├── README.md
│   ├── guide.html
│   ├── assets/
│   ├── references/
│   ├── scripts/
│   └── templates/
├── agent-automation-orchestrate/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   │   └── scenario-templates/
│   ├── references/
│   └── scripts/
├── storybook-tools-install/
│   ├── SKILL.md
│   ├── references/
│   └── template/
├── storybook-code-layer/
│   ├── SKILL.md
│   ├── README.md
│   ├── agents/
│   ├── scripts/
│   ├── template/
│   └── test/
├── ds-governance/
│   ├── SKILL.md
│   ├── principles.md
│   └── agents/openai.yaml
├── anti-ai-style/
│   ├── SKILL.md
│   ├── README.md
│   ├── README.en.md
│   ├── agents/
│   ├── assets/
│   │   └── ANTI_AI_STYLE_RULES.template.md
│   ├── references/
│   │   └── tells.md
│   └── scripts/
│       └── scan_ai_tells.mjs
├── uiux-director/
│   ├── SKILL.md
│   ├── README.md
│   ├── agents/
│   ├── assets/
│   └── references/
├── design-system-extractor/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   ├── references/
│   └── scripts/
├── design-system-to-storybook/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   ├── references/
│   └── scripts/
├── figma-sync-back/
│   ├── SKILL.md
│   ├── references/
│   └── scripts/
├── design-automation-hub-install/
│   ├── SKILL.md
│   ├── agents/
│   ├── references/
│   ├── scripts/
│   └── template/
├── frontend-product-implementation/
│   ├── SKILL.md
│   ├── agents/
│   ├── references/
│   └── scripts/
├── native-product-implementation/
│   ├── SKILL.md
│   ├── agents/
│   └── references/
├── production-data-integration/
│   ├── SKILL.md
│   ├── agents/
│   └── references/
├── pipeline-board/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   ├── references/
│   └── scripts/
├── portfolio-dashboard/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   ├── references/
│   └── scripts/
├── storybook-product-prototype/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   │   ├── prototype-flow-layout/
│   │   ├── prototype-inspector/
│   │   ├── prototype-review/
│   │   │   └── fingerprint.mjs
│   │   ├── prototype-template/
│   │   │   └── fixtures/
│   │   └── prototype-template-vue/
│   ├── references/
│   │   └── pipeline-stations.md
│   └── scripts/
│       ├── export_flow.py
│       └── export_prototype_contracts.py
├── task-board/
│   ├── README.md
│   ├── control-plane/
│   └── worker/
├── scripts/
│   └── install_agent_skills.mjs
├── ui-compare-to-reference/
│   └── SKILL.md
├── ui-pixel-align-report/
│   ├── SKILL.md
│   ├── agents/
│   ├── assets/
│   └── scripts/
└── ui-screenshot-to-storybook-product/
    └── SKILL.md
```

## Notes

- Keep skills generic unless a project-specific assumption is explicitly required.
- Prefer token-backed and component-first guidance for UI workflows.
- Update this README when adding or renaming skills.
- `ds-governance` is maintained in this repository and installed by `scripts/install_agent_skills.mjs`. When an agent does not recognize the name, point it at `<cm-skills checkout>/ds-governance/SKILL.md`. Previously installed `design-system-governance` copies are not updated or removed automatically; select the new name to use this repository's version. Before removing an old `design-system-governance` folder, update the installed skills that still name it (`frontend-product-implementation`, `native-product-implementation`, `storybook-tools-install`) with `--force`; otherwise they ask for a skill that is no longer there.
