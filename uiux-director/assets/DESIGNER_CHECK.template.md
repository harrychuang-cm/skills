# Designer Check: <product>

<!--
Written by uiux-director into the target project's product-design/designer-checks/ folder as <YYYY-MM-DD>-designer-check.md (add -2, -3 for another check on the same day).
- Headings and table headers stay in English. When the Document Language in DECISION_LOG.md is not English, append the translation in full-width parentheses. Write narrative content and table cells in the document language.
- Sized for one sitting of about 30 minutes: at most seven questions, the ones that affect the most screens first. Further questions go under Later.
- Every question is a choice the designer can answer in a few words. Leave out anything with a single rule-based fix; that goes to `fix`.
- The Answer column is filled only with what the designer said, or what the PM relays as the designer's decision. An empty Answer means the question is still open. When an answer is recorded, the entry it settles becomes `confirmed (designer)` in the document that owns it, and Recorded in names that entry.
- Follow uiux-director/references/designer-check.md.
-->

| Item | Answer |
| --- | --- |
| Date | <YYYY-MM-DD> |
| Designer | <name or role, from DECISION_LOG.md> |
| Prepared by | <PM name or role> |
| Prepared from | <documents read, the review report used, and the date of the last commit that changed product-design/> |
| Status | <waiting for the designer \| partly answered <YYYY-MM-DD> \| answered <YYYY-MM-DD>> |

## The Product In Three Lines

- Who: <the primary users and where they use it>
- Why: <the problem and the outcome for the user>
- Core tasks: <up to three>

## Direction So Far

<One sentence from DESIGN_DIRECTION.md › Direction Summary.>

| Part | Current answer | Decided by | Entry |
| --- | --- | --- | --- |
| <Density \| Key color \| Type \| Navigation model \| ...> | <the value in plain words> | <PM, <date> \| designer, <date> \| assumed by the AI> | <DESIGN_DIRECTION.md › Density Profile> |

## What To Open

| Material | Path or URL | Why |
| --- | --- | --- |
| <direction comparison page \| the running product \| latest review report \| design-system/ \| reference screenshots> | <product-design/direction-comparison.html, a local URL and the command that starts it, ...> | <what it shows> |

<When the designer does not work in this repository: the files above that must be sent or synced, by path.>

## Questions For The Designer

| # | Question | Options | Suggestion and why | Where to look | Answer | Recorded in |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | <one decision, in plain words> | <keep as is \| unify into A or B \| change to ...; say what each option means for the user> | <the option the AI suggests, with the audience or task reason> | <screen, comparison column, file> | <the designer's words; empty until answered> | <document › entry, once written> |

## Changed Since The Last Check

<First check: "First check; nothing to compare." Otherwise list every DECISION_LOG.md entry after the last check that changed an entry the designer had confirmed, then other changes to the direction or the experience map.>

| Date | What changed | Reason | Had the designer confirmed it |
| --- | --- | --- | --- |
| <YYYY-MM-DD> | <document › entry: from → to> | <the logged reason> | <yes \| no> |

## Later

- <Questions that did not fit in this check, most important first.>

## Not Needed From The Designer

<What the review already found and `fix` already handles without a design decision, in one or two sentences, so the designer's time goes to the questions above.>

## After The Check

| Decision | Needs a UI change | Next step |
| --- | --- | --- |
| <the designer's decision> | <yes \| no> | <`fix` \| `build` \| `feature-change` \| none> |
