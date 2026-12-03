## MODIFIED Requirements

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

## ADDED Requirements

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
