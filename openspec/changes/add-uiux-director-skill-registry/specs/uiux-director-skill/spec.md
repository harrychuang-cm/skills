## ADDED Requirements

### Requirement: Project skill registry

The skill SHALL read a project's own skills from `product-design/SKILLS.md`, created from `assets/SKILLS.template.md`. The registry SHALL be kept only in the target project: the skill SHALL NOT read or write a skill registry at user scope or inside its own folder. Each registered skill SHALL be one `## <name>` section whose name matches `^[a-z0-9][a-z0-9:_-]*$`, holding `- <Field>: <value>` lines with the fields `Slots`, `When`, `Hand it`, `Returns`, `Pick up`, `Relation`, `Status`, and `Registered`. Field names SHALL be English and values SHALL be written in the document language. `Relation` SHALL be `add`, the default, `replace <skill>`, or `disable`; `Status` SHALL be `active` or `paused`, and a `paused` entry SHALL have no effect. `Slots` SHALL take values only from this fixed set, each tied to a step of `SKILL.md`: `discover.research` (Discover, Research), `discover.direction` (Discover, Direction), `build.before` (Build, before UI is written), `build.compose` (Build, from Tokens and components to Motion), `build.check` (Build, Look at the result), `review.checks` (Review, Visual and design-system checks), `fix.recheck` (Fix, Re-check), `feature-change.impact` (Feature Change, the impact check before implementing), and `on-request` (a request that asks for what the entry's `When` says).

An `add` entry SHALL hold `Slots`, `When`, `Hand it`, `Returns`, `Pick up`, `Status`, and `Registered`. A `replace` entry SHALL name a skill listed under Companions or On Demand in `references/skill-routing.md`, and one skill SHALL be replaced by at most one active entry; the fields it leaves out SHALL be taken from the replaced skill's row in that file. A `disable` entry's own name SHALL be a skill listed in `references/skill-routing.md`. `Hand it` SHALL name only `product-design/` documents or paths under the project root, and SHALL NOT name credential or secret files. An entry that breaks one of these rules, names an unknown field, repeats another entry's name, or is named `uiux-director` SHALL be reported as a problem and SHALL NOT be used; the other entries SHALL still be used.

`scripts/project-memory.mjs status` SHALL print one `project skills` line giving the number of active entries without problems with each entry's slots or relation, those among them whose skill has no folder on disk, other than `disable` entries and names holding `:`, the number of problems, and the number of installed skills that are not registered. Every active `replace` and `disable` entry SHALL appear in that line each time the status check runs. The line SHALL NOT add an item to `due`, and the `--json` output SHALL carry the same facts in a `projectSkills` field while every other field stays unchanged. `project-memory.mjs skills <project root>` SHALL print every entry with its presence and its problems, and the installed skills that are not registered with the first sentence of each one's description; it SHALL write no file and SHALL exit with code 0, or with code 1 when the project root does not exist. When the status check's `skill route` line would name a skill that an active entry replaces, it SHALL name the replacing skill instead; when that skill is disabled, the line SHALL report it as disabled in `product-design/SKILLS.md` and never offered. A project without `product-design/SKILLS.md` SHALL behave as before this requirement, and its line SHALL begin `project skills: none registered`.

#### Scenario: A project without a registry

- **WHEN** the status check runs in a project whose `product-design/` holds no `SKILLS.md`
- **THEN** the `project skills` line begins `project skills: none registered`, `due` holds the same items as before, and no registered skill is used at any step

#### Scenario: An entry with a problem does not stop the others

- **WHEN** `SKILLS.md` holds an active `dataviz` entry with valid fields and an active `copy-tone` entry whose `Slots` holds `build.polish`
- **THEN** `project-memory.mjs skills` reports `copy-tone` with the problem `unknown-slot`, the status line counts one problem, `copy-tone` is never used, and `dataviz` is used at its slots

##### Example: entries and the problems reported

| Entry | Problem |
| --- | --- |
| `## copy-tone` with `Slots: build.polish` | `unknown-slot` |
| `## a11y-check` without `When` | `missing-field` |
| `## brand-guard` with `Relation: replace uiux-director` | `replace-target` |
| `## team-proto` with `Relation: replace storybook-product-prototype`, after another active entry that replaces it | `replace-twice` |
| `## dataviz-pro` with `Relation: disable` | `disable-target` |
| `## dataviz` with `Hand it: ../secrets/.env` | `outside-project` |
| `## uiux-director` | `self` |
| `## Data Viz` | `bad-name` |

