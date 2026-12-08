# Build Rules

`build` is the mode a PM uses most, and the one where rules pile up: every check asks for a sentence in the reply, and every choice asks for a record. This file settles what the steps in SKILL.md › Build leave open: what the reply looks like, what a build records as confirmed, and what to do when a control needs data the product does not have. Its last table says where the other open cases are answered.

## When To Read

| Moment | Read |
| --- | --- |
| Before writing a `build` reply, or the reply after `feature-change` implemented an addition | The Reply |
| Before updating `product-design/` after making or changing a screen | What A Build Records |
| A requested control needs data the product does not have | A Control That Needs Missing Data |
| A planned feature, a token that has to change, a project with no instruction file, a state with nothing for the signature to show | Other Cases |

`fix` keeps its summary in three groups (SKILL.md › Fix, step 4). Once A Session and One Question below apply to it as well.

## The Reply

The PM reads the reply, not the diff. They need to know what they got and what they have to decide. Everything else is in the documents.

A reply has at most four parts, in this order, written as plain sentences in the conversation language, without headings or labels. A part with nothing to say is left out.

| # | Part | Holds | Limit |
| --- | --- | --- | --- |
| 1 | Result | The mode, what was made or changed, and where to see it | Three sentences; one for a small visible edit |
| 2 | Check | The viewport the screen was looked at, what was adjusted, and how far the motion was checked; or that the screen could not be rendered, and why | One sentence, for the screen and the motion together |
| 3 | Advice | The director advice of SKILL.md › Build, step 5 | Two sentences, as before |
| 4 | Needs an answer | What waits for the PM or for engineering | One sentence listing what engineering has to supply, and one question; either may be absent |

That is seven sentences and one question at most; a question may carry one sentence of reason before it. A sentence carries one or two facts: five facts joined with semicolons are five sentences. The Check sentence is the one exception: it carries the viewport, what was adjusted, and how far the motion was checked. The limits are the existing ones added up, a default with no measurement behind it; when use shows they are wrong, change them here.

- **Unexpected choices go inside the result.** A choice the PM would not expect is said inside the sentence about the thing it concerns, never in a sentence of its own: the design principle that decided ([design-principles.md](design-principles.md) › Deciding With Principles), a signature element that does not apply to this screen and why, an assumption the result depends on, sample data standing in for data the product lacks. Name a principle only for a choice the result already describes; one that decided a detail the reply does not mention is named in the log entry. A screen the direction lists under a signature's Never appears needs no sentence about it.
- **A small visible edit** changes wording, one size, or one spacing on one screen and needs no new token. Its result is one sentence; advice still follows when a guardrail or a failed check applies.
- **Left out.** Do not list every choice made: the documents hold them as `unconfirmed` entries. Leave out the files changed when the host already shows the diff, token names, the IDs of checks that passed without adjustment, how the work was carried out (tools, harnesses, retries), a restatement of the request, and a closing recap. The decisions a companion skill asks to state before building (`anti-ai-style` prevent mode, the `ds-governance` output) go into the documents and the log entry, not the reply.
- **Once a session.** Some notices are said the first time they apply in a session and never repeated: the documents are out of date (SKILL.md › Product Design Documents), a companion skill was missing ([companion-skills.md](companion-skills.md)), the baseline rules were used in place of `anti-ai-style`, no design direction is recorded yet ([proactive-use.md](proactive-use.md) › First Touch). Each is one sentence after the Check sentence, and they do not count toward the limits.
- **One question.** A question that blocks the work comes before the work and is the whole reply: approval of a token addition, the choice when a depth limit is crossed, a change to a confirmed entry. That reply names the mode and gives what the PM needs to answer (the existing alternative and its trade-off, the side effects the change will have), in three sentences and the question at most. A question that does not block, such as whether to create an instruction file, comes after the result, and only in a reply that asks nothing else; otherwise it waits for a later reply. The engineering sentence is a statement, not a question: what engineering supplies is engineering's to answer, through an Open Question with Owner `engineering`, and the PM is not asked.
- **A reply that only acknowledges an answer,** such as the PM declining the instruction file, is one sentence and names no mode.
- **When more advice is due than two sentences hold,** keep, in this order: a core task pushed past its depth threshold, a request that goes against a design principle, the other guardrails of Build step 5, a failed check outside the request, an offer. What does not fit is written as an Open Question, not said.

An empty state of the core-task screen, with one adjustment after rendering and one guardrail:

> `build`：自選股首頁在沒有股票的時候，現在會顯示「還沒有自選股」和「加入第一檔」按鈕，文案直接說加入後會看到今天賺還是賠（依原則 1「先回答賺還是賠」）。沒有持股就沒有損益可以放大，所以上方的大數字在這個狀態先收起來。
>
> 已用 390px 看過畫面並調整了標題和按鈕的間距；這個狀態沒有新的動效。
>
> 「加入第一檔」和右上角的「新增」是同一個動作，建議有持股之後只留右上角那一個。

A small visible edit:

> `build`：自選股首頁的按鈕文字改成「加入自選」了。已用 390px 看過，沒有需要調整的地方。

## What A Build Records

A build changes the documents as well as the screen (SKILL.md › Build, step 7). What it writes depends on who made the choice.

