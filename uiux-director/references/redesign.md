# Redesign

A redesign is a product changing its audience, its purpose, or its look as a whole, after the documents already describe an earlier version. Changing the recorded entries one at a time would leave the ones nobody touched in charge: a confirmed convention outranks everything but another confirmed entry (SKILL.md › Authority), so the earlier version's rules would keep shaping the new screens. A redesign keeps the earlier version whole, starts the log again from the day it began, and goes through the earlier rules once. It runs in `discover`.

## When To Read

| Moment | Read |
| --- | --- |
| A request in a project with a brief might be a redesign | Is It A Redesign |
| The PM chose a redesign | The Scope Question, Keeping The Earlier Version |
| The reopened parts are written, or the status check lists `redesign-pass` | Going Through The Earlier Rules |
| A convention recorded before the redesign disagrees with the new direction | Before The Pass Is Done |
| The redesign is written, or someone asks how the product was before it | After A Redesign |

## Is It A Redesign

Only a project whose `PRODUCT_BRIEF.md` exists has an earlier version to redesign; without one, the request is `discover` as usual.

- **Ask** when the person asks for a redesign in words (改版, 重新設計, 大改, 換方向, 全面翻新), or when the request would change, at once, the design concept (`DESIGN_DIRECTION.md` › Concept And Signature), the target users or the product purpose (`PRODUCT_BRIEF.md`), or three or more of the eight design decisions. Count the decisions the request changes from the direction as recorded, before doing anything.
- **Do not ask** for a request that changes fewer decisions and not the concept, the audience, or the purpose. It is a direction change in `build` (SKILL.md › Authority), as before.
- **The question** is the reply's one question, and nothing is written to `product-design/` before the answer, as with any direction change:

  > 這會改到設計概念和三項方向決定。要一條一條改（每一條先跟你確認），還是當成一次改版：先把現在的版本封存，重新走一次方向，再把舊的規則一次整理？

- **One at a time:** the request is a direction change in `build`. **A redesign:** the mode is `discover`; go on with The Scope Question.

Three decisions is a default with no measurement behind it. When a redesign is chosen, note how many decisions the request changed; when use shows the number is wrong, change it here.

## The Scope Question

Ask which parts the redesign reopens, in one question whose options can be combined:

> 這次改版要重開哪些？可以複選：1. 目標客群與產品目的　2. 外觀方向（概念、設計原則、配色、字體、密度、動效）　3. 導覽與結構

Skip it when the request already answers it (「客群換了，外觀也要重做」). Each part reopens its Discover steps, and only those:

| Part | Discover steps | Reading list |
| --- | --- | --- |
| 1. The target users and the product purpose | 2 and 3, the interview and the research, starting from what the brief says; what the PM does not change stays | `discover` |
| 2. The look: the concept and signature elements, the design principles, the eight decisions, color, type, motion | 4, the direction, with a new comparison page | `direction` |
| 3. The navigation and structure | 5, the experience map | `map` |

- **Step 1 is not repeated.** The document language and the Team are already recorded.
- **Part 1 without part 2:** the recorded direction was drawn for the earlier audience. Say so and ask in the same sentence, as the reply's question after the scope answer:

  > 現在的設計方向是照原本的客群畫的，要不要一起重開外觀？

- **Parts not chosen** keep their documents as they are. Their entries come up in the pass only when the new direction contradicts one (Going Through The Earlier Rules).

## Keeping The Earlier Version

The earlier version is kept at the moment the redesign first writes a document: after the PM confirms the interview summary, chooses a direction, or confirms the experience map summary, whichever comes first. Until then nothing is written; a redesign that ends before any confirmation leaves no trace.

1. **Run the script,** before writing that document:

   ```
   node <this skill's folder>/scripts/project-memory.mjs redesign <project root>
   ```

   It copies the documents unchanged to `product-design/archive/<YYYY-MM-DD>/` (`-2` for a second that day), moves the log rows dated before today to `product-design/log/<YYYY>.md` with their text unchanged, keeps the Open Questions, and writes `Redesign: <YYYY-MM-DD> (archive/<folder>/)` among the header lines of `DECISION_LOG.md`. Say nothing about it beyond the entry below; the move shows in the diff.
2. **When it stops,** write nothing of the redesign. Code 2 means its checks failed and nothing was written: say what failed in one sentence and leave the decision to go on to the PM. Code 1 with `nothing to redesign` means there is no brief and no direction: this is `discover` from the start.
3. **Append the entry** that opens the new log, before the document's own entry: Mode `discover`; Change names the archive folder and `log/`; Reason is the PM's reason, in their words.

   | Date | Mode | Change | Reason | Confirmed by |
   | --- | --- | --- | --- | --- |
   | 2026-12-10 | discover | 改版開始：改版前的文件在 `archive/2026-12-10/`，之前的紀錄在 `log/2026.md` | 目標客群改成短線交易者 | PM in the conversation |

4. **Then write the document** the PM confirmed, as Discover says. The comparison page and the color page are rewritten in place: the earlier ones are in the archive.