#### Scenario: Replacing and disabling show every time

- **WHEN** `SKILLS.md` holds an active `brand-guard` entry with `Relation: replace anti-ai-style` and an active `storybook-product-prototype` entry with `Relation: disable`, and the status check runs in a new session
- **THEN** the `project skills` line holds `brand-guard replaces anti-ai-style` and `storybook-product-prototype disabled`

#### Scenario: The route names the replacing skill

- **WHEN** the route's next station is `storybook-product-prototype` and an active `team-proto` entry replaces it
- **THEN** the `skill route` line names `team-proto` as the next skill and says that it replaces `storybook-product-prototype`

##### Example: the project skills line

| `SKILLS.md` holds (all active) | Folders found | Installed and not registered | Line |
| --- | --- | --- | --- |
| absent | none | 0 | `project skills: none registered` |
| absent | none | 2 | `project skills: none registered; 2 installed skills not registered` |
| `dataviz` add at `build.compose`, `review.checks` | `dataviz` | 0 | `project skills: 1 registered (dataviz: build.compose, review.checks)` |
| `dataviz` add at `build.compose`; `a11y-check` add at `review.checks` | `dataviz` | 0 | `project skills: 2 registered (dataviz: build.compose; a11y-check: review.checks), 1 not found on disk (a11y-check)` |

### Requirement: Registering a project skill

When a person asks for a skill to be used by this skill (「把 dataviz 接進 uiux-director」「登記 dataviz」「導入 skill」), the request SHALL resolve no mode. The skill SHALL first check that the named skill is present, by the rule of Using registered skills at their slots. When it is not present, the skill SHALL say that it has to be installed first, SHALL write nothing, and SHALL run no installer, except that a skill named in `references/skill-routing.md` SHALL follow Installing a routed skill on demand. When it is present, the skill SHALL read that skill's `SKILL.md`, SHALL draft one entry whose slots come from the fixed set and whose `When`, `Hand it`, `Returns`, and `Pick up` are written in the document language, with `Relation` set to `replace` or `disable` only when the person asked for that, SHALL show the draft in the conversation, and SHALL ask one question: whether to register it as shown. When no document language is recorded, that question SHALL be asked in the same message. The skill SHALL write nothing before a yes.

After a yes, the skill SHALL create `product-design/SKILLS.md` from the template when it is absent, SHALL write the entry with `Registered` holding the date and the person's area and never an email address, SHALL append one `DECISION_LOG.md` entry, with `skills` in its Mode cell, that names who registered which skill, and SHALL run `project-memory.mjs skills` to confirm the entry has no problem. Changing an entry SHALL follow the same draft and confirmation. A request to stop using a registered skill SHALL set its `Status` to `paused`, a request to remove one SHALL delete its section, and each SHALL append one log entry.

#### Scenario: Registering an installed skill

- **WHEN** an engineer writes 「把 dataviz 接進 uiux-director」 in a project whose documents are in 繁體中文, `dataviz` is installed, and the project has no `SKILLS.md`
- **THEN** the reply shows a drafted `dataviz` entry with its slots and asks one question; no file changes before the engineer answers yes; after the yes, `product-design/SKILLS.md` holds the entry, `DECISION_LOG.md` holds one new entry naming the engineer's area and `dataviz`, and `project-memory.mjs skills` reports no problem for it

#### Scenario: The skill is not installed

- **WHEN** a person asks to register `a11y-check` and no session skill or scanned folder holds it
- **THEN** the reply says that `a11y-check` has to be installed first, no file is written, and no installer runs

#### Scenario: Stop using a registered skill

- **WHEN** the product manager says 「之後不要再用 dataviz」 for a project whose `SKILLS.md` holds an active `dataviz` entry
- **THEN** the entry's `Status` becomes `paused`, one log entry is appended, and `dataviz` is not used at any slot afterwards

### Requirement: Using registered skills at their slots

