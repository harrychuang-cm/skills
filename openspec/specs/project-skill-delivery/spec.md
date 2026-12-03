# project-skill-delivery Specification

## Purpose

TBD - created by archiving change 'clarify-prototype-handoff-authority'. Update Purpose after archive.

## Requirements

### Requirement: Project Skill Delivery

The installer SHALL support opt-in --record-usage only with project scope and an explicit skill list excluding all. Selected skills SHALL be recorded as declared used, required dependencies as dependencies with roles. A recorded delivery SHALL include the `required` and `support` dependencies registered in `scripts/skill-dependencies.json`, followed transitively: ds-governance for frontend, and ds-governance plus frontend support for native. A recorded delivery SHALL NOT include a registry entry whose role is `companion`, and SHALL NOT install next-stage skills merely because they are named receivers. `--record-usage` SHALL be rejected when combined with `--no-deps` or `--missing-only`. Missing selections, missing dependencies, cycles, malformed managed markers and nonportable symlinks SHALL fail before writes. Without the flag the installer SHALL write no usage record and no managed block. Dry-run SHALL write nothing.

#### Scenario: Native delivery closure
- **WHEN** native-product-implementation is selected with record-usage
- **THEN** the delivery SHALL contain native, frontend support and ds-governance, and SHALL NOT add production-data-integration

#### Scenario: Invalid selection
- **WHEN** a selected skill is missing or record-usage uses user scope
- **THEN** the installer SHALL report an error without changing any destination files

#### Scenario: Companion left out of a recorded delivery
- **WHEN** a skill whose registry entry lists a `companion` is selected with record-usage
- **THEN** the delivery SHALL contain the selected skill with its `required` and `support` dependencies, and SHALL NOT contain the companion or name it in `docs/SKILL_USAGE.json`

#### Scenario: Flags that conflict with a recorded delivery
- **WHEN** record-usage is combined with `--no-deps` or with `--missing-only`
- **THEN** the installer SHALL report an error without changing any destination files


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
### Requirement: Skill usage provenance

Successful recorded installation SHALL upsert docs/SKILL_USAGE.json with source identity, Git commit or null, dirty state, content hashes, roles and project-relative installation paths. Source and installed content hashes SHALL match before success is recorded. Subsequent runs SHALL preserve prior records and upgrade a dependency explicitly selected as used. CLAUDE.md and AGENTS.md SHALL use bounded managed blocks linking repo copies, preserve all other bytes, and avoid duplicate blocks on rerun. Identical runs SHALL be idempotent. Delivery SHALL NOT auto-commit or claim publication.

#### Scenario: Repeated delivery and new clone
- **WHEN** recorded skills are installed twice and the generated files are committed in an isolated test repo then cloned elsewhere
- **THEN** the second install SHALL leave identical content and all skill, support and managed-block relative links SHALL resolve in the clone

#### Scenario: Local source edits
- **WHEN** source bytes change without a new commit
- **THEN** the recorded content hash SHALL change and SHALL NOT present the Git commit as an exact description of the modified content

<!-- @trace
source: clarify-prototype-handoff-authority
updated: 2026-09-22
code:
  - .agents/skills/spectra-debug/SKILL.md
  - platform-parity-handoff/references/project-profile.md
  - platform-parity-handoff/scripts/list_string_keys.py
  - .agents/skills/spectra-archive/SKILL.md
  - .agents/skills/spectra-discuss/SKILL.md
  - platform-parity-handoff/references/audit-checklist.md
  - .agents/skills/spectra-review/SKILL.md
  - .agents/skills/spectra-analyze/SKILL.md
  - .agents/skills/spectra-ask/SKILL.md
  - .agents/skills/spectra-commit/SKILL.md
  - docs/skills-guide.html
  - presentation-review/references/rules.md
  - .agents/skills/spectra-apply/SKILL.md
  - .agents/skills/spectra-ingest/SKILL.md
  - presentation-review/SKILL.md
  - AGENTS.md
  - platform-parity-handoff/templates/audit-report.md
  - platform-parity-handoff/templates/media-index.json
  - docs/skills-usage.md
  - presentation-review/references/examples.md
  - presentation-review/references/review-report-template.md
  - platform-parity-handoff/agents/openai.yaml
  - platform-parity-handoff/scripts/find_config_event_keys.py
  - platform-parity-handoff/templates/handoff-manifest.md
  - platform-parity-handoff/assets/profile.example.json
  - .agents/skills/spectra-propose/SKILL.md
  - platform-parity-handoff/references/manifest-chapters.md
  - presentation-review/agents/openai.yaml
  - platform-parity-handoff/SKILL.md
  - platform-parity-handoff/references/scripts.md
  - platform-parity-handoff/scripts/_common.py
  - platform-parity-handoff/scripts/hash_assets.py
  - scripts/skill-dependencies.json
  - CLAUDE.md
  - docs/designer-guide-storybook-to-production.html
  - .agents/skills/spectra-verify/SKILL.md
  - .cursorrules
  - .agents/skills/spectra-audit/SKILL.md
  - .agents/skills/spectra-drift/SKILL.md
  - platform-parity-handoff/scripts/classify_diff.py
  - README.md
  - platform-parity-handoff/scripts/cross_check_string_mapping.py
