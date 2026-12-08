## ADDED Requirements

### Requirement: Team and decision areas

`DECISION_LOG.md` SHALL hold a Team section, after its header lines and before the entries, with one row per person: who they are, their role, the areas they decide, the date they joined, and the date they left when they have. The areas SHALL be `product` (audience, purpose, features, and flows), `design` (the look and feel: the direction and the conventions), and `engineering` (technical constraints, where data comes from, and logic). A person MAY decide more than one area. Without another statement from the person, a product manager SHALL decide `product`, and `design` as well when the team has no designer; a designer SHALL decide `design`; an engineer SHALL decide `engineering`; a person who does everything SHALL decide all three; and any other role SHALL decide none. The section SHALL NOT record an email address. A person who leaves SHALL keep their row with the date they left.

In a project whose `DECISION_LOG.md` has no Team section, the skill SHALL treat the person in the conversation as deciding `product` and SHALL add the section the first time a role is recorded.

#### Scenario: A solo builder decides every area

- **WHEN** the person answers the role question with 「都自己來」
- **THEN** the Team section gains one row for them with Decides `product, design, engineering`, and their confirmations in all three areas are recorded as `confirmed`

#### Scenario: A project from before the Team section

- **WHEN** `build` runs in a project whose `DECISION_LOG.md` has a `Designer: none` line and no Team section, and the person does not say who they are
- **THEN** the request is carried out as for a person who decides `product`, in plain language

##### Example: default areas by role

| Role the person gives | `Designer:` line | Decides |
| --- | --- | --- |
| PM | `none` | `product, design` |
| PM | `Amy` | `product` |
| designer | any | `design` |
| engineer | any | `engineering` |
| 都自己來 | any | `product, design, engineering` |
| 行銷 | any | — |

### Requirement: Knowing who is in the conversation

The skill SHALL resolve who is in the conversation from the first of these that applies: what the person says about their role in this conversation; the Team row whose name, or the git user name written in parentheses after it, equals the git user name configured for the project, compared without regard to case (when no git user name is configured, the only row of a team of one); otherwise the person is unknown. The skill SHALL ask an unknown person once what they are mainly responsible for in the product, offering product, design, engineering, and all of them, and SHALL record the answer in the Team section so that the person is not asked again. When the name the person gives differs from the git user name and the git user name is theirs, the row SHALL hold the git user name in parentheses after the name; when the git user name is another person's name or another current row already holds it, the row SHALL NOT hold it. A row whose leaving date is filled in SHALL match nobody. When the answer shows that a request this session recorded as `confirmed` lies outside the person's areas, the skill SHALL correct those records to `unconfirmed` in place and open the question for the area's decider.

In `discover` the role question SHALL be asked with the document language question, before any other question. In every other mode the skill SHALL carry out the request first and ask after the result, as the one question of that reply. The first-touch question SHALL be asked alone, and the role question SHALL follow in the next reply. When the role question and the offer to go through open questions in one pass are both due, the role question SHALL come first, and that offer SHALL be made only to a person who decides `product`. When the host cannot ask or the person does not answer, the skill SHALL treat the person as deciding `product` and SHALL record nothing.

#### Scenario: Role is confirmed at the start of discover

- **WHEN** `discover` starts in a project with no `product-design/` folder
- **THEN** the first message asks the document language and what the person is mainly responsible for, and no interview question comes before both are answered

#### Scenario: A known person is not asked

- **WHEN** a session starts in a project whose Team section holds a row for `Harry` and the git user name is `Harry`
- **THEN** the skill uses that row's areas and asks no role question

#### Scenario: An unknown person in build

- **WHEN** `build` is requested by a person no Team row matches and who has not said who they are
- **THEN** the screen is made first, and the reply ends with the role question as its one question

#### Scenario: A name that differs from the git user name

- **WHEN** a person answers the role question with 「我是 PM，叫我 Harry」 and the git user name is `harrychuang`
- **THEN** the Team row reads `Harry (harrychuang)`, and a later session with the same git user name asks no role question

#### Scenario: A shared machine

- **WHEN** a person answers the role question with 「工程，我是 Ray」 and the git user name is `Harry Chuang`
- **THEN** the Team row reads `Ray` without the git user name, and a later session with git user name `Harry Chuang` is not taken for Ray

#### Scenario: Someone who left is not recognized

- **WHEN** the Team row that matches the git user name has its leaving date filled in
- **THEN** the person is treated as unknown and is asked the role question after the result

#### Scenario: What the person says wins over the recorded row

- **WHEN** the Team row for the git user says `PM` and the person writes 「這次我幫設計師 Amy 轉達她的決定」
- **THEN** the decisions in that message are recorded as the designer's, relayed by the product manager

