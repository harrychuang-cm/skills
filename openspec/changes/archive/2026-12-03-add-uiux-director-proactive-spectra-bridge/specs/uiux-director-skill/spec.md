## MODIFIED Requirements

### Requirement: Installable skill identity

The skill SHALL live in the `uiux-director/` folder with SKILL.md frontmatter `name: uiux-director`, matching the folder name. Its description SHALL be written in English, SHALL state that the skill applies without being named whenever a request makes or changes product UI, SHALL include Traditional Chinese trigger phrases that product managers use, including 設計方向, UX 健檢, TA, 使用者會迷路, 功能藏太深, 做畫面, 加頁面, and 改 UI, and SHALL NOT exceed 1024 characters. The repository installer SHALL enumerate the skill without error.

#### Scenario: Installer enumerates the skill

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `uiux-director` and does not report a name or description mismatch

#### Scenario: Unrelated installs are no longer blocked

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill anti-ai-style --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `anti-ai-style` instead of failing on the `uiux-director` folder

#### Scenario: Description covers everyday UI requests within the length limit

- **WHEN** the `description` value in the frontmatter of `uiux-director/SKILL.md` is read
- **THEN** it contains 做畫面, 加頁面, and 改 UI, it says the skill is used without being named for requests that make or change product UI, and its length is at most 1024 characters

### Requirement: Mode resolution

The skill SHALL operate in exactly one of six modes per request: `discover`, `build`, `review`, `fix`, `feature-change`, and `designer-check`. An explicit mode named by the user SHALL take precedence. When no mode is named, the skill SHALL resolve the mode from the request and the target project state as shown in the example table, and SHALL state the resolved mode in its first reply. A request that only enables the skill for a project SHALL be handled as a setup action that resolves no mode. When the skill was not named, the target has no `product-design/PRODUCT_BRIEF.md`, and the request makes or changes a screen or adds, removes, or moves a feature, the first-touch offer SHALL come before mode resolution; after a recorded first-touch answer of `deferred`, or of `started` in a later session, such a request SHALL be done under the `build` or `feature-change` rules that need no recorded direction, and SHALL NOT start `discover`.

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

#### Scenario: Enabling the skill resolves no mode

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project without `product-design/`
- **THEN** the skill writes the setup block, names no mode, and asks no interview question

#### Scenario: Deferred project builds without discover

- **WHEN** a product manager asks for a settings page without naming the skill in a project that has no brief and whose managed block reads `Status: deferred 2026-12-03`
- **THEN** the page is made following the target's existing tokens and components and the baseline rules, no `product-design/` document is written, and `discover` does not start

### Requirement: Agent instruction pointer

After it first creates `product-design/`, or when the documents exist and an instruction file at the target project root has no block, the skill SHALL add a managed block delimited by `<!-- uiux-director:START -->` and `<!-- uiux-director:END -->` to each existing `AGENTS.md` and `CLAUDE.md` at the target project root, instructing agents to read the `product-design/` documents before UI work. The block SHALL also instruct agents, including when the skill is not invoked, to update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry in the same change whenever they add, remove, or move a feature or change what a confirmed entry describes, and to ask and record a reason before changing an entry marked `confirmed (designer)`. The block SHALL instruct agents to use the skill in the matching mode, without being asked, for any request that makes or changes something users see (`build` for a screen, `feature-change` for adding, removing, or moving a feature), to leave requests with nothing users see unaffected, to state a feature's tier, entry location, and steps before adding it, to look at a rendered screen after making or changing it, and, when the skill is not installed, to follow the block's own rules and say that the skill's checks were not run. Re-running SHALL replace the managed block rather than duplicate it, SHALL replace a setup block written earlier by project activation, and SHALL NOT modify content outside the markers. When neither file exists, the skill SHALL ask the user which file to create before writing one.

#### Scenario: Pointer added idempotently

- **WHEN** the skill runs twice in a project whose `AGENTS.md` already contains unrelated instructions
- **THEN** `AGENTS.md` contains exactly one uiux-director managed block and the unrelated instructions are unchanged

#### Scenario: No instruction file exists

- **WHEN** the target project root has neither `AGENTS.md` nor `CLAUDE.md`
- **THEN** the skill asks the user which file to create and writes no instruction file before the answer

#### Scenario: Block directs agents to act without being asked

- **WHEN** the managed block is written to `CLAUDE.md` in a project that has `product-design/` documents
- **THEN** the block states that a request adding or changing a screen uses `build` and a request adding, removing, or moving a feature uses `feature-change` without the user asking, and that requests with nothing users see are not affected