When a mode reaches a step named by a slot, the skill SHALL look only at the active entries without problems whose `Slots` hold that slot, SHALL judge each entry's `When` against the work of the request, and SHALL use an entry only when its `When` holds; when it is unclear whether it holds, the entry SHALL NOT be used. For an entry it uses, the skill SHALL read that skill's `SKILL.md` at most once per session, SHALL follow it for that step, SHALL hand it the documents its `Hand it` names together with `DESIGN_DIRECTION.md` as the recorded direction and the document language, and afterwards SHALL do what its `Pick up` says. At most two entries SHALL be used at one slot in one reply, taken in the order of the file; the others SHALL be named in one sentence, or under Limits in a review report. The reply SHALL name each registered skill it used in its first sentence. An entry whose slots hold `on-request` SHALL take a request that asks for what its `When` says as a routed skill takes one: the reply SHALL name that skill instead of a mode, and the session's status and companion checks SHALL run first.

A registered skill's rules SHALL rank with the companion skill rules in Authority: confirmed entries, design evidence, and the request in the conversation SHALL win over them, and a disagreement SHALL be said and never settled silently. The limits of the mode at the slot SHALL bind the registered skill's work: `review` SHALL change no UI source files, and `build` and `fix` SHALL NOT change data structures, state management, API calls, or event-handler logic. A part of the registered skill's instructions that would cross these limits SHALL be left undone and marked as needing engineering confirmation.

A registered skill SHALL count as present when it is among the skills the session can use, or when a folder with its name holding a `SKILL.md` sits in the skills folder that holds this skill's folder or in the project's `.claude/skills`, `.cursor/skills`, or `.agents/skills`. A registered skill that is not present SHALL be skipped without blocking the request, and the skill SHALL name the registered skills it could not find once per session, in one sentence at the end of the reply, with no install command. The skill SHALL NOT install a skill because `product-design/SKILLS.md` names it, and SHALL NOT run an installer for a name that only that file holds.

#### Scenario: A registered skill is used at its slot

- **WHEN** `build` makes a dashboard screen with a trend chart, and `SKILLS.md` holds an active `dataviz` entry at `build.compose` whose `When` is 畫面上有圖表、KPI 數字卡或趨勢線
- **THEN** the reply's first sentence names `build` and `dataviz`, the chart follows `dataviz`'s instructions with `DESIGN_DIRECTION.md` handed to it, and the entry's `Pick up` is done before the reply ends

#### Scenario: The condition does not hold

- **WHEN** `build` makes a settings screen with no chart in the same project
- **THEN** `dataviz`'s `SKILL.md` is not read and the reply does not name `dataviz`

#### Scenario: More than two entries at one slot

- **WHEN** `review` runs and three active entries at `review.checks` all have a `When` that holds
- **THEN** the first two entries in the file are used, and the report's Limits names the third

#### Scenario: A registered skill is missing

- **WHEN** `SKILLS.md` holds an active `a11y-check` entry at `build.check` and no session skill or scanned folder holds `a11y-check`
- **THEN** the screen is built, the reply ends with one sentence naming `a11y-check` as not found, no install command is given, and no installer runs

#### Scenario: A registered skill would cross the logic lock

- **WHEN** `fix` reaches `fix.recheck` and the registered skill's instructions ask for an API call to be changed
- **THEN** the API call is not changed and the item is marked as needing engineering confirmation

### Requirement: Offering to register an installed skill

When the work a reply did falls within the description of a skill that is present, is not named in `references/skill-routing.md`, is not an entry of `product-design/SKILLS.md`, and is not on the `Skill offers declined:` line of `DECISION_LOG.md`, the skill SHALL offer in one sentence, after the requested result, to register it. This offer SHALL rank after every other proactive offer, SHALL count toward the limit of one offer per reply and toward the two sentences of director advice in `build`, SHALL be made at most once per session in total, and SHALL NOT be made after a small visible edit, after the person declined reminders, or in a project without `product-design/` documents. A yes SHALL start Registering a project skill. When the person says not to offer that skill again for the project (「這個專案不用」), the skill SHALL add it to the `Skill offers declined:` line. The candidates SHALL come only from the skills the session can use and from the folders the status script scans.

#### Scenario: An installed skill fits the work

- **WHEN** `build` makes a screen with a chart, `dataviz` is installed and not registered, and no other offer is due
- **THEN** the reply ends with one sentence asking whether to register `dataviz` for charts in this project

#### Scenario: Another offer comes first

- **WHEN** the same screen is the fifth screen of a product with no review report
- **THEN** the reply offers `review` and does not offer to register `dataviz`

#### Scenario: Declined for the project