### Requirement: Status reports the team and the person

The `status` command of `scripts/project-memory.mjs` SHALL report the Team section: whether it exists, how many people it lists who have not left, and who decides each of `product`, `design`, and `engineering`. It SHALL report the person at the keyboard: the configured git user name, whether a Team row matches it, and that row's name, role, and areas. When more than one current row matches, the person SHALL be reported as not known, with the rows that match. It SHALL list `ask-role` as due, after every other due value, when no single row matches. It SHALL NOT write the Team section.

#### Scenario: A known person

- **WHEN** `status` runs with git user name `Tester` on a project whose Team section lists `Tester` as PM deciding `product` and `Amy` as designer deciding `design`
- **THEN** it reports two people, `Tester` under `product` and `Amy` under `design`, the person as known with role `PM`, and `ask-role` is not due

#### Scenario: An unknown person

- **WHEN** `status` runs on a project whose `DECISION_LOG.md` has no Team section
- **THEN** it reports that there is no Team section, the person as not known, and `ask-role` as due

##### Example: who is recognized

| Team rows (Who, Until) | Git user name | Known | `ask-role` |
| --- | --- | --- | --- |
| `Tester`, — | `Tester` | yes | not due |
| `Harry (tester)`, — | `Tester` | yes | not due |
| `Amy`, — | `Tester` | no | due |
| `Tester`, 2026-12-05 | `Tester` | no | due |
| `Mia`, — | none | yes (team of one) | not due |
| `Mia`, — and `Amy`, — | none | no | due |
| `Ray (Tester)`, — and `小陳 (tester)`, — | `Tester` | no | due |

### Requirement: Speaking and recording by area

The skill SHALL fit what it says to the person it is talking to. To a person who decides `product` it SHALL use plain language, lead with the conclusion and what it means for users, and explain any design term in the same sentence. To a person who decides `design` it MAY use design terms and SHALL name the entries, check IDs, tokens, and conventions concerned. To a person who decides `engineering` it SHALL say what was made, in which files and components, with which tokens and states, which logic was left untouched, and what data is still missing. The parts and limits of a `build` reply SHALL stay the same for every role.

A person SHALL confirm only within the areas they decide. A request outside those areas SHALL still be carried out, SHALL be recorded as `unconfirmed` with who asked for it, and SHALL be covered by an Open Question owned by the area's decider. When such a request would change a `confirmed` entry, the skill SHALL name the entry and who decides it and SHALL ask whether that person agreed; without that agreement it SHALL change the screen only when the person says to go ahead, SHALL leave the entry unchanged, and SHALL open a question for the decider that names the screen that now differs. A question that blocks the work SHALL be put only to a person who decides its area; otherwise the skill SHALL take the option that stays within the recorded limits and record the trade-off as an Open Question.

A technical constraint stated by a person who decides `engineering`, or their answer to an Open Question owned by engineering, SHALL be recorded as `confirmed (engineering)` without resolving a mode. When it answers part of an Open Question, that part SHALL move to Resolved Questions; when it leaves a choice in another area open, the skill SHALL open that question for the area's decider.

#### Scenario: An engineer asks for a visual change

- **WHEN** a person who decides only `engineering` asks to move the primary button of a screen to the top, against no confirmed entry
- **THEN** the button is moved, the placement is recorded as `unconfirmed` with the engineer named as the one who asked, and an Open Question owned by the product manager or the designer covers it

#### Scenario: An engineer's request would change a confirmed entry

- **WHEN** a person who decides only `engineering` asks to remove a feature that the Feature Registry lists as `active` and confirmed
- **THEN** the reply names the entry and says the product manager decides it, asks whether the product manager agreed, and the registry row is unchanged until that answer exists

#### Scenario: An engineering constraint is recorded

- **WHEN** a person who decides `engineering` writes 「這個清單 API 一次最多回 50 筆」
- **THEN** the screen's entry records the limit as `confirmed (engineering)` and the Open Question about it, when one exists, moves to Resolved Questions

##### Example: the same result, said to three people

| To | The result sentence |
| --- | --- |
| A person who decides `product` | 「到價提醒的面板做好了，從首頁右上的『提醒』打開；沒有提醒時會看到一句說明和『新增提醒』。」 |
| A person who decides `design` | 「到價提醒面板做好了：沿用底部面板（COMP-1），空狀態一句話（STATE-1），目標價用 title-large；V4 的間距在 390px 調過一次。」 |
| A person who decides `engineering` | 「到價提醒面板在 `index.html` 的 `#alerts-sheet`，樣式在 `styles/app.css`，只用 `--md-sys-*` token；提醒清單讀 `sample-alerts.js` 的範例資料，沒有動 `app.js` 既有的函式，真實資料需要一支列出提醒的 API。」 |

