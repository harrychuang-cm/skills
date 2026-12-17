## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Instruction file question while building

**Reason**: The skill no longer asks whether to create an instruction file. Missing files are created without asking once the skill is in use, as the Instruction files written without asking requirement describes.

**Migration**: Nothing to do in a project. A project that already holds `Instruction block: declined` in `DECISION_LOG.md` keeps that answer and receives no block. The rule that a refusal or a removal request sets that line moves to the Instruction files written without asking requirement.
