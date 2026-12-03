# Decision Log

Document Language: <language-tag> (<human-readable name>)

Designer: <name or role | none>

<!--
Written by uiux-director into the target project's product-design/ folder.
- The Document Language line above is read before any other document is written. A missing or unrecognizable line means first use: ask the user once, with 繁體中文 as the first, recommended option, then write for example "Document Language: zh-Hant (繁體中文)" or "Document Language: en (English)".
- The Designer line names the team's designer by name or role, or holds "none" when the team has no designer. Leave the line out until the question has been asked (SKILL.md › The Designer); a missing line means "not asked yet". With "none", the PM's confirmations are final. With a designer, entries the designer decided or reviewed are written `confirmed (designer)` in their documents; each change to such an entry gets an entry here with the reason and a row under Open Questions owned by the designer.
- A Spec rules line exists only in a project that manages features through change proposals (a spec folder such as openspec/), and only after the question was asked (uiux-director/references/spec-changes.md › Adding The Rules). It sits after the Designer line, separated by a blank line: "Spec rules: added <YYYY-MM-DD> (<path to config.yaml>)" or "Spec rules: declined <YYYY-MM-DD>". A missing line means "not asked yet"; after either value the question is not asked again.
- Headings and table headers stay in English. When the Document Language is not English, append the translation in full-width parentheses. Write narrative content in the document language.
- The Entries table is append only. Never rewrite or delete an earlier entry; a later entry corrects it. Open Questions rows move to Resolved Questions when answered.
-->

## Entries

| Date | Mode | Change | Reason | Confirmed by |
| --- | --- | --- | --- | --- |
| <YYYY-MM-DD> | <discover \| build \| review \| fix \| feature-change \| designer-check> | <what changed, naming the document and entry> | <why> | <who, and how: "PM in the conversation", "PM via comparison page", "designer (name) in the conversation", "designer (name), relayed by PM"> |

## Open Questions

Every entry marked `unconfirmed` in another document appears here until it is answered. So does everything waiting for the designer: the designer check itself, review findings that need the designer's decision, and each change made to an entry the designer had confirmed.

| Opened | Question | Document and entry | Owner |
| --- | --- | --- | --- |
| <YYYY-MM-DD> | <the question in plain language> | <e.g. PRODUCT_BRIEF.md › Target Users › Primary> | <PM \| designer (<name>)> |

## Resolved Questions

| Opened | Resolved | Question | Answer | Confirmed by |
| --- | --- | --- | --- | --- |
