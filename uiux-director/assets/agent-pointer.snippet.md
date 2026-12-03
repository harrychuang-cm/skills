<!-- uiux-director:START -->
## Product Design Documents

Before designing or changing UI in this project, read the documents in `product-design/`:

- `PRODUCT_BRIEF.md`: target users, product purpose, core tasks, research
- `DESIGN_DIRECTION.md`: the design concept and signature elements, design decisions, density, the Material Design 3 token plan
- `EXPERIENCE_MAP.md`: navigation, core-task depth limits, feature registry
- `DECISION_LOG.md`: document language, the team's designer, decision history, open questions

Entries marked `confirmed` are the product's authority. Follow them; when a request conflicts with one, ask before changing it and record the change in `DECISION_LOG.md`. An entry marked `confirmed (designer)` was decided by the team's designer: before changing it, say so and ask; after a yes, record the reason in `DECISION_LOG.md` and add an open question owned by the designer. Entries marked `unconfirmed` are assumptions.

Keep the documents current in the same change, whether or not the `uiux-director` skill is invoked: when you add, remove, or move a feature, or change what a confirmed entry describes, update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry with the reason.

Write design documents in the language recorded in `DECISION_LOG.md`. UI code uses system- or component-tier tokens (`--md-sys-*`, `--md-comp-*`, or the mapped existing tokens), never raw values. A core-task screen carries the signature elements recorded in `DESIGN_DIRECTION.md`. Use the `uiux-director` skill for design direction, UX review, feature changes, and checks with the designer when it is available.
<!-- uiux-director:END -->
