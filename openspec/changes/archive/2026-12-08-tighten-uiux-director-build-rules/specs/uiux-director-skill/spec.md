## ADDED Requirements

### Requirement: Build reply shape

A `build` reply SHALL hold at most four parts, in this order: the result, the check, the director advice, and what needs an answer. The result SHALL name the mode, say what was made or changed, and say where to see it, in at most three sentences, and in one sentence for a small visible edit. A choice the product manager would not expect SHALL be stated inside the sentence about the thing it concerns: the design principle that decided, a signature element that does not apply and why, or an assumption the result depends on. The check SHALL be one sentence that covers both the rendered screen and the motion: the viewport it was looked at, what was adjusted, and how far the motion was checked, or that the check was skipped and why. The director advice SHALL stay within its two sentences. What needs an answer SHALL hold at most one sentence listing what engineering has to supply and at most one question. The sentence about engineering SHALL be a statement, and the skill SHALL NOT ask the product manager who supplies the data.

The reply SHALL NOT list every choice the agent made, the checks that passed without adjustment by name, the token names it used, or how the work was carried out, and SHALL NOT end with a recap. Notices that are said once per session (documents out of date, a companion skill missing, the baseline rules used in place of `anti-ai-style`) SHALL each appear at most once per session and SHALL NOT count toward these limits.

When more advice is due than two sentences hold, the skill SHALL keep, in this order, a core task pushed past its depth threshold, a request that goes against a design principle, the other guardrails, a failed check outside the request, and an offer, and SHALL record what does not fit as an Open Question instead of saying it.

#### Scenario: A reply for one new state stays within the limits

- **WHEN** `build` makes the empty state of a core-task screen, the rendered screen needed one spacing adjustment, no motion was added, and one guardrail applies
- **THEN** the reply has at most three sentences of result, one sentence of check, and at most two sentences of advice, and it does not list the wording, the layout, and the hidden elements as separate decisions

##### Example: sentence counts by part