-->

---
### Requirement: Dependency installation by default

An install without --record-usage that names skills with `--skill` SHALL install, besides the selected skills, every `required` and `support` dependency registered for them in `scripts/skill-dependencies.json`, followed transitively, and every `companion` entry of the selected skills. `--no-deps` SHALL limit the install to the selected skills. `--skill all` SHALL install every skill without reading the registry. A malformed registry, a registered dependency that has no skill folder, or a dependency cycle SHALL end the install before any file is copied, with a message that names `--no-deps`. The output SHALL list each skill added this way with the skill that needs it and the role.

#### Scenario: Dependencies come along
- **WHEN** one skill with registered dependencies is selected and the destination holds none of them
- **THEN** the selected skill and its dependencies SHALL be installed, and the output SHALL name each dependency with its role and the skill that needs it

##### Example: Selections and what is installed

| `--skill` | Other flags | Installed |
| --- | --- | --- |
| `native-product-implementation` | none | `native-product-implementation`, `ds-governance`, `frontend-product-implementation` |
| `native-product-implementation` | `--no-deps` | `native-product-implementation` |
| `uiux-director` | none | `uiux-director`, `anti-ai-style`, `ds-governance`, `storybook-product-prototype` |
| `storybook-product-prototype` | none | `storybook-product-prototype` |

#### Scenario: Opting out
- **WHEN** a skill with registered dependencies is selected with `--no-deps`
- **THEN** only the selected skill SHALL be installed and the registry SHALL NOT be read

#### Scenario: Registry error
- **WHEN** a selected skill's registry entry names a skill that has no folder in the repository
- **THEN** the installer SHALL exit with an error that names the missing skill and `--no-deps`, and the destination SHALL be unchanged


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
### Requirement: Existing copies of dependencies are kept

A skill brought in as a dependency or as a companion SHALL be installed only where its destination does not exist. Where the destination exists, the installer SHALL leave it unchanged, with or without `--force`, and SHALL list it as already installed together with how to replace it. `--force` SHALL replace only the selected skills. When a selected skill already exists and `--force` is absent, the installer SHALL report every such destination and exit with an error before copying any file.

#### Scenario: Dependency already installed
- **WHEN** a skill is selected with `--force`, one of its dependencies already exists at the destination with different content, and another dependency is absent
- **THEN** the selected skill SHALL be replaced, the existing dependency SHALL keep its content and be listed as already installed, and the absent dependency SHALL be installed

#### Scenario: Selected skill exists without force
- **WHEN** a selected skill already exists at the destination, `--force` is absent, and its dependencies are absent
- **THEN** the installer SHALL exit with an error and the destination SHALL be unchanged, with no dependency copied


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
### Requirement: Companion role

The registry SHALL accept the roles `required`, `support`, and `companion`, and any other role SHALL be an error. A `companion` entry SHALL be followed only from a selected skill: a skill brought in as a dependency or as a companion SHALL contribute its own `required` and `support` dependencies and SHALL NOT contribute its own `companion` entries.

#### Scenario: Companions are followed one level
- **WHEN** a selected skill lists a companion that itself lists a companion and a required dependency
- **THEN** the first companion and its required dependency SHALL be installed and the second companion SHALL NOT be installed

##### Example: One level

- **GIVEN** a registry where `uiux-director` lists `storybook-product-prototype` as `companion`, and `storybook-product-prototype` lists `production-data-integration` as `companion` and `ds-governance` as `required`
- **WHEN** `--skill uiux-director` is installed into an empty destination
- **THEN** `storybook-product-prototype` and `ds-governance` are installed and `production-data-integration` is not