| Content | Recorded as | Why |
| --- | --- | --- |
| What the PM said in words: that a screen or control exists, where it goes, wording the PM supplied | `confirmed`, Confirmed by "PM in the conversation" | The request is the decision |
| What the agent chose in order to carry it out: the layout inside the screen, wording the PM did not supply, state screens, motion the plan did not list, which of two allowed places an entry took | `unconfirmed` | The PM has not looked at it yet |

- **Acceptance.** When the PM says an explicit yes to the result (「好」, 「可以」, 「就這樣」), the entries that request added, and that the rendered screen shows, become `confirmed`. What the screen cannot show stays `unconfirmed`: motion that was not played, the reduce-motion behaviour, a state that was not rendered. A next request that says nothing about the result is not a yes, and a change the PM asks for on the same screen confirms only the part they named.
- **One Open Question row for one request.** The unconfirmed entries a request adds share one row under Open Questions in `DECISION_LOG.md`. The row names the screen and each entry it covers, by document and heading, so every entry is still listed. After an acceptance, rewrite the row to name only what remains, or move it to Resolved Questions when nothing does.
- **A subject already open.** When an Open Question on the same subject is already open, rewrite that row (its question, entries, and owner) instead of adding another.
- **Documents in an older shape** (other columns, decisions written as bullets): keep their shape, and write `confirmed` or `unconfirmed` in the cell that holds the entry. A build does not migrate a document to its template.
- **A row of its own** only when later work depends on the answer, when the choice conflicts with a confirmed entry or a design principle, or when two options a user would notice were both defensible and no principle decided.
- **No row for an absence.** An entry that records that something is not there, such as a motion table row whose What moves reads `nothing`, is covered by the shared row and never gets its own.

| Opened | Question | Document and entry | Owner |
| --- | --- | --- | --- |
| 2026-12-04 | 自選股的空狀態：這次新增的三項內容還沒有確認 | `EXPERIENCE_MAP.md` › Screens And States › 自選股（空狀態文案）；`DESIGN_DIRECTION.md` › Motion › 面板開啟、清單新增一列 | PM |

Each request that changes the documents still appends one `DECISION_LOG.md` entry.

## A Control That Needs Missing Data

`build` never changes data structures, state management, API calls, or event-handler logic. A requested control can still need data the product does not have: a search over every listed stock when the product only holds the user's own watchlist. The request is done all the same, in this order:

1. **Use what the product already loads.** When the loaded data can serve the control (filtering the list on screen), use it. New presentational code may read existing state, call existing functions, and add its own event listeners; it does not edit existing functions or handlers.
2. **Otherwise, sample data kept apart.** Put the sample list and the stand-in lookup over it in one new file whose name says it is sample data (`sample-stock-directory.js`), or in the project's fixture folder when it has one (`fixtures/`, `mocks/`), never mixed into application code, and mark it as sample data. Add no endpoint, store, persistence, or new application state. Build the control's states: before any input, results, no match, and loading when the real source would load. Sample data never loads, so build loading as a state the code can switch on (an attribute or a class), force it once to look at it, and record it as `unconfirmed`. In the reply, the result says the control runs on sample data, and Needs An Answer says in one sentence what engineering has to supply. Add an Open Question with Owner `engineering`, or rewrite the open row on the same subject.
3. **An action that cannot run at all** (an export with nowhere to export to) is built in its disabled state with its label, and the reply says what it waits for.

Never show a success that did not happen, and never leave a control that looks usable and does nothing.

## Other Cases

Open each file only when its case comes up.

| Case | The rule, in short | Where |
| --- | --- | --- |
| The Feature Registry already lists the feature as `planned`, or an `active` feature has a part that was never built | It is `build`, after counting its path again | [feature-change.md](feature-change.md) › Building A Planned Feature |
| The work needs a token that does not exist, or another value for one that does | A component token over an existing role is added; a new role or step is asked for, with every value it needs; a shared value is a direction change | [md3-token-method.md](md3-token-method.md) › Changing Tokens While Building |
| The request itself makes a check fail (a fifth text size after an enlargement) | Not corrected against the request: said as advice, or in the blocking question when one comes first | [visual-craft.md](visual-craft.md) › Look At The Result |
| A line width, a fixed size, a maximum width, a breakpoint | Sizes are tokens; a 1px hairline and a breakpoint are literal values | [md3-token-method.md](md3-token-method.md) › Using Tokens In UI |
| The project has neither `AGENTS.md` nor `CLAUDE.md` | Ask after the result, once a session; a refusal is recorded and not asked again | [proactive-use.md](proactive-use.md) › Writing The Block |
| A state in which a signature element has nothing to show | The first half of V12 is not applicable; say why inside the result | [visual-craft.md](visual-craft.md) › The Craft Checklist |
| The documents do not answer a choice | The design principles decide, in order; none is stretched | [design-principles.md](design-principles.md) › Deciding With Principles |
| Something moves that the motion plan does not list | It follows the motion character and is added as `unconfirmed` | [motion-design.md](motion-design.md) › Building It |
| Text needs a face or a weight, or a font file would have to be added | Use the plan's two stacks and listed weights; ask before adding any font file, package, or link, with its size and license | [typeface-plan.md](typeface-plan.md) › Using The Plan |