| Request | Result | Check | Advice | Needs an answer | Total at most |
| --- | --- | --- | --- | --- | --- |
| A new state of a screen, one guardrail applies | 3 | 1 | 2 | 0 | 6 |
| A small visible edit (a label's wording) | 1 | 1 | 0 | 0 | 2 |
| A new control that needs data the product lacks, no instruction file in the project | 3 | 1 | 2 | 1 | 7 |

#### Scenario: Two questions are due in one reply

- **WHEN** a `build` request needs the product manager's approval of a new type step before the work and the project also has no instruction file
- **THEN** the reply is the blocking question alone, and the instruction file question waits for a later reply in the session that asks nothing else

#### Scenario: Engineering items and the instruction file question

- **WHEN** a `build` reply says in one sentence what engineering has to supply and the project has no instruction file
- **THEN** the reply does not ask the product manager who supplies the data, and it can ask the instruction file question after that sentence

#### Scenario: A session notice is not repeated

- **WHEN** the first `build` reply of a session said that the documents are out of date, and a second `build` request follows in the same session
- **THEN** the second reply does not repeat that notice

### Requirement: Build record of confirmation

In `build`, the skill SHALL record what the product manager stated in words (that a screen or control exists, where it goes, wording the product manager supplied) as `confirmed`, with the conversation as the confirmer. It SHALL record what the agent chose in order to carry out the request (layout inside the screen, wording the product manager did not supply, state screens, motion the motion plan did not list, which of two allowed places an entry took) as `unconfirmed`. After the product manager explicitly accepts the result, the entries that request added and that the rendered screen shows SHALL become `confirmed`, and entries the screen cannot show (motion not played, reduce-motion behaviour, states not rendered) SHALL stay `unconfirmed`. A following request with no comment on the result SHALL NOT count as acceptance.

The unconfirmed entries one request adds SHALL share one row under Open Questions in `DECISION_LOG.md` that names the screen and each entry it covers by document and heading. The skill SHALL open a separate row only when later work depends on the answer, when the choice conflicts with a confirmed entry or a design principle, or when two options a user would notice were both defensible and no principle decided. An entry that records the absence of something, such as a motion table row whose What moves reads `nothing`, SHALL NOT get a row of its own.

#### Scenario: One request adds several unconfirmed entries

- **WHEN** `build` makes an empty state and adds its copy to Screens And States and two rows to the motion table, none of them dictated by the product manager
- **THEN** the three entries are marked `unconfirmed` and `DECISION_LOG.md` gains one Open Question row that names the screen and the three entries

##### Example: confirmation by source

| Content | Source | Recorded as |
| --- | --- | --- |
| A 「到價提醒」 entry exists on the stock detail screen | The product manager asked for it there | `confirmed` |
| The empty state reads 「還沒有提醒」 | The agent wrote it | `unconfirmed` |
| The sheet enters in 300ms | The agent chose it from the motion character; the plan had no row | `unconfirmed` |
| The list does not move when a row is added | A decision that nothing moves | `unconfirmed`, no row of its own under Open Questions |

#### Scenario: The product manager accepts the result

- **WHEN** the product manager replies 「好，就這樣」 after seeing the screen
- **THEN** the copy and layout entries that request added become `confirmed`, the motion rows that were not played stay `unconfirmed`, and the shared Open Question row is updated to name only what remains

#### Scenario: The product manager moves on without comment

- **WHEN** the product manager's next message is a new request that says nothing about the previous result
- **THEN** the entries the previous request added stay `unconfirmed`

### Requirement: Planned features are built in build mode

When a request asks to build a feature that the Feature Registry already lists with status `planned`, the skill SHALL resolve `build` and SHALL NOT run the `feature-change` impact questions again. Before building it SHALL count the feature's path on the product as it is now and compare the result with the recorded tier, entry location, and depth. When they match, it SHALL build the feature, set the row to `active` with the date, and append a `DECISION_LOG.md` entry. When the count differs, it SHALL say what changed, and when a depth threshold or the top-level navigation limit is now crossed it SHALL present options and wait as it does when adding a feature. When the row's Notes name a change proposal, the feature SHALL be built as part of that change, and a request to build it outside the change SHALL get one question about which way to carry it out. The `planned` status SHALL be usable in a project without a spec folder, with no change name in Notes.

#### Scenario: A planned feature in a project without a spec folder

- **WHEN** the Feature Registry lists 「到價提醒」 as `planned` at 2 steps with no change name, the project has no spec folder, and the product manager asks to build it
- **THEN** the reply names `build`, the path is counted again as 2 steps, the feature is built, and the row becomes `active` with today's date

#### Scenario: The navigation changed since the feature was planned

- **WHEN** a secondary feature was planned at 3 steps and the recount on the current product gives 4 steps against a threshold of 3
- **THEN** the skill states the recorded and the counted steps, presents options, and changes no navigation before the product manager chooses

### Requirement: Controls that need missing data

When a requested control needs data the product does not have, the skill SHALL first use data the product already loads when that can serve. Otherwise it SHALL build the control and its states against sample data that is kept apart from product data, in the project's existing fixture location or one file whose name marks it as sample data, SHALL NOT add an endpoint, a store, persistence, or new application state (the sample list and a stand-in lookup stay inside the sample file), SHALL say in the reply what engineering has to supply, and SHALL add an Open Question owned by `engineering`. A control whose action cannot run even on sample data SHALL be built in its disabled state, and the reply SHALL say what it waits for. The skill SHALL NOT show a success that did not happen and SHALL NOT leave a control that looks usable and does nothing.

#### Scenario: A search field over data the product does not have

- **WHEN** the product manager asks for a field that searches all listed stocks and the product only holds the user's own watchlist
- **THEN** the field works against a sample list in a file marked as sample data, no endpoint or store is added, the reply says in one sentence that engineering has to supply the full stock list, and `DECISION_LOG.md` gains an Open Question with Owner `engineering`

#### Scenario: Existing data can serve

- **WHEN** the product manager asks for a field that filters the watchlist the product already loads
- **THEN** the field filters that list, no sample data file is added, and no Open Question for engineering is opened

### Requirement: Token changes while building

In `build`, `fix`, and the implementation step of `feature-change`, the skill SHALL treat sizes as tokens: a line or outline width other than a hairline, an indicator thickness, a fixed control or region height, an icon size, and the maximum content width recorded in the Density Profile. A 1px hairline for a divider or a control's outline, and a breakpoint in a media query, SHALL be allowed as literal values, and a breakpoint SHALL equal a window size class boundary recorded in the direction.

The skill SHALL add a component token that aliases an existing system token for the component it is building without asking, in the project's existing token file and naming, and SHALL NOT introduce a component tier in a project whose token system has two tiers. A value no system or reference token provides SHALL go through the `ds-governance` Token Gate before it is written. Changing the value of an existing system or reference token whose value the Token Plan records SHALL be handled as a direction change: the skill SHALL count where the token is used, state that count, ask, and log the answer before changing it. A request that names one screen or component SHALL be met by changing that screen's role assignment or component token, and SHALL NOT change a shared token.

#### Scenario: A request about one screen

- **WHEN** the product manager asks for larger text on the watchlist screen and its rows use `--md-sys-typescale-body-medium-size`, which eleven other rules also use
- **THEN** the watchlist rows are moved to a larger typescale role or their component token is changed, and the value of `--md-sys-typescale-body-medium-size` is unchanged

##### Example: which token change needs what

| The request needs | Affects | The skill does |
| --- | --- | --- |
| `--md-comp-alert-row-gap` aliasing an existing spacing token | The new component only | Adds it without asking |
| A new system color role for 「到價」 | Every later screen | Proposes it through the Token Gate and waits |
| `--md-sys-shape-corner-medium` from 12px to 16px | Every component that uses it | States the number of uses, asks, logs the answer, then changes it |
| A 3px selected indicator | The tabs | Uses a size token, not a literal `3px` |
| A 1px divider | One list | Writes `1px` |

#### Scenario: A shared token would have to change

- **WHEN** the product manager asks to round every card more and the Token Plan records the card corner step
- **THEN** the skill states how many components use that step, asks whether to change the recorded value, and changes it only after a yes that is logged in `DECISION_LOG.md`

### Requirement: Instruction file question while building

When the `product-design/` documents exist, the target project root has neither `AGENTS.md` nor `CLAUDE.md`, and the mode is `build`, `fix`, `feature-change`, or `designer-check`, the skill SHALL do the requested work first and SHALL ask after the result whether to create an instruction file and which one, at most once per session, and only in a reply that asks no other question. When the product manager declines, the skill SHALL write `Instruction block: declined <YYYY-MM-DD>` among the header lines of `DECISION_LOG.md` and SHALL NOT ask again in any session. A request to remove the block SHALL set the same line. A later request to enable the skill for the project SHALL still be carried out. When exactly one of the two files exists, the skill SHALL write the block into it and SHALL NOT ask about creating the other.

#### Scenario: The product manager declines

- **WHEN** a `build` request is done in a project with documents and no instruction file, the reply ends with the question, and the product manager answers 「先不用建」
- **THEN** `DECISION_LOG.md` holds the line `Instruction block: declined` with the date, no instruction file is created, and a later `build` request in a new session does not ask again

#### Scenario: The question does not come before the work

- **WHEN** a `build` request arrives in a project with documents and no instruction file
- **THEN** the requested screen is made in that reply, and the question about the instruction file follows the result

### Requirement: Signature check on states without content

When a rendered state of a core-task screen holds none of the content a recorded signature element presents, such as an empty list, a loading state, or an error state, the skill SHALL report the Appears half of check V12 as not applicable and name the state, and SHALL still check that the signature element does not appear where the direction says it never appears. The reason the signature element is absent SHALL be stated inside the result sentence of the reply.

#### Scenario: An empty watchlist

- **WHEN** the signature element is the day's gain or loss as the largest figure, and `build` makes the screen's empty state, which has no holdings
- **THEN** V12 is reported as not applicable for the empty state, not as failed, and the reply says within the result that the figure is not shown because there are no holdings