Run the script once per redesign. A later redesign runs it again; the line then names the later date, and the earlier archive folders stay.

## Going Through The Earlier Rules

Once the reopened parts are written (for the look, once `DESIGN_DIRECTION.md` holds the new direction), go through the earlier rules in one pass, in the same session. It is a step of the redesign, not an offer, and its list is the reply's one question.

**What it covers.**

- Every active convention whose Since date is before the date on the `Redesign:` line, or that has none, and whose Source does not say `kept in redesign <date>`: the ones the status check counts.
- Every confirmed entry, in a document the redesign did not rewrite, that the new direction contradicts: a Screens And States entry, a line of the brief. Entries that still fit are not listed.
- First, move every row under Open Questions whose entry the redesign rewrote to Resolved Questions, with the answer `no longer applies` and the reason, and do not list it.

**Sort before listing.** Put each item in one group:

| Group | When | The line says |
| --- | --- | --- |
| Kept | It still fits the new direction, or the direction says nothing about it | The ID and its sentence |
| Replaced | It contradicts the new direction | The ID, its sentence, and the rule or entry that replaces it, written to fit; or that it is retired without a replacement |
| To decide | It cannot be told which | The ID, its sentence, and the two readings |

A convention or entry marked `confirmed (designer)` goes in no group: the line after the list says how many wait for the designer, and one Open Question owned by the designer names them.

**The list.** One message, kept and replaced first, numbered straight through, one line each in plain words. At most seven items to decide, those that shape core-task screens first; say how many more wait for a later pass.

> 新方向寫好了。改版前的 14 條慣例我先分好了，你看一下：
>
> **照舊（9 條）**
> 1. WORD-1「按鈕用動詞開頭」
> …
>
> **跟新方向衝突，建議換掉（3 條）**
> 10. COL-2「漲跌只用文字顏色，不鋪底色」→ 改成「報價列的漲跌用淡色底，文字照舊用漲跌色」
> …
>
> **要你決定（2 條）**
> 13. LAY-3「主要操作固定在畫面底部」：新方向在寬螢幕把主要操作放到頁首，手機沒說。手機也照新方向，還是維持底部？
> …
>
> 「都可以」就照這樣處理 1 到 12；13、14 請直接回答。另外有 1 條是設計師確認過的，我先留給設計師。

**The answer.**

- 「都可以」 accepts the kept and replaced groups. Items to decide are settled only by an answer that names them; an edit (「11 不要，改成…」) changes that item.
- **Kept:** the convention reads `confirmed`, and `; kept in redesign <date>` is appended to its Source cell. The Convention sentence is not touched.
- **Replaced:** the convention moves to Retired with the date and the reason `redesign <date>: replaced by <new ID>` (or `redesign <date>: no longer applies`), and the new rule is written under the next number, `confirmed`, with Source `redesign <date>, PM in the conversation`. A replaced entry is rewritten in its own document and reads `confirmed`.
- **Not answered:** stays as it is. The status check keeps counting it as `redesign-pass`.
- **Record:** one `DECISION_LOG.md` entry for the pass, naming the kept, replaced, and retired IDs and `DESIGN_CONVENTIONS.md`.

**When the PM declines** (「先不用」), change nothing and add no Open Question: the status check counts what waits. Say once:

> 好，舊的慣例先留著；跟新方向衝突的地方，新畫面會照新方向做。

**In a later session,** `redesign-pass` in the status check is offered once per session, in one sentence after the result ([proactive-use.md](proactive-use.md) › Offers), and after a yes the same list is made of what still waits:

> 改版前的慣例還有 6 條沒重看，要不要現在一次看完？

## Before The Pass Is Done

While a convention recorded before the redesign is neither kept nor replaced, it does not outrank the direction the PM confirmed after it.

- **In `build`, `fix`, and `feature-change`,** when such a convention and a confirmed entry or principle of the new direction disagree about a choice, follow the new direction, and name the convention inside the sentence that describes the result, as a convention is named (project-memory.md › Deciding With Conventions):

  > 報價列的漲跌改用淡色底（照新方向；改版前的 COL-2 還沒重看）。

- **Leave the row as it is:** no retiring and no editing outside the pass, and no Open Question for it.
- **Where the new direction says nothing,** the convention is followed as before.

## After A Redesign

- **Screens are not changed.** The redesign changes documents only. Once the new direction is written, name the screens that still follow the earlier one in one Open Question owned by the PM, and offer `review` against the new direction, as the one offer of that reply:

  > 新方向已經記好。現有的 5 個畫面還是舊的樣子，已列入待確認；要不要用新方向做一次健檢，排出先改哪幾個？

- **The archive is not read before UI work.** Open `product-design/archive/` only when someone asks how the product was before a redesign or how it changed across one. The decisions made before it are in `log/<YYYY>.md`, read as [project-memory.md](project-memory.md) › What To Read says.
- **Screens changed later** start from a baseline snapshot as usual ([screen-history.md](screen-history.md)); nothing about the history changes.