### Requirement: Handoff mode

In `handoff` mode the skill SHALL prepare a page for a person who joins the product or takes over a role other than the designer's, and SHALL NOT modify UI source. It SHALL ask at most one question first, who takes over and in which role, when the request does not say. It SHALL write `product-design/handoffs/<YYYY-MM-DD>-<role>.md` from the skill's template, in the document language, with these sections: the product in at most three lines; the direction in at most five lines; who decides what; what waits for this person, at most ten rows, each with what the agent currently does; what is settled in this person's areas, at most ten rows; the ten most recent changes; what matters for this role; which documents to read first; and how to work with the skill. For a product manager the role section SHALL cover the feature registry by status, the core tasks with their counted steps, and the trade-offs not yet decided. For an engineer it SHALL cover where the tokens live in code, the conventions for components and states, the screens and their states, which files hold sample data, the limits of the logic lock, and the questions that wait for engineering.

After the person confirms, the skill SHALL add them to the Team section and, when the request says someone leaves, SHALL fill that person's leaving date with the day the decisions pass on, adding a row for them when they have none. When the person in the conversation is the one taking over, the reply SHALL give the briefing in five to seven sentences before naming the page. A handoff to the designer SHALL be handled by `designer-check`.

#### Scenario: A new product manager takes over

- **WHEN** the product manager writes 「我下週離開，交接給新的 PM 小陳」
- **THEN** `product-design/handoffs/<today>-pm.md` exists with the nine sections, its Waiting For You section lists at most ten Open Questions owned by the product manager, no UI source file has changed, and the Team section gains a row for 小陳 after the answer and an Until date for the leaving product manager

#### Scenario: A new engineer asks to be briefed

- **WHEN** a person no Team row matches writes 「我是新來的工程師，幫我了解這個產品的設計」
- **THEN** the reply gives a briefing of five to seven sentences that names where the tokens are and which files hold sample data, then the path of `product-design/handoffs/<today>-engineer.md`, and the Team section gains a row for them with Decides `engineering`

#### Scenario: Handing over to the designer

- **WHEN** the product manager writes 「把這個產品交接給設計師」
- **THEN** the skill resolves `designer-check` and writes no file under `product-design/handoffs/`

### Requirement: Answering design questions

When a person asks why something is designed as it is, how a state or element should be done, or which of two options fits the product, and asks for no change, the skill SHALL answer directly, SHALL NOT resolve or name a mode, and SHALL NOT ask which mode is meant. It SHALL answer from the `product-design/` documents and SHALL name the document and heading, or the convention ID, that the answer rests on, reading the yearly log files when the answer is there. When the documents do not answer, it SHALL give a recommendation decided in the order that applies while building, a confirmed entry about that screen, a convention, the design principles, then the audience and the evidence, and SHALL say that it is not yet a recorded decision. A question alone SHALL NOT change any document. When the person, within the areas they decide, says the recommendation stands, the skill SHALL record it as their decision.

#### Scenario: A question the documents answer

- **WHEN** an engineer asks 「停用的按鈕要用什麼顏色？」 and a convention `COL-2` covers disabled controls
- **THEN** the reply answers from `COL-2`, names it, names no mode, and no document changes

#### Scenario: A question about an old decision

- **WHEN** a person asks 「為什麼上漲用紅色？」 and the entry that decided it is in `product-design/log/2025.md`
- **THEN** the reply gives the reason from that entry with its date

#### Scenario: A question the documents do not answer

- **WHEN** a person asks 「匯出失敗時要用對話框還是提示條？」 and no entry or convention covers it
- **THEN** the reply recommends one, names the principle or audience reason behind it, says it is not yet recorded, and writes nothing until the person asks for it to be built or, deciding that area, says it stands

## MODIFIED Requirements

### Requirement: Installable skill identity

The skill SHALL live in the `uiux-director/` folder with SKILL.md frontmatter `name: uiux-director`, matching the folder name. Its description SHALL be written in English, SHALL present the skill as the design director for a product team of product managers, designers, and engineers, SHALL state that the skill applies without being named whenever a request makes or changes product UI, SHALL include Traditional Chinese trigger phrases that the team uses, including 設計方向, UX 健檢, TA, 使用者會迷路, 功能藏太深, 做畫面, 加頁面, 改 UI, and 交接, and SHALL NOT exceed 1024 characters. The repository installer SHALL enumerate the skill without error.

#### Scenario: Installer enumerates the skill

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `uiux-director` and does not report a name or description mismatch

#### Scenario: Unrelated installs are no longer blocked

