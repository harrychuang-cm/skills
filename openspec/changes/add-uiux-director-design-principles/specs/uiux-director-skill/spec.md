## ADDED Requirements

### Requirement: Product design principles

The skill SHALL draft three to five design principles for the product in the direction step of `discover`, before the candidate directions, and SHALL record them in `DESIGN_DIRECTION.md` under a Design Principles section placed after Concept And Signature and before Design Decisions. A design principle is a rule for choosing between two defensible options when the documents give no answer. The eight design decisions SHALL keep their names and numbers.

Each principle SHALL have a short name, SHALL state what it chooses and what it gives up for that, SHALL carry an audience, task, or evidence reason, and SHALL include one example from this product naming a situation, two options, and the option the principle picks. The principles SHALL be listed in priority order, and the earlier one SHALL win when two disagree. The skill SHALL NOT record as a principle a statement whose opposite no product would reasonably choose, a restated design decision or token value, or a rule that every product follows, such as a contrast minimum. A feeling word alone SHALL NOT be a principle's reason.

Every candidate direction SHALL follow the same principles. The comparison page SHALL list them after the candidates, so that the demos stay first, each with where it shows in the demos, SHALL point to them from its header, and the message that presents the page SHALL list them and ask whether any principle is wrong or missing. A principle the product manager accepts or edits SHALL be recorded as `confirmed`, and a general yes to that question SHALL confirm all of them. When the answer does not say which principle it means, the skill SHALL ask once instead of recording a guess as confirmed. When the product manager chooses a direction without answering about the principles, they SHALL be recorded as `unconfirmed` with an Open Question in `DECISION_LOG.md`, and the reply SHALL say so in one sentence.

When the target holds `design-system/DESIGN_PRINCIPLES.md`, the skill SHALL read it as design evidence before drafting, SHALL name it in the reason of any principle that rests on it, and SHALL raise a conflict between it and the audience's needs with the product manager instead of recording a contradicting principle silently.

#### Scenario: Principles are recorded with the chosen direction

- **WHEN** the product manager chooses a candidate and accepts the listed principles
- **THEN** `DESIGN_DIRECTION.md` holds three to five rows under Design Principles, in priority order, each with a name, what it chooses over what, a reason, an example, and Confirmation `confirmed`

##### Example: a holdings app for retired investors who check weekly

| # | Principle | Chooses over | Reason | Decides, for example |
| --- | --- | --- | --- | --- |
| 1 | 先答案，後明細 | One answered question in the first viewport over showing everything at once | The audience opens the app for one figure and reads slowly | Holding detail: the dividend received leads and the price chart sits below it, instead of both side by side |
| 2 | 寧可多一步，不要猜 | A stated result before an action with money over speed | The audience fears mistakes more than it values speed | Removing a holding asks first and names the holding, instead of removing at once with an undo |
| 3 | 用他們自己的話 | The words on the paper statement over shorter professional terms | The audience learned these words from bank statements | The column reads 「配息」, and 「殖利率」 appears only with an explanation |

#### Scenario: A principle that takes no side is not recorded

- **WHEN** a drafted principle is one of the statements in the example
- **THEN** the skill rewrites it into a principle that passes the listed test or drops it, and `DESIGN_DIRECTION.md` does not contain the drafted wording as a principle

##### Example: drafted statements that fail

| Drafted statement | Fails because |
| --- | --- |
| 簡單易用 | No product would choose the opposite, so it decides nothing |
| 保持一致 | No product would choose the opposite |
| 內文 18px、行高 30px | It restates a recorded decision; the principle is the reason behind it |
| 文字對比至少 4.5:1 | Every product follows it; it is a baseline rule, not a choice |
| 要有高級感 | A feeling word with no audience, task, or evidence reason and no stated cost |

#### Scenario: The comparison page lists the principles after the candidates

- **WHEN** `product-design/direction-comparison.html` is built for a product with three drafted principles
- **THEN** the page shows the three principles after the last candidate, each with its name, what it chooses over what, its reason, and where it shows in the demos; the page header holds a link to them; and the page's choosing instructions ask the product manager to say which principle is wrong or missing

#### Scenario: The product manager chooses without answering about the principles

- **WHEN** the product manager replies only with the chosen candidate
- **THEN** every principle is recorded with Confirmation `unconfirmed`, `DECISION_LOG.md` gains an Open Question owned by the product manager that points to the Design Principles section, and the reply says in one sentence that the principles are recorded as not yet confirmed

#### Scenario: The product manager edits a principle

- **WHEN** the product manager replies that the second principle should favor speed because the users repeat the action many times a day
- **THEN** the second principle is rewritten with that side, that reason, and a matching example, recorded as `confirmed`, and `DECISION_LOG.md` gains a dated entry for the edit

#### Scenario: Extracted principles are used as evidence

- **WHEN** the target project holds `design-system/DESIGN_PRINCIPLES.md` and one drafted principle rests on a principle in that file
- **THEN** the reason of the drafted principle names that file and the principle it rests on, and no second principle is recorded that contradicts the file without the product manager's answer

### Requirement: Deciding with design principles

