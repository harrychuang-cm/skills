## ADDED Requirements

### Requirement: Short reading list for small visible edits

A small visible edit SHALL be a `build` request that changes, on one screen, only wording, one size, one spacing, or one color to another existing token, and that needs no new token, no other value for a token, no new component, and no new or changed motion. `references/build-rules.md` SHALL hold this definition, every other reference SHALL point to it instead of restating it, and `SKILL.md` SHALL state it briefly enough to be applied before any reference is read. For a small visible edit the skill SHALL run `reading-list.mjs build-small`; the mode SHALL still be `build` in the reply and in the log. When it is unclear whether a request is a small visible edit, the skill SHALL run `build`.

The `build-small` list SHALL hold the sections every mode needs, the reply and recording rules of `build`, deciding with conventions, using tokens in UI, the craft checklist, looking at the result, and keeping a snapshot. It SHALL NOT hold a section of `motion-design.md`, `visual-craft.md › Craft Moves`, `design-principles.md › Deciding With Principles`, or `project-memory.md › Design Conventions`. Its first case SHALL name the `build` list for a request that turns out to need a new token, another value for a token, a new component, a layout change, motion, or a change on more than one screen. When that case arises the skill SHALL run `reading-list.mjs build --after build-small` before it makes that part of the change.

#### Scenario: A wording change reads the short list

- **WHEN** a product manager writes 「把首頁的『新增』按鈕改成『加入自選』」 in a project with a confirmed direction
- **THEN** the session runs `reading-list.mjs build-small` and not `reading-list.mjs build`, only that wording changes in the UI source, and the reply names `build` and gives the result in one sentence

#### Scenario: An edit that turns out not to be small

- **WHEN** a product manager writes 「把主要按鈕改成橘色」 and the project has no orange token and a confirmed primary color
- **THEN** the sections of `build` are read, by `build` alone or by `build --after build-small`, and the reply names the confirmed entry the request would change and asks before anything is changed

##### Example: which list a request reads

| Request | List |
| --- | --- |
| 「按鈕文字改成『加入自選』」 | `build-small` |
| 「持股列表每一列再鬆一點」, with an existing spacing token that fits | `build-small` |
| 「這行說明改成次要文字的顏色」, with an existing token for secondary text | `build-small` |
| 「主要按鈕改成橘色」, with no orange token | `build` |
| 「按鈕按下去要有回饋動畫」 | `build` |
| 「在個股頁加一個底部面板」 | `build` |
| 「所有頁面的標題都改小一級」 | `build` |

### Requirement: Status output carries its own instructions

For each item in its `due` list, `project-memory.mjs status` SHALL print, on that item's line, what to do, when to do it, and the words to say when fixed words exist, so that the item can be carried out without a table in the references; when an item needs more steps than one line holds, the line SHALL name the reference section that holds them. It SHALL print no instruction for an item that is not due. The items, the conditions that make them due, and the `--json` output SHALL stay unchanged.

`references/project-memory.md › The Status Check` SHALL NOT repeat these instructions. A section named The Status Check Without Node SHALL hold them for every `due` item, together with the steps for doing the check by reading, and SHALL be read only when the host cannot run Node. The consistency test SHALL fail when an item the script can print as due is missing from that section, or the section names an item the script cannot print.

#### Scenario: Due items are carried out from the output alone

- **WHEN** `status` reports `rotate` and `refresh-block` as due at the start of a `build`
- **THEN** the session runs both commands, says once in one sentence that the block was updated, says nothing about the rotation, and does not read The Status Check Without Node

#### Scenario: Nothing is due

- **WHEN** `status` runs on a project with nothing due
- **THEN** the output holds `due: nothing` and no instruction for any item

#### Scenario: A due item without its row fails the test

- **WHEN** the script gains a `due` item that The Status Check Without Node does not name
- **THEN** the consistency test fails and its message names the item

### Requirement: Build evaluation scenarios

The repository SHALL hold `evals/uiux-director/`, outside the skill's folder, with a fixture project that needs no package installation, at least five scenario files, and a `README.md` that says how to run and judge them. The scenarios SHALL cover a wording change, a spacing change, a request that sounds small and is not, a new panel with motion, and a session that starts with items due. Each scenario SHALL hold the request word for word, the state of the fixture it starts from, what has to be observed, and what must not be observed, each judged from the changed files, the commands that were run, or the reply. The agent that runs a scenario SHALL be given the request and the `SKILL.md` to follow, and SHALL NOT be given the expectations. The repository installer SHALL NOT list or install anything from `evals/`.