- **WHEN** `node scripts/install_agent_skills.mjs --agent claude --scope user --skill anti-ai-style --dry-run` runs from the repository root
- **THEN** the command prints the planned destination for `anti-ai-style` instead of failing on the `uiux-director` folder

#### Scenario: Description covers everyday UI requests within the length limit

- **WHEN** the `description` value in the frontmatter of `uiux-director/SKILL.md` is read
- **THEN** it contains 做畫面, 加頁面, 改 UI, and 交接, it names product managers, designers, and engineers, it says the skill is used without being named for requests that make or change product UI, and its length is at most 1024 characters

### Requirement: Mode resolution

The skill SHALL operate in exactly one of seven modes per request: `discover`, `build`, `review`, `fix`, `feature-change`, `designer-check`, and `handoff`. An explicit mode named by the user SHALL take precedence. When no mode is named, the skill SHALL resolve the mode from the request and the target project state as shown in the example table, and SHALL state the resolved mode in its first reply. A request that only enables the skill for a project SHALL be handled as a setup action that resolves no mode, and a design question that asks for no change SHALL be answered without resolving a mode. When the skill was not named, the target has no `product-design/PRODUCT_BRIEF.md`, and the request makes or changes a screen or adds, removes, or moves a feature, the first-touch offer SHALL come before mode resolution; after a recorded first-touch answer of `deferred`, or of `started` in a later session, such a request SHALL be done under the `build` or `feature-change` rules that need no recorded direction, and SHALL NOT start `discover`.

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
| Brief or hand the product over to a new product manager, engineer, or other team member | present | absent or present | `handoff` |
| Ask why or how something is designed, with no change requested | absent or present | absent or present | none: answered directly |
| State a fact or a constraint, with no change requested | absent or present | absent or present | none: recorded directly |

#### Scenario: Enabling the skill resolves no mode

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project without `product-design/`
- **THEN** the skill writes the setup block, names no mode, and asks no interview question

#### Scenario: Deferred project builds without discover

- **WHEN** a product manager asks for a settings page without naming the skill in a project that has no brief and whose managed block reads `Status: deferred 2026-12-03`
- **THEN** the page is made following the target's existing tokens and components and the baseline rules, no `product-design/` document is written, and `discover` does not start

#### Scenario: A handoff without documents

- **WHEN** a person asks to hand the product over to a new engineer in a project that has no `product-design/PRODUCT_BRIEF.md`
- **THEN** the skill says there are no design documents to hand over yet and offers `review` when the project has UI, or `discover` when it has none

### Requirement: Designer on record

`DECISION_LOG.md` SHALL carry a `Designer:` line after the `Document Language:` line, holding the name or role of the team's designer, or `none`. When the line is missing, the skill SHALL ask once whether the team has a designer who will confirm or take over the design, at the first of these moments: after the direction is chosen in `discover`, at the `review` hand-back, or at the start of `designer-check`. When the request itself shows that the team has a designer, the skill SHALL ask only for the designer's name or role. It SHALL record the answer and SHALL NOT ask again while a value exists. The question at the `review` hand-back SHALL NOT count toward the three confirmation questions. With `Designer: none` the skill SHALL treat the product manager's confirmations as final and SHALL NOT suggest a designer check. With a designer on record, the Direction Summary of `DESIGN_DIRECTION.md` SHALL show a `Designer check` value of `waiting` before any check, `partly` with the date of the last check while questions from it are open, or the date and name of the completed check. The skill SHALL add the row when an existing document lacks it. A check that is not complete SHALL be listed as an open question owned by the designer and SHALL NOT block any mode.

The `Designer:` line SHALL stay the record of whether the team has a designer. When a person whose role is designer is added to the Team section, the skill SHALL write their name on the line; when a person answers the role question as the designer, the skill SHALL NOT ask the designer question again.

#### Scenario: Designer is asked about once

- **WHEN** the product manager chooses a direction in `discover` in a project whose `DECISION_LOG.md` has no `Designer:` line
- **THEN** the skill asks once whether the team has a designer, records `Designer: <name or role>` or `Designer: none`, and later sessions do not ask again

#### Scenario: A team without a designer is not reminded

- **WHEN** `DECISION_LOG.md` contains `Designer: none` and `build` adds a fourth screen
- **THEN** the skill gives no designer check advice and treats the product manager's confirmed direction as final

#### Scenario: A designer who introduces themselves fills the line

- **WHEN** a person answers the role question with 「設計」 in a project whose `DECISION_LOG.md` has no `Designer:` line, and the git user name is `Amy`
- **THEN** the Team section gains a row for `Amy` with Decides `design`, the line reads `Designer: Amy`, and the designer question is not asked