#### Scenario: Setup block is replaced once documents exist

- **WHEN** `discover` creates `product-design/` in a project whose `CLAUDE.md` holds a setup block with `Status: not started`
- **THEN** `CLAUDE.md` contains exactly one uiux-director block, it is the block that points to the `product-design/` documents, and it has no `Status:` line

## ADDED Requirements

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

### Requirement: First-touch offer

When the skill is reached without being named, the target has no `product-design/PRODUCT_BRIEF.md`, no first-touch answer is recorded, and the request makes or changes a screen or adds, removes, or moves a feature, the skill SHALL ask one question before changing any UI file, offering four answers: set the design direction first, review the existing screens first, do this request now, and do not use the skill in this project. The recommended answer SHALL be listed first: the direction when the target has no UI, the review when it has. The question SHALL be the only question in that reply. Choosing the direction SHALL start `discover` and choosing the review SHALL start `review`, and either SHALL be recorded at once as `started <YYYY-MM-DD>`; after a first-touch review is handed back, the skill SHALL make the screen that prompted the question without requiring a direction, unless the user asks to set the direction first; the other two answers SHALL be recorded as `deferred <YYYY-MM-DD>` or `off <YYYY-MM-DD>`; a reply that continues the request without choosing SHALL be treated as doing the request now. The record SHALL be the `Status:` line of the managed block in each existing `AGENTS.md` and `CLAUDE.md`; when neither file exists the skill SHALL create no file for it and SHALL say in one sentence that the answer is not remembered. After `started`, for a request made in a later session while `product-design/` still does not exist, it SHALL NOT ask again, SHALL do the request without starting `discover`, and SHALL offer at most once per session to continue. After `deferred` it SHALL NOT ask again and SHALL add at most one closing sentence per session saying that no design direction is recorded. After `off` it SHALL NOT act or mention itself unless the user names it. When the user names the skill, or asks for a direction or a review, the offer SHALL NOT appear. When the host cannot ask a question, the skill SHALL do the request, say in one sentence that no design direction is recorded, and leave the status unchanged.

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

### Requirement: Project activation

When a user asks to enable the skill for a project, the skill SHALL write a setup block, delimited by the same markers as the agent instruction pointer and carrying `Status: not started`, to each existing `AGENTS.md` and `CLAUDE.md` at the target root, SHALL ask which file to create when neither exists, SHALL NOT start an interview or create `product-design/`, and SHALL tell the user that committing the file makes each teammate's agent make the first-touch offer. The setup block SHALL state, for each status value, what an agent does on a request that makes or changes something users see, so that an agent that has not loaded the skill can follow it. When `product-design/` documents already exist, activation SHALL write the agent instruction pointer block instead. Rewriting a setup block SHALL keep its recorded status.

#### Scenario: Activation writes only the block

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project that has `CLAUDE.md` and no `product-design/`
- **THEN** `CLAUDE.md` gains one managed block with `Status: not started`, no `product-design/` folder exists, and the reply asks no interview question

#### Scenario: Recorded status survives a rewrite

- **WHEN** activation runs again in a project whose setup block reads `Status: off 2026-12-03`
- **THEN** the block is rewritten from the current template and still reads `Status: off 2026-12-03`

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

### Requirement: Closing check for a spec change

When a change with an experience impact is closed, either by carrying out its closing tasks or because the user asks for a design check before verification or archive, the skill SHALL recount the steps of each affected core task in the built product, render the changed screens and run the craft checklist once when rendering is possible, update the Feature Registry, Screens And States, and current steps in `EXPERIENCE_MAP.md`, turning a `planned` row into `active` or `removed`, and append a `DECISION_LOG.md` entry that names the change. When a recounted step count differs from the one the proposal stated, it SHALL report the difference and record the measured number. It SHALL state which checks were not run.

#### Scenario: Planned feature becomes active

- **WHEN** the closing tasks of `add-community-feed` are carried out after the feature is built
- **THEN** the feature's registry row reads `active` with the date and the change name under Last change, its screen is listed under Screens And States, and `DECISION_LOG.md` has an entry naming `add-community-feed`

#### Scenario: Measured steps differ from the proposal

- **WHEN** the proposal stated that the core task stays at 2 steps and the recount finds 3
- **THEN** the reply reports 2 planned against 3 measured, `EXPERIENCE_MAP.md` records 3 with the result `fail`, and the `DECISION_LOG.md` entry states the difference
