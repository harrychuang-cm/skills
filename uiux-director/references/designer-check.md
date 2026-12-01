# Designer Check

`designer-check` brings the team's designer into the decisions while they can still change. It has two halves, which can run in one conversation or days apart: **prepare** a page the designer can go through in about 30 minutes, and **record** what the designer decides. Neither half changes UI source files.

It exists because the other modes are a closed loop between the PM and the AI: the PM confirms, the AI builds, and a designer who arrives later finds a direction already recorded as the product's authority. This mode gives the designer a seat before that happens and a record afterward.

## Who Decides What

| Area | Documents | Decided by | The other side |
| --- | --- | --- | --- |
| Audience, purpose, features, and flows | `PRODUCT_BRIEF.md`, the Feature Registry | The PM | The designer asks and suggests |
| Look and feel: the eight decisions, density, the token plan | `DESIGN_DIRECTION.md` | The designer, when the team has one. Until the check, the PM's choice stands and `build` uses it | The PM chooses among candidates and may ask for a change with a reason |
| Navigation and core-task paths | `EXPERIENCE_MAP.md` | The PM and the designer; either may confirm | Every change is logged with a reason |

With `Designer: none` the PM decides all three and this mode is not offered.

Nobody needs the other's approval to act. What the table fixes is whose answer settles a disagreement, and that a change to the other side's decision is asked about first and logged with a reason.

## When To Run It

The skill suggests these moments and never blocks on them:

- **After `discover`**, when a direction is chosen. Changing it now costs one conversation.
- **During `build`**, once three or more screens exist and the check is still waiting. The direction is visible in real screens and still cheap to change.
- **After `review`**, when findings need the designer's decision, and before the product is handed to the designer.
- **When changes to designer-confirmed entries have piled up** in the Open Questions.

## Prepare

1. **Read.** The four documents, the latest `reviews/` report when one exists, and the earlier `designer-checks/` pages. Run the freshness check (SKILL.md › Product Design Documents). Resolve the `Designer:` line (SKILL.md › The Designer); with `none`, say that no designer is on record and ask whether that has changed.
2. **No documents yet.** When the product has UI but no `product-design/`, build the context the way `review` does (its steps 1 and 2) before preparing. When there is neither UI nor documents, there is nothing to check: say so and offer `discover`.
3. **No review yet.** When UI exists and no review report does, say that a `review` first would shorten the check, and continue without it if the PM prefers.
4. **Collect the questions** from:
   - entries in `DESIGN_DIRECTION.md` and `EXPERIENCE_MAP.md` that are `unconfirmed`, or confirmed by the PM only and never seen by the designer;
   - review findings marked `needs the designer's decision`;
   - the same thing built in two ways (two card styles, two button hierarchies, two names for one concept), from the review, `ds-governance`, or a `design-system/` extraction when one exists;
   - Open Questions owned by the designer, including each change made to an entry the designer had confirmed.
5. **Rank and cut to seven.** First what affects every screen (direction summary, density, key colors, type, navigation model), then the core-task screens, then the rest. Questions beyond seven go under Later, most important first.
6. **Make each question a choice.** State the options (keep as is, unify into one of the existing variants, or change to something named) and what each means for the user. Add the option the AI suggests with its audience or task reason, and where to look: a screen, a column of the comparison page, a file. A question the designer cannot answer in a few words is two questions.
7. **Leave out what needs no designer.** A finding with a single rule-based fix (a literal color where a token exists, a missing empty state, a core task four steps deep) goes to `fix`. Summarize those under Not Needed From The Designer in one or two sentences.
8. **Write the page** from [../assets/DESIGNER_CHECK.template.md](../assets/DESIGNER_CHECK.template.md) to `product-design/designer-checks/<YYYY-MM-DD>-designer-check.md`, in the document language. Add an Open Question owned by the designer for the check itself when none exists, and append a `DECISION_LOG.md` entry.
9. **Check the designer can reach it.** Say where the page is. When the designer works in another repository or only in a design tool, list the files that must be sent or synced: the page, the documents it links, and the comparison page.
10. **Hand back.** Give the page path, the three most important questions in plain words, and how to bring the answers back: the designer answers in a conversation, or the PM relays them.

## Record

1. **Who is answering.** When the person in the conversation says they are the designer, their answers are the designer's. When the PM relays them, record `designer (<name>), relayed by PM` under Confirmed by. Never infer agreement from silence, and never record the AI's suggestion as the designer's answer.
2. **Write each answer where it belongs.** Update the entry in the document that owns it, set its Confirmation to `confirmed (designer)`, fill the Answer and Recorded in columns of the page, append a `DECISION_LOG.md` entry with mode `designer-check`, and move the matching Open Question to Resolved Questions.
3. **Unanswered questions stay open.** They keep their Open Questions rows, and the page's Status becomes `partly answered`.
4. **Stay within the designer's area.** An answer that would change the audience, the purpose, or the feature set is a suggestion for the PM: add it to Open Questions with the PM as Owner and change nothing.
5. **Close the direction check.** Once the direction questions are answered, set `DESIGN_DIRECTION.md` › Direction Summary › Designer check to the date and the designer's name.
6. **List the follow-up.** Decisions that need UI changes go under After The Check with the mode that applies (`fix`, `build`, or `feature-change`). Make no UI change in this mode; offer to continue in that mode.

## When The Designer Works Directly

A designer may use the other modes themselves, for example `fix` or `build` on the screens that matter most. What they decide there is recorded the same way: the entry it changes becomes `confirmed (designer)` and the log names them. Prefer changes at the token or shared-component layer (`fix` › Layers), so that screens built later inherit them instead of losing them.

## After A Designer-Confirmed Entry Changes

This applies in every mode, not only here:

1. Name the entry and say that the designer confirmed it, and when.
2. Ask whether to change it. Offer the alternative that keeps it when there is one.
3. After a yes, make the change. The PM is not blocked.
4. Append a `DECISION_LOG.md` entry with the reason in the PM's words.
5. Add an Open Question owned by the designer: what changed, from what to what, and why. The next page lists it under Changed Since The Last Check.
6. The changed entry goes back to `confirmed`, without `(designer)`, until the designer sees it again.