- **WHEN** the person answers the registration offer with 「這個專案不用」
- **THEN** `dataviz` is added to the `Skill offers declined:` line and is not offered again in later sessions

##### Example: whether the offer is made

| Candidate | Reply's work | Other offer due | Offered earlier this session | Offer |
| --- | --- | --- | --- | --- |
| `dataviz`, installed, not registered | Chart screen | none | no | Register `dataviz` |
| `dataviz`, installed, not registered | Settings screen | none | no | none |
| `dataviz`, installed, not registered | Chart screen | `review` | no | `review` |
| `dataviz`, installed, not registered | Chart screen | none | yes | none |
| `dataviz`, on `Skill offers declined:` | Chart screen | none | no | none |
| `design-system-extractor`, installed | Chart screen | none | no | none (named in skill-routing.md) |

## MODIFIED Requirements

### Requirement: Delegation to companion skills with fallback

The skill SHALL delegate generic AI-style judgment to `anti-ai-style`, token and shared-component decisions to `ds-governance`, and Storybook prototype and handoff documents to `storybook-product-prototype`, passing the `product-design/` documents as input. `scripts/skill-dependencies.json` SHALL list `anti-ai-style` and `ds-governance` as `support` dependencies of `uiux-director` and `storybook-product-prototype` as its `companion`, so that installing `uiux-director` installs all three. When a companion skill is unavailable, the skill SHALL use its own compact baseline rules and state that the baseline was used. For Figma Variables work the skill SHALL hand the Material Design 3 token plan to `figma-m3-variables` when that skill is available; because `figma-m3-variables` is not maintained in this repository, it SHALL NOT be listed in `scripts/skill-dependencies.json` and SHALL NOT be installed by the skill, and when it is absent the skill SHALL say in one sentence that it is installed separately and give the designer the token plan. The skill SHALL NOT contain a hardcoded token or component list for any specific product.

When an active entry of `product-design/SKILLS.md` replaces a companion, the skill SHALL hand that companion's work to the replacing skill at the same steps and with the same documents, and SHALL name the replacement under Limits in a review report. When the replacing skill is not present, the skill SHALL use the replaced companion when it is present and its baseline rules otherwise, and SHALL say which was used. When an active entry disables a companion, the skill SHALL NOT delegate to it and SHALL use that companion's fallback, saying so as for an unavailable companion.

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

#### Scenario: A companion replaced by the project's own skill

- **WHEN** `review` runs where `SKILLS.md` holds an active `brand-guard` entry that replaces `anti-ai-style` and `brand-guard` is installed
- **THEN** step 5 follows `brand-guard` in place of `anti-ai-style`, with `DESIGN_DIRECTION.md` as the recorded direction, and the report's Limits says that `brand-guard` replaced `anti-ai-style`

#### Scenario: A companion disabled by the project

- **WHEN** `build` runs where `SKILLS.md` holds an active `anti-ai-style` entry with `Relation: disable`
- **THEN** `anti-ai-style` is not used, the baseline rules are used, and the reply states that the baseline was used

### Requirement: Companion presence check and repair

Once per session, the first time a mode runs, the skill SHALL check whether `anti-ai-style`, `ds-governance`, and `storybook-product-prototype` are present. A companion is present when it is among the skills the session can use, or when its folder holding a `SKILL.md` sits beside the skill's own folder. The check SHALL NOT run for the first-touch question, for the enabling action, or for a request with nothing users see. When all three are present the skill SHALL say nothing about the check. A companion that an active entry of `product-design/SKILLS.md` replaces or disables SHALL NOT count as missing: when only such companions are missing, the skill SHALL run no installer and SHALL say nothing about them.

When one or more are missing, the skill's own copy is installed at user scope, and a cm-skills checkout is found, the skill SHALL run that checkout's `scripts/install_agent_skills.mjs` with `--skill uiux-director --missing-only` for the same agent and user scope, SHALL NOT add `--force`, SHALL say in one sentence which skills were added and from which checkout, and SHALL read directly the `SKILL.md` of each added skill that a request in that session uses. When that command also adds a companion the project replaces or disables, the sentence SHALL name it among the added skills. The checkout SHALL be taken from `.cm-skills-source.json` in the skills folder, or from the current workspace when it holds `scripts/install_agent_skills.mjs`, `scripts/skill-dependencies.json`, and `uiux-director/SKILL.md`, and SHALL count only when its installer file exists.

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
| `~/.claude/skills/uiux-director` | yes | `anti-ai-style`, which `SKILLS.md` replaces with `brand-guard` | Says nothing; runs nothing |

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