In `build`, `fix`, and `feature-change`, when a choice about what users see is not answered by a confirmed entry in the `product-design/` documents, or by an `unconfirmed` entry written about that situation (which is followed, and what is built on it stays `unconfirmed`), the skill SHALL decide it by the recorded design principles in their order, taking the first principle that distinguishes the options, and SHALL name that principle by number and name in the sentence that describes the result, for a choice the product manager will see on the screen and for at most two principles in one reply. It SHALL NOT add a separate sentence for this, and SHALL NOT mention a principle when the documents already answered the choice.

A confirmed entry that answers the choice SHALL win over a principle, and a contradiction between a confirmed entry and a principle SHALL be recorded as an Open Question instead of being resolved silently. When no principle distinguishes the options, the skill SHALL decide from the audience, the design evidence, and conventions, and SHALL NOT stretch a principle to cover the choice. Design principles SHALL NOT override depth thresholds, the logic lock, token rules, or accessibility rules.

When the product manager's request goes against a principle, the skill SHALL do what was asked and SHALL say, in one sentence within the director advice limit, which principle it goes against and what the alternative would be. An `unconfirmed` principle SHALL be used like any other assumption, and the reply SHALL say that it is not yet confirmed. Adding, removing, rewording, or reordering a principle SHALL be handled as a direction change: asked first, then written to `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

When `DESIGN_DIRECTION.md` records no design principles, the skill SHALL NOT invent any in order to decide. It SHALL decide as it did before and SHALL offer, in one sentence and at most once per session, to draft them from the recorded brief and direction. When principles are added to a direction that already has screens, the skill SHALL change only the design documents, SHALL say where an existing screen goes against a drafted principle, and SHALL NOT change that screen as part of adding the principles. When there is no recorded direction, it SHALL make no such offer.

#### Scenario: An unanswered choice is decided by a principle

- **WHEN** `build` adds a way to remove a holding, the documents record the principles in the example, and no confirmed entry says how removal works
- **THEN** the removal asks first and names the holding, and the sentence that describes the result names principle 2 by number and name

##### Example: removing a holding

| Field | Value |
| --- | --- |
| Request | 「每一筆持股加上刪除」 |
| Options the documents leave open | Remove at once and offer an undo; ask first and name the holding |
| First principle that distinguishes them | 2 寧可多一步，不要猜 |
| Built | Ask first, naming the holding |
| Reply | The result sentence contains 「依原則 2「寧可多一步，不要猜」」 |

#### Scenario: A request that goes against a principle is still done

- **WHEN** the product manager asks for a one-tap removal with no confirmation in the same product
- **THEN** the removal is built as asked, and the director advice says in one sentence that this goes against principle 2 and that asking first is the alternative

#### Scenario: A confirmed entry wins over a principle

- **WHEN** `EXPERIENCE_MAP.md` holds a confirmed entry that removal happens at once with an undo, and principle 2 points the other way
- **THEN** the screen follows the confirmed entry, and `DECISION_LOG.md` gains an Open Question naming the entry and the principle that disagree

#### Scenario: No principle is stretched

- **WHEN** a choice between two icon styles is not answered by the documents and none of the recorded principles distinguishes the two
- **THEN** the choice is made from the audience, the design evidence, or the platform convention, and the reply names no principle

#### Scenario: A direction without principles gets none invented

- **WHEN** `build` runs in a project whose `DESIGN_DIRECTION.md` was written before this section existed and a choice is not answered by the documents
- **THEN** the choice is made from the audience, the design evidence, and conventions, the reply cites no principle, no Design Principles row is written, and the reply ends with at most one sentence offering to draft the principles

#### Scenario: Principles are added to an existing direction

- **WHEN** the product manager accepts that offer, or asks for design principles for a product with a confirmed direction
- **THEN** the skill drafts three to five principles from the recorded brief and direction, shows them with their examples in the conversation, says which existing screen goes against any of them, asks which are wrong or missing, and writes them to `DESIGN_DIRECTION.md` with a `DECISION_LOG.md` entry after the product manager answers, changing no UI source file

### Requirement: Design principle checks in review

In `review`, when `DESIGN_DIRECTION.md` records design principles, the skill SHALL check the core-task screens against each of them and SHALL report each contradiction as a finding whose Basis names the principle by number and name. Such a finding SHALL be ranked by its impact on users like any other finding. A finding that rests only on an `unconfirmed` principle SHALL say so in its Basis and SHALL be ranked P2.

When `DESIGN_DIRECTION.md` records no design principles, the report SHALL say under Limits that the design principle check did not apply, and the skill SHALL NOT infer principles in order to check the product against them.

#### Scenario: A finding cites the principle it contradicts

- **WHEN** a product records principle 1 「先答案，後明細」 as `confirmed` and its holding detail screen opens on a price chart with the dividend figure below the first viewport
- **THEN** the report holds a finding for that screen whose Basis reads `Principle 1 先答案，後明細` and whose recommendation moves the figure into the first viewport

#### Scenario: An unconfirmed principle gives a P2 finding

- **WHEN** the only basis of a finding is a principle recorded as `unconfirmed`
- **THEN** the finding is listed under P2 and its Basis says the principle is not yet confirmed

#### Scenario: No recorded principles

- **WHEN** `review` runs on a product whose `DESIGN_DIRECTION.md` has no Design Principles section, or on a product with no `product-design/` documents
- **THEN** the report's Limits say the design principle check did not apply, and no finding names a principle
