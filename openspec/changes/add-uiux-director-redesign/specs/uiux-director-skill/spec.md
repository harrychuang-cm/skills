## ADDED Requirements

### Requirement: Redesign

When `PRODUCT_BRIEF.md` exists and the person asks for a redesign (in words such as 改版, 重新設計, 大改, or 換方向), or a request would change the design concept, the target users or the product purpose, or three or more of the eight recorded design decisions at once, the skill SHALL ask once, as the reply's one question, whether to change the entries one at a time as direction changes or to treat the request as a redesign. A request that changes fewer recorded design decisions, and not the concept, the target users, or the purpose, SHALL remain a direction change in `build` and SHALL NOT be asked this question. A redesign SHALL run in `discover`.

A redesign SHALL first ask which parts it reopens, in one question whose three options can be combined: the target users and the product purpose; the look (the concept and signature elements, the design principles, the eight design decisions, color, type, and motion); the navigation and structure. It SHALL rerun only the Discover steps the chosen parts need: the interview and the research for the first, the direction step for the second, the experience map step for the third. It SHALL leave the documents of the parts not chosen as they are. When the first part is chosen without the second, the reply SHALL say in one sentence that the recorded direction was drawn for the earlier audience and SHALL ask whether to reopen the look as well.

Before the first `product-design/` document of the redesign is written, which is after the product manager confirms the first summary or chooses a direction, the skill SHALL run the `redesign` command of `scripts/project-memory.mjs` on the project root, and SHALL then append one `DECISION_LOG.md` entry that says the redesign began, names the archive folder the command reports, and gives the product manager's reason. It SHALL NOT run the command when the redesign ends before anything is confirmed. When the command exits with an error, the skill SHALL write no document of the redesign and SHALL say what failed.

The redesign SHALL NOT change existing screens. After the new direction is written, the skill SHALL name the screens that still follow the earlier direction in one Open Question owned by the product manager and SHALL offer `review` against the new direction.

The skill SHALL read the files in `product-design/archive/` only when someone asks how the product was before a redesign or how it changed across one, and SHALL NOT read them before UI work.

#### Scenario: A redesign request in a project with a brief

- **WHEN** the product manager says 「產品要改版，整個重新設計」 in a project whose `PRODUCT_BRIEF.md` and `DESIGN_DIRECTION.md` are confirmed
- **THEN** the reply asks one question offering to change the entries one at a time or to treat the request as a redesign, and writes nothing to `product-design/` before the answer

#### Scenario: Two decisions change

- **WHEN** a request changes the density and the corner shape, and not the concept, the target users, or the purpose
- **THEN** it is handled as a direction change in `build`, and no redesign question is asked

#### Scenario: A redesign of the look only

- **WHEN** the product manager chooses a redesign and answers the scope question with the look alone
- **THEN** the interview and the research are not run again, `PRODUCT_BRIEF.md` and `EXPERIENCE_MAP.md` are not rewritten, and the direction step builds a new `direction-comparison.html`

#### Scenario: The earlier documents are kept before the first write

- **WHEN** the product manager chooses a candidate on the new comparison page
- **THEN** `project-memory.mjs redesign` runs before `DESIGN_DIRECTION.md` is rewritten, `product-design/archive/<date>/DESIGN_DIRECTION.md` equals the file as it was before, and the first entry under Entries in `DECISION_LOG.md` names that folder and the reason

#### Scenario: A redesign that stops before any confirmation

- **WHEN** the product manager answers the scope question and the session ends during the interview, before any summary is confirmed
- **THEN** `product-design/archive/` is not created, `DECISION_LOG.md` holds no `Redesign:` line, and no document is changed

#### Scenario: Existing screens after a redesign

- **WHEN** the new direction is written in a project with five built screens
- **THEN** no UI source file is changed, one Open Question owned by the product manager names the five screens, and the reply offers `review` against the new direction

#### Scenario: A build after a redesign does not read the archive

- **WHEN** `build` runs in a project that holds `product-design/archive/2026-12-10/`
- **THEN** the session reads the five core documents and does not open any file in `product-design/archive/`

### Requirement: Going through the earlier rules after a redesign