#### Scenario: Only a disabled companion is missing

- **WHEN** a mode runs for the first time in a session, `storybook-product-prototype` is not installed, and `SKILLS.md` holds an active entry that disables it
- **THEN** no installer runs and the reply says nothing about `storybook-product-prototype`

### Requirement: Routing to repository skills

The skill SHALL hold a routing table in `references/skill-routing.md` that names every skill of the cm-skills repository that has a `SKILL.md`, and for each one states when it is used, what the skill hands to it, what it returns, and where this skill picks the work up again. The table SHALL mark each skill as a companion, as used on demand, or as not routed, and SHALL list separately the skills it uses that are not kept in cm-skills. The skills a project registers in `product-design/SKILLS.md` SHALL be used as Project skill registry and Using registered skills at their slots state, in addition to the table.

When a request asks for what a routed skill does and that skill is installed, the skill SHALL say in one sentence which skill takes the work and what it is given, and SHALL follow that skill's `SKILL.md`. It SHALL hand over the `product-design/` documents the table names, with `DESIGN_DIRECTION.md` as the recorded direction. Routed work SHALL resolve no mode: the reply SHALL name the skill instead, and the session's status and companion checks SHALL still run first. The skill SHALL hand over the document language with the documents and SHALL recommend it when the routed skill asks which language to write in. When the routed skill requires something to exist before it starts, the skill SHALL follow that skill's order and say so in one sentence. When the routed skill stops partway, the skill SHALL say where its progress is kept and what comes next, and SHALL pick the work up only when it finishes. When a routed skill's rules disagree with a confirmed entry, the confirmed entry SHALL win. The skill SHALL NOT offer a skill the table marks as not routed and SHALL NOT install one on its own initiative, unless an active entry of `product-design/SKILLS.md` registers it, in which case it SHALL be used at that entry's slots; when asked, the skill SHALL say what such a skill is for, and SHALL install one only when the person asks for that skill by name.

When an active entry of `product-design/SKILLS.md` replaces a routed skill, the work the table gives that skill SHALL go to the replacing skill. When an active entry disables a routed skill, the skill SHALL NOT hand it work or offer it; when the person asks for that skill by name, the skill SHALL do the request, SHALL say in one sentence that `product-design/SKILLS.md` disables it, and SHALL ask whether to remove that entry, changing the file only after a yes.

#### Scenario: An existing product has no written design system

- **WHEN** a product manager writes 「這個產品已經有畫面了，先幫我整理出設計系統」 and `design-system-extractor` is installed
- **THEN** the reply says in one sentence that the work goes to `design-system-extractor`, the extraction follows that skill's instructions, and afterwards the `design-system/` package is read as design evidence for the direction

#### Scenario: A routed skill that needs an earlier step first

- **WHEN** a product manager whose documents are in 繁體中文 asks for the design system to become a Storybook library, and the `design-system/` package was only started
- **THEN** the reply names `design-system-to-storybook`, says that the design-system package has to be finished first, recommends 繁體中文 when the extractor asks for a language, and records no pick-up yet

#### Scenario: Every repository skill is in the table

- **WHEN** the consistency test runs inside the cm-skills repository
- **THEN** it passes only when each folder with a `SKILL.md` is named in `references/skill-routing.md` and each skill the table marks as kept in cm-skills has a folder

#### Scenario: A disabled routed skill asked for by name

- **WHEN** `SKILLS.md` holds an active entry that disables `storybook-product-prototype` and the product manager writes 「用 storybook-product-prototype 做一個可以點的原型」
- **THEN** the prototype work follows `storybook-product-prototype`, the reply says in one sentence that `SKILLS.md` disables it and asks whether to remove that entry, and `SKILLS.md` is unchanged until the answer is yes

#### Scenario: A not-routed skill registered by the project

- **WHEN** `SKILLS.md` holds an active `pipeline-board` entry at `build.check` whose `When` holds for the request
- **THEN** `pipeline-board` is used at `build.check` like any registered skill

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
| 「做一個可以點的原型」, where `SKILLS.md` replaces `storybook-product-prototype` with `team-proto` | `team-proto` |
