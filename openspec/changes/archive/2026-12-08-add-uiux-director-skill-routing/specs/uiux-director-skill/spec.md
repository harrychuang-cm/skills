## ADDED Requirements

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