#### Scenario: Unknown role
- **WHEN** a selected skill's registry entry uses a role other than the three accepted ones
- **THEN** the installer SHALL exit with an error and the destination SHALL be unchanged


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
### Requirement: Missing-only installation

With `--missing-only` the installer SHALL resolve the same set of skills as an install without it, install each skill whose destination does not exist, and leave every existing destination unchanged, the selected skills included, without reporting an error. When no destination is missing it SHALL say that nothing needs installing and exit successfully. `--missing-only` SHALL be rejected when combined with `--force`.

#### Scenario: Only the missing skills are added
- **WHEN** a skill that already exists at the destination is selected with `--missing-only` and one of its dependencies is absent
- **THEN** the absent dependency SHALL be installed, the selected skill SHALL keep its content, and the exit status SHALL be success

#### Scenario: Nothing is missing
- **WHEN** `--missing-only` runs and every skill in the resolved set exists at the destination
- **THEN** the destination SHALL be unchanged and the exit status SHALL be success

#### Scenario: Combined with force
- **WHEN** `--missing-only` is combined with `--force`
- **THEN** the installer SHALL report an error without changing any destination files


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
### Requirement: Source checkout pointer

After a successful user-scope install that is not a dry run, the installer SHALL write `.cm-skills-source.json` in each target skills folder, holding `schemaVersion` 1, `repository` set to the absolute path of the checkout the installer ran from, and `installer` set to `scripts/install_agent_skills.mjs`. It SHALL NOT rewrite a file whose content is already the same. It SHALL NOT write the file for project scope or in a dry run, and SHALL NOT add any file inside an installed skill folder.

#### Scenario: User scope records the checkout
- **WHEN** a skill is installed with user scope
- **THEN** each target skills folder SHALL hold `.cm-skills-source.json` whose `repository` is the checkout's absolute path, and each installed skill folder SHALL hold exactly the files of its source folder

#### Scenario: Project scope and dry run write no pointer
- **WHEN** a skill is installed with project scope, or with user scope and `--dry-run`
- **THEN** no `.cm-skills-source.json` SHALL be written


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
### Requirement: Linked destinations

The installer SHALL treat a symbolic link at a destination as an existing copy, including a link whose target no longer exists: it SHALL keep such a link when the skill is a dependency, a companion, or covered by `--missing-only`, SHALL report it as an existing copy when the skill is selected without `--force`, and SHALL replace the link itself, not its target, when the skill is selected with `--force`. When the skills folders of two selected agents resolve to the same folder, the installer SHALL handle each skill there once and SHALL NOT report the second agent's destination as a conflict. When copying or replacing a skill would write into that skill's own source folder, because the skills folder is a link into the source checkout, the installer SHALL exit with an error before changing any file, in a dry run as well. A failure of the file system during copying SHALL be reported as a message without a stack trace, saying that the install stopped part-way.

#### Scenario: Link whose target is gone
- **WHEN** a dependency's destination is a symbolic link to a folder that was moved away and its owner is selected with `--missing-only`
- **THEN** the installer SHALL exit successfully, the link SHALL be unchanged, and the other missing skills SHALL be installed

#### Scenario: Two agents share one folder
- **WHEN** `--agent all --scope user` is used where the Cursor skills folder is a link to the Claude Code skills folder
- **THEN** each skill SHALL be copied into that folder once, the Cursor destinations SHALL be listed as the same folder as Claude Code's, and the exit code SHALL be 0, with or without `--missing-only`

#### Scenario: Skills folder linked to the checkout
- **WHEN** the Claude Code skills folder is a link to the source checkout and a skill is selected with `--force`
- **THEN** the installer SHALL exit with an error naming the source skill directory, and every file of the checkout SHALL be unchanged

##### Example: what happens to an existing destination

| Destination | Skill is | Flags | Result |
| --- | --- | --- | --- |
| link, target gone | dependency | none | kept, listed as already installed |
| link, target gone | selected | none | error before any copy |
| link, target gone | selected | `--force` | link replaced by a copy |
| folder shared with an earlier agent | any | any | handled once, listed as the same folder |
| the skill's own source folder, reached through a linked skills folder | selected | `--force` | error, nothing changed |
| the skill's own source folder, reached through a linked skills folder | selected | `--missing-only` | kept |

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