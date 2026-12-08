## ADDED Requirements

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

### Requirement: Reading the documents by need

Before UI work in any mode, the skill SHALL read five core documents: `PRODUCT_BRIEF.md`, `DESIGN_DIRECTION.md`, `DESIGN_CONVENTIONS.md`, `EXPERIENCE_MAP.md`, and `DECISION_LOG.md`. It SHALL read the other files in `product-design/` only when the work needs them: the yearly files in `log/` when someone asks why or when something was decided or when a current entry appears to contradict an earlier decision; the latest report in `reviews/` in `review`, `fix`, and `designer-check`; the latest page in `designer-checks/` in `designer-check`; `PERSONAS.md` for a persona walkthrough; `direction-comparison.html` and `color-system.html` when the direction or the colors change; and the screenshots in `references/` for a reference study.

#### Scenario: A build does not read the history

- **WHEN** `build` runs in a project that holds the five core documents, three review reports, and two yearly log files
- **THEN** the session reads the five core documents and does not read the review reports or the yearly log files

#### Scenario: A question about why

- **WHEN** the product manager asks 「為什麼當初選綠色表示上漲？」 and `DECISION_LOG.md` no longer holds that entry
- **THEN** the session reads the yearly files in `product-design/log/` and answers from the entry it finds, with its date

### Requirement: Project memory status script

The skill SHALL ship `scripts/project-memory.mjs`, runnable with Node and no installation or network access, with three commands that take the target project's root.

`status` SHALL report the size in characters of each core document and their total; the number of entries, open questions by owner, and resolved questions in `DECISION_LOG.md`, with the yearly files and their counts; the number of active, unconfirmed, and retired conventions and the active count per section; how many decisions wait for the product manager, as the sum of their open questions and the unconfirmed conventions; the number of non-merge commits outside `product-design/` since the documents last changed and that date, or that the check was skipped and why; for `AGENTS.md` and `CLAUDE.md` at the project root, whether the file is absent, has no block, holds a setup block, holds a full block that is current, outdated, or newer than the skill's, or holds markers that are not one pair; and the list of what is due. It SHALL read a log whose decisions are bullets instead of table rows and report that shape. `--json` SHALL print the same as JSON.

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

## MODIFIED Requirements

### Requirement: Durable product-design documents

The skill SHALL record its decisions in the target project's `product-design/` folder as five documents created from the skill's templates: `PRODUCT_BRIEF.md` (target audience, context of use, device, expertise, product purpose, success measures, non-goals, research summary with sources), `DESIGN_DIRECTION.md` (the eight design decisions, the density profile, the Material Design 3 token plan, and the not-doing list), `DESIGN_CONVENTIONS.md` (the product's own rules for repeated choices of layout, wording, color use, type use, components, and states), `EXPERIENCE_MAP.md` (core tasks, feature registry, navigation model, depth thresholds), and `DECISION_LOG.md` (the document language, the team's designer, and dated entries recording what changed, why, and who confirmed it, with older entries kept unchanged in `product-design/log/`). Before UI work in any mode, the skill SHALL read these five documents and treat confirmed entries as the authority for the product. The skill SHALL NOT keep decisions only in conversation memory.

#### Scenario: Later session continues from the documents

- **WHEN** a new AI session runs `build` in a project whose `product-design/` folder holds a confirmed brief, direction, conventions, and experience map
- **THEN** the session reads the five documents before generating UI and does not re-ask questions those documents already answer

#### Scenario: Unconfirmed content is labeled

- **WHEN** the skill writes an inferred or assumed answer the product manager has not confirmed
- **THEN** the entry is marked as unconfirmed in the document and is listed as an open question in `DECISION_LOG.md`, except an `unconfirmed` convention, whose Confirmation cell is its record

### Requirement: Agent instruction pointer

After it first creates `product-design/`, or when the documents exist and an instruction file at the target project root has no block, the skill SHALL add a managed block delimited by `<!-- uiux-director:START -->` and `<!-- uiux-director:END -->` to each existing `AGENTS.md` and `CLAUDE.md` at the target project root, instructing agents to read the `product-design/` documents before UI work. The block SHALL also instruct agents, including when the skill is not invoked, to update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry in the same change whenever they add, remove, or move a feature or change what a confirmed entry describes, and to ask and record a reason before changing an entry marked `confirmed (designer)`. The block SHALL instruct agents to use the skill in the matching mode, without being asked, for any request that makes or changes something users see (`build` for a screen, `feature-change` for adding, removing, or moving a feature), to leave requests with nothing users see unaffected, to state a feature's tier, entry location, and steps before adding it, to look at a rendered screen after making or changing it, and, when the skill is not installed, to follow the block's own rules and say that the skill's checks were not run. The block SHALL list `DESIGN_CONVENTIONS.md`, SHALL instruct agents to follow its conventions, and SHALL instruct them to add a row when the user states a rule or corrects something that will come up again.

The block SHALL carry a version line after its opening marker. Re-running SHALL replace the managed block rather than duplicate it, SHALL replace a setup block written earlier by project activation, and SHALL NOT modify content outside the markers. Once per session, the first time a mode runs, the skill SHALL replace a full block whose version is lower than its own or absent and SHALL say so in one sentence; it SHALL leave a block whose version is higher and SHALL say that the installed skill is older than the project's block. When neither file exists, the skill SHALL ask the user which file to create before writing one.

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

#### Scenario: A block written by an earlier version is brought up to date

- **WHEN** a mode first runs in a session, in a project whose `CLAUDE.md` holds a full block without a version line
- **THEN** the block between the markers is replaced with the current one, the rest of `CLAUDE.md` is unchanged, and the reply says in one sentence that the block was updated

#### Scenario: A block written by a later version is kept

- **WHEN** a mode first runs in a session, in a project whose block carries a version line one number higher than the installed skill's block
- **THEN** the block is unchanged and the reply says that the installed skill is older than the project's block