After a redesign writes the new direction to `DESIGN_DIRECTION.md`, the skill SHALL go through the earlier rules in one pass in the same session. The pass SHALL cover every active convention in `DESIGN_CONVENTIONS.md` whose Since date is before the redesign date, or that has no Since date, and whose Source does not say it was kept in this redesign; and every confirmed entry, in a document the redesign did not rewrite, that the new direction contradicts. Rows under Open Questions whose entry the redesign rewrote SHALL be moved to Resolved Questions with the answer `no longer applies` before the pass is listed.

Before listing, the skill SHALL sort each item into one group: kept (it still fits the new direction), replaced (it contradicts the new direction, and the item states the rule or entry that would replace it, or that it is retired without a replacement), or to decide (the skill cannot tell). It SHALL list the three groups in one message, kept and replaced first, one numbered line per item in plain words, with at most seven items in the to-decide group, those that shape core-task screens first. Items past the seventh SHALL wait for a later pass.

A general yes (「都可以」) SHALL accept the sort of the kept and replaced groups. A kept convention SHALL read `confirmed` and SHALL have `kept in redesign <YYYY-MM-DD>` appended to its Source cell. A replaced convention SHALL be retired with the redesign date and the replacing row's ID as its reason, and the replacing row SHALL be written `confirmed`. A replaced entry SHALL be rewritten in its document. Items in the to-decide group SHALL be settled only by an answer that names them, and an item the product manager does not answer SHALL stay as it is. The pass SHALL append one `DECISION_LOG.md` entry that lists the kept, replaced, and retired IDs.

A convention or entry marked `confirmed (designer)` SHALL NOT be changed by the pass. The pass SHALL say how many there are and SHALL add one Open Question owned by the designer that names them.

Until a convention recorded before the redesign is kept or replaced, `build`, `fix`, and `feature-change` SHALL follow the new direction where the two disagree, SHALL name the convention in the sentence that describes the result, and SHALL NOT retire the convention outside a pass. When the product manager declines the pass, the skill SHALL change nothing and SHALL leave the waiting conventions to the status check.

#### Scenario: The pass sorts the earlier conventions

- **WHEN** the new direction is written in a project with fourteen active conventions recorded before the redesign date
- **THEN** one message lists the fourteen, numbered, in the groups kept, replaced, and to decide, with no more than seven in the last group

##### Example: one sort

| Convention | New direction | Group |
| --- | --- | --- |
| WORD-1 「按鈕用動詞開頭」 | Says nothing about wording | kept |
| COL-2 「漲跌只用文字顏色，不鋪底色」 | Records up and down as tinted chips on quote rows | replaced, by a new COL row written to match the chips |
| LAY-3 「主要操作固定在畫面底部」 | Moves primary actions into the page header on wide screens and says nothing about phones | to decide |

#### Scenario: A general yes settles the first two groups

- **WHEN** the product manager answers 「都可以」 to that list
- **THEN** WORD-1 reads `confirmed` with `kept in redesign 2026-12-10` in its Source, COL-2 is under Retired with the date and the new row's ID, the new COL row reads `confirmed`, LAY-3 is unchanged, and one `DECISION_LOG.md` entry lists the kept, replaced, and retired IDs

#### Scenario: A designer-confirmed convention

- **WHEN** the pass meets TYPE-1 marked `confirmed (designer)` that the new direction contradicts
- **THEN** TYPE-1 is not changed, the pass says one item waits for the designer, and one Open Question owned by the designer names TYPE-1

#### Scenario: An earlier convention before the pass is done

- **WHEN** the product manager declined the pass, COL-2 was recorded before the redesign, and `build` makes a quote row
- **THEN** the row follows the new direction's tinted chips, the sentence describing the result names COL-2, and COL-2 stays active and unretired

### Requirement: Redesign script and status

`scripts/project-memory.mjs` SHALL provide a `redesign` command that takes the project root and accepts `--date <YYYY-MM-DD>` (default: today), `--dry-run`, and `--json`, with no installation or network access. It SHALL:

- copy, byte for byte, each of `PRODUCT_BRIEF.md`, `DESIGN_DIRECTION.md`, `DESIGN_CONVENTIONS.md`, `EXPERIENCE_MAP.md`, `PERSONAS.md`, `direction-comparison.html`, and `color-system.html` that exists in `product-design/` into `product-design/archive/<date>/`, or into `<date>-2`, `<date>-3`, and so on when that folder exists;
- move every row under Entries dated before the date, and every row under Resolved Questions resolved before the date, to `product-design/log/<YYYY>.md` by the year of its date, with its text unchanged, and update the `Earlier entries:` and `Earlier answers:` lines as `rotate` does, leaving Open Questions in place;
- write the line `Redesign: <date> (archive/<folder>/)` among the header lines of `DECISION_LOG.md`, replacing an earlier `Redesign:` line.

Before writing, it SHALL verify that each copy equals its source, that the rows kept and the rows moved add up to the rows before, and that each moved line appears unchanged in its yearly file; when a check fails it SHALL write nothing and exit with code 2. It SHALL write nothing and exit with code 1 when the project has no `product-design/DECISION_LOG.md`, when neither `PRODUCT_BRIEF.md` nor `DESIGN_DIRECTION.md` exists, or when the date is not a valid `YYYY-MM-DD`. `--dry-run` SHALL report what it would copy and move and SHALL write nothing.

`status` SHALL report the date and folder of the `Redesign:` line, and the number of active conventions whose Since date is before that date or missing, whose Source does not contain `redesign <date>`, and that are not `confirmed (designer)`. When that number is above zero, `status` SHALL list `redesign-pass` as due. The skill SHALL act on `redesign-pass` by offering the pass once per session, in one sentence after the result, before the offer that `confirm-open-questions` calls for when both are due.

#### Scenario: A redesign moves the earlier log and keeps the documents

- **WHEN** `redesign` runs with `--date 2026-12-10` on a project whose log holds 24 entries dated 2026, 4 resolved questions, and 3 open questions, and whose `product-design/` holds the five core documents and `color-system.html`
- **THEN** `product-design/archive/2026-12-10/` holds the four core documents other than `DECISION_LOG.md` and `color-system.html`, each equal to its source; `product-design/log/2026.md` holds the 24 entries and the 4 answers with their text unchanged; `DECISION_LOG.md` holds no entry, the 3 open questions, pointer lines naming `log/2026.md`, and the line `Redesign: 2026-12-10 (archive/2026-12-10/)`

#### Scenario: A second redesign on the same day

- **WHEN** `redesign` runs again with `--date 2026-12-10` on that project
- **THEN** the documents are copied into `product-design/archive/2026-12-10-2/` and the `Redesign:` line names that folder, and the log holds only one `Redesign:` line

#### Scenario: Nothing to redesign

- **WHEN** `redesign` runs on a project whose `product-design/` holds `DECISION_LOG.md` but neither `PRODUCT_BRIEF.md` nor `DESIGN_DIRECTION.md`
- **THEN** the command exits with code 1 and no file is created or changed

#### Scenario: A failed check writes nothing

- **WHEN** the verification of a redesign finds that a moved row is missing from its yearly file
- **THEN** the command exits with code 2, `product-design/archive/` gains no folder, and `DECISION_LOG.md` and `product-design/log/` are unchanged

#### Scenario: Status counts the conventions waiting for the pass

- **WHEN** `status` runs on a project whose `DECISION_LOG.md` holds `Redesign: 2026-12-10 (archive/2026-12-10/)`
- **THEN** it reports the date, the folder, and the count of waiting conventions, and lists `redesign-pass` as due when the count is above zero

##### Example: which conventions are counted

| Convention | Since | Source | Confirmation | Counted |
| --- | --- | --- | --- | --- |
| LAY-1 | 2026-11-02 | PM in the conversation, 2026-11-02 | confirmed | yes |
| WORD-2 | 2026-11-20 | 首頁, 2026-11-20; kept in redesign 2026-12-10 | confirmed | no |
| COL-4 | 2026-12-10 | PM in the conversation, 2026-12-10 | confirmed | no |
| TYPE-1 | 2026-10-01 | designer (Amy), check 2026-10-01 | confirmed (designer) | no |
| COMP-3 | (empty) | 首頁、明細 | unconfirmed | yes |
