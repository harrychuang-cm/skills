<!-- uiux-director:START -->
## Product Design Documents

Before designing or changing UI in this project, read the documents in `product-design/`:

- `PRODUCT_BRIEF.md`: target users, product purpose, core tasks, research
- `DESIGN_DIRECTION.md`: the design concept and signature elements, design decisions, density, the Material Design 3 token plan
- `EXPERIENCE_MAP.md`: navigation, core-task depth limits, feature registry
- `DECISION_LOG.md`: document language, the team's designer, decision history, open questions

Entries marked `confirmed` are the product's authority. Follow them; when a request conflicts with one, ask before changing it and record the change in `DECISION_LOG.md`. An entry marked `confirmed (designer)` was decided by the team's designer: before changing it, say so and ask; after a yes, record the reason in `DECISION_LOG.md` and add an open question owned by the designer. Entries marked `unconfirmed` are assumptions.

When a request adds or changes something users see (a screen, page, dialog, flow, navigation, a feature's entry, on-screen copy or styling), use the `uiux-director` skill in the matching mode without being asked: `build` for a screen, `feature-change` for adding, removing, or moving a feature. Requests with nothing users see (backend, data, APIs, scripts, tests, build) are not affected. Without being asked:

- before adding a feature, state its tier, where its entry goes, how many steps it takes to reach, and whether it pushes a core task past its limit in `EXPERIENCE_MAP.md`;
- after making or changing a screen, render it when possible, look at it, and check it against the direction;
- offer a UX review in one sentence, at most once per session, when `product-design/reviews/` holds no report and `EXPERIENCE_MAP.md` lists five or more screens, or when the user mentions a release, a demo, or a handoff.

None of these blocks a request. Wait for an answer only when a change would push a core task or the navigation past its limit, would alter a `confirmed` entry, or, in a project with a spec folder, when a new feature could go through a change proposal.

Keep the documents current in the same change, whether or not the `uiux-director` skill is invoked: when you add, remove, or move a feature, or change what a confirmed entry describes, update `EXPERIENCE_MAP.md` and append a `DECISION_LOG.md` entry with the reason. When the project keeps change proposals in a spec folder (`openspec/`, or the `spec_dir` named in `.spectra.yaml`), a change that adds, removes, or moves a feature states this impact in its proposal and ends with tasks that update both documents, and the `DECISION_LOG.md` entry names the change.

Write design documents in the language recorded in `DECISION_LOG.md`. UI code uses system- or component-tier tokens (`--md-sys-*`, `--md-comp-*`, or the mapped existing tokens), never raw values. A core-task screen carries the signature elements recorded in `DESIGN_DIRECTION.md`. Also use the `uiux-director` skill for design direction, UX review, and checks with the designer. When the skill is not installed, follow the rules in this block and say that its checks were not run.
<!-- uiux-director:END -->
