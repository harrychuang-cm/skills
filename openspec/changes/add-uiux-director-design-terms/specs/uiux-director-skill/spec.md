## ADDED Requirements

### Requirement: Log reasons in design terms

When the Reason of a `DECISION_LOG.md` entry is written from what a person said in plain words (a product manager's request, a designer's answer, a review comment), the skill SHALL name the design idea behind those words in terms the whole team follows, taken from the skill's `references/design-terms.md` when one fits. A less common term, one that a product manager or an engineer is unlikely to know, SHALL carry its meaning in a few plain words the first time it appears in an entry, and a sentence SHALL hold at most two terms. The Reason SHALL NOT add a finding, a measurement, a rule, or a certainty the person did not give, and SHALL NOT change what was decided, its scope, or who confirmed it. The Reason SHALL end with the person's own words, in the language they spoke, at most 30 characters, cut at a natural break with an ellipsis when longer, introduced as 「原話：」. When no term says it without changing what they meant, the Reason SHALL be their words. A Reason that is the agent's own, from a design principle, a convention, or a check, SHALL NOT carry 原話.

In `designer-check`, the Answer column of the check page and a convention written from the designer's answer SHALL keep the designer's own words, and the `DECISION_LOG.md` entry for each answer SHALL give its Reason in design terms ending with those words.

In `story`, a step's `why` SHALL keep the design terms its log entry uses, each with its plain meaning, and SHALL keep the entry's 原話 at its end when the entry has one; an earlier entry written in plain words SHALL be used as it is and SHALL NOT be rewritten into terms. Entries already in `DECISION_LOG.md` or `log/` SHALL NOT be rewritten to follow this rule.

#### Scenario: A designer's plain words become a reason in terms

- **WHEN** in `designer-check` the designer answers 「取消太搶眼了，跟送出委託打架」 to a question about the order confirmation screen
- **THEN** the check page's Answer column holds 「取消太搶眼了，跟送出委託打架」, and the `DECISION_LOG.md` entry's Reason names the visual hierarchy and the primary action and ends with 「原話：取消太搶眼了，跟送出委託打架」

##### Example: one reason

| Plain words | Reason in the log |
| --- | --- |
| 取消太搶眼了，跟送出委託打架 | 兩個實心按鈕互搶焦點；降低「取消」的視覺權重（visual weight），讓「送出委託」成為唯一的主要操作（primary action）。原話：取消太搶眼了，跟送出委託打架 |

#### Scenario: A term adds nothing the person did not say

- **WHEN** a product manager says 「我覺得有點擠」 about the watchlist and asks for more space
- **THEN** the Reason says that the information density is high and ends with 「原話：我覺得有點擠」, and it does not claim a spacing rule was broken or that users complained

#### Scenario: The agent's own reason carries no quote

- **WHEN** `build` chooses a detail the documents leave open by the product's second design principle and records the entry
- **THEN** the Reason names the principle and carries no 原話

#### Scenario: Long words are cut at a natural break

- **WHEN** the person's words run to 42 characters
- **THEN** the 原話 at the end of the Reason holds at most 30 characters, cut at a natural break and ending with …

#### Scenario: A story keeps the log's terms and does not rewrite older entries

- **WHEN** `story` writes the `why` of two steps, one from an entry whose Reason is 「補上空狀態（empty state），還沒加自選股的人也知道下一步去哪。原話：沒有自選股的時候不能一片白」 and one from an earlier entry whose Reason is 「PM 要求加上排序」
- **THEN** the first `why` keeps 「空狀態」 with its plain meaning, and the second is told as the earlier entry gives it, without a design term the log does not hold
