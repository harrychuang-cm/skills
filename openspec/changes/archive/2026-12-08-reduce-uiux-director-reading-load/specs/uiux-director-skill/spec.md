## ADDED Requirements

### Requirement: Reading list by mode

The skill SHALL hold `references/reading-list.md`, which names the sections of the skill's reference files that each kind of request needs, each section written as `<file> › <Heading>`. It SHALL hold one list of the sections every mode needs, one list for each of `build`, `review`, `fix`, `feature-change`, `designer-check`, and `handoff`, three lists for `discover` (the interview and research, the direction, and the experience map), and one list each for a design question, routed work, the first-touch question, and enabling the skill for a project. Each list SHALL state a limit in characters and SHALL name the cases in which a further section or list is needed. The `build` list together with the sections every mode needs SHALL NOT exceed 90,000 characters. Every `##` section of every reference file, other than a `When To Read` section, SHALL be named by at least one list or case, either as a whole or through each of its `###` sections.

The skill SHALL ship `scripts/reading-list.mjs`, runnable with Node and no installation or network access, which reads only the skill's own folder and writes no file. Given the name of a list, it SHALL print the text of every section that list names, unchanged and each section once, each preceded by a line that gives its file and heading; for a mode's list it SHALL print the sections every mode needs first. Before the sections it SHALL print the number of sections and characters, a statement that the output is all the reference text the request needs, the `--after` value that a later list in the same session uses, and each case with the command that prints what the case needs. With `--after` and one or more list names it SHALL omit the sections those lists print and name them instead; where a section it prints holds one of them, it SHALL print that section with one line in place of the part already printed. With `--section` it SHALL print only the named sections. With `--sizes` it SHALL print, for each list, its number of sections, its characters, the characters of the whole files those sections come from, and its limit. It SHALL exit with code 1 and print nothing to standard output when the list name is unknown, a named section does not exist, or no argument is given.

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

## MODIFIED Requirements

### Requirement: Project memory status script

The skill SHALL ship `scripts/project-memory.mjs`, runnable with Node and no installation or network access, with three commands that take the target project's root.

`status` SHALL report the size in characters of each core document and their total; the number of entries, open questions by owner, and resolved questions in `DECISION_LOG.md`, with the yearly files and their counts; for the newest ten entries, their average length in characters and how many exceed 400 characters, where an entry's length is that of its Change and Reason cells, or of the whole item when the log is written as bullets; the number of active, unconfirmed, and retired conventions and the active count per section; how many decisions wait for the product manager, as the sum of their open questions and the unconfirmed conventions; the number of non-merge commits outside `product-design/` since the documents last changed and that date, or that the check was skipped and why; for `AGENTS.md` and `CLAUDE.md` at the project root, whether the file is absent, has no block, holds a setup block, holds a full block that is current, outdated, or newer than the skill's, or holds markers that are not one pair; and the list of what is due. It SHALL read a log whose decisions are bullets instead of table rows and report that shape. `--json` SHALL print the same as JSON.

`rotate` SHALL carry out the move the Bounded decision log requirement describes. It SHALL verify before writing that the rows kept and the rows moved add up to the rows before and that each moved line appears unchanged in its yearly file; when that fails it SHALL write nothing and exit with code 2. When no limit is passed it SHALL write nothing and say so. `--dry-run` SHALL report what would move and write nothing.

`refresh-block` SHALL replace, in each root instruction file that holds a full block whose version is lower than the skill's or absent, the text between and including the two markers with the skill's current block, and SHALL change nothing outside the markers. It SHALL NOT create a file, add a block to a file that has none, replace a setup block, replace a block whose version is higher, or touch a file whose markers are not one pair.

The script SHALL write only `product-design/DECISION_LOG.md`, files in `product-design/log/`, and root instruction files that already hold a block. It SHALL exit with code 1 when `product-design/DECISION_LOG.md` is missing or the arguments are wrong.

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

- **WHEN** any command runs on a folder without `product-design/DECISION_LOG.md`
- **THEN** nothing is written, the error names the missing file, and the exit code is 1

#### Scenario: Status reports entries that run long

- **WHEN** `status` runs on a log with 12 table-row entries whose newest ten have Change and Reason cells of 450 characters together in three rows and 200 in the other seven
- **THEN** the output reports an average of 275 characters and 3 entries over 400 for the newest ten, and the list of what is due gains nothing from it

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