A change that moves sections between reading lists, or removes a section from one, SHALL run the scenarios with the skill as it was before and as it is after, and SHALL record both results. An expectation that passes before and fails after SHALL be run twice more on both sides, and SHALL count as a regression when it fails in at least two of the three runs after the change and passes in at least two of the three before it. A change with a regression SHALL NOT be reported as complete.

#### Scenario: The scenarios are not installed

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director` runs from a checkout that holds `evals/uiux-director/`
- **THEN** no file from `evals/` is in the skills folder

##### Example: when a difference counts as a regression

| Before, three runs | After, three runs | Regression |
| --- | --- | --- |
| pass, pass, pass | fail, fail, pass | yes |
| pass, pass, pass | fail, pass, pass | no |
| pass, fail, fail | fail, fail, fail | no |

## MODIFIED Requirements

### Requirement: Reading list by mode

The skill SHALL hold `references/reading-list.md`, which names the sections of the skill's reference files that each kind of request needs, each section written as `<file> › <Heading>`. It SHALL hold one list of the sections every mode needs, one list for each of `build`, `review`, `fix`, `feature-change`, `designer-check`, `handoff`, and `story`, one shorter `build-small` list for a `build` that is a small visible edit, three lists for `discover` (the interview and research, the direction, and the experience map), and one list each for a design question, routed work, the first-touch question, and enabling the skill for a project. Each list SHALL state a limit in characters and SHALL name the cases in which a further section or list is needed. The `build` list together with the sections every mode needs SHALL NOT exceed 90,000 characters, the `build-small` list together with them SHALL NOT exceed 55,000 characters, and the limit `references/reading-list.md` states for either list SHALL NOT be higher than these numbers. Every `##` section of every reference file, other than a `When To Read` section, SHALL be named by at least one list or case, either as a whole or through each of its `###` sections.

The skill SHALL ship `scripts/reading-list.mjs`, runnable with Node and no installation or network access, which reads only the skill's own folder and writes no file. Given the name of a list, it SHALL print the text of every section that list names, unchanged and each section once, each preceded by a line that gives its file and heading; for a mode's list it SHALL print the sections every mode needs first. Before the sections it SHALL print the number of sections and characters, a statement that the output is all the reference text the request needs, the `--after` value that a later list in the same session uses, and each case with the command that prints what the case needs, naming only the sections that the output and the `--after` lists do not already hold, and leaving out a case with none left. With `--after` and one or more list names it SHALL omit the sections those lists print and name them instead; where a section it prints holds one of them, it SHALL print that section with one line in place of the part already printed. With `--section` it SHALL print only the named sections. With `--sizes` it SHALL print, for each list, its number of sections, its characters, the characters of the whole files those sections come from, and its limit. It SHALL exit with code 1 and print nothing to standard output when the list name is unknown, a named section does not exist, or no argument is given.

After a mode is resolved, the skill SHALL run the script once for that mode, with `build-small` in place of `build` when the request is a small visible edit, and SHALL NOT also open the reference files its output was drawn from. It SHALL load a further section only when one of the listed cases arises or a step of `SKILL.md` names a section the output does not hold. When the host cannot run the script, the skill SHALL read the sections the reading list names for the mode.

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
| `reading-list.mjs build-small` | Those of Every Mode, then those of `build-small` |
| `reading-list.mjs build --after build-small` | Those of `build` that neither Every Mode nor `build-small` names |
| `reading-list.mjs fix --after build` | Those of `fix` that neither Every Mode nor `build` names |
| `reading-list.mjs question` | Those of `question` only |
| `reading-list.mjs --section "roles.md › Handoff"` | That one section |
| `reading-list.mjs polish` | None; exit code 1 |

#### Scenario: A story prints the story rules and not the build rules

- **WHEN** `node scripts/reading-list.mjs story` runs in the skill's folder
- **THEN** the output holds the text of `story.md › Making A Story` and of `screen-history.md › Reading The History`, does not hold the text of `build-rules.md › The Reply` or `visual-craft.md › The Craft Checklist`, and names `story.md › Without Snapshots` and `story.md › The Video` as cases
