## ADDED Requirements

### Requirement: Next station on the skill route

The skill SHALL keep in `references/skill-routing.md` › The Route the order in which most products use the cm-skills skills: direction (`uiux-director`, `discover`), design system (`design-system-extractor`), component library (`design-system-to-storybook`), prototype (`storybook-product-prototype`), production (`frontend-product-implementation`, or `native-product-implementation` for an iOS or Android project), and real data (`production-data-integration`), each with what it leaves in the project and what the person gets.

`scripts/project-memory.mjs status` SHALL print a `skill route` line that says whether the project has screens (three or more UI source files, not counting stories, tests, and files under `tests/`, `__tests__/`, or `scripts/`), a design system (one of the documents a `design-system/` package holds: `TOKEN_ARCHITECTURE.md`, `DESIGN_PRINCIPLES.md`, `DESIGN_ELEMENTS.md`, `COMPONENT_INVENTORY.md`, `DESIGN_EVIDENCE_MAP.md`), Storybook (a `.storybook/` folder or a story file), and a prototype (`docs/PRODUCTION_HANDOFF.md` outside an `example-` or `example_` folder), and SHALL name the skill of the next station: production when a prototype exists, the prototype when Storybook exists, the component library when a design system exists, the design system when screens exist, and none otherwise. A project with Storybook SHALL NOT be sent back to the design-system station. The real-data station SHALL NOT be named by the status check. The line SHALL be a candidate for an offer and SHALL NOT add an item to the `due` list.

The skill SHALL offer the next station in one sentence after the result only at the moment `references/skill-routing.md` › Offering The Next Station gives for that skill, within the limits of the proactive offers, in the reader's terms, and SHALL install or use the skill only after a yes. When the person declines for the session (「先不用」), the skill SHALL NOT offer it again in that session. When the person says not to offer it again for the project (「這個專案不用」), the skill SHALL add it to the `Skill offers declined:` line of `DECISION_LOG.md` with the date, the status line SHALL report that skill as declined, and the skill SHALL NOT offer it again; a later request that names that skill SHALL remove it from the line. `figma-m3-variables` SHALL be offered only when the host already has it, and SHALL NOT be installed.

#### Scenario: Screens without a design system

- **WHEN** the status check runs in a project with `src/pages/Watchlist.tsx`, `src/pages/Stock.tsx`, and `src/components/PriceRow.tsx`, no `design-system/` documents, and no Storybook
- **THEN** the status line names `design-system-extractor` as the next station, and the `due` list holds nothing about the route

##### Example: which station the status line names

| Files in the project | Next station |
| --- | --- |
| two `.tsx` screens | none |
| three `.tsx` screens and `src/pages/Watchlist.test.tsx` | `design-system-extractor` |
| three screens and `design-system/TOKEN_ARCHITECTURE.md` | `design-system-to-storybook` |
| three screens and `design-system/NOTES.md` | `design-system-extractor` |
| three screens and a `.storybook/` folder, no `design-system/` | `storybook-product-prototype` |
| three screens, Storybook, and `src/prototypes/example-prototype/docs/PRODUCTION_HANDOFF.md` | `storybook-product-prototype` |
| three screens, Storybook, and `docs/PRODUCTION_HANDOFF.md` | `frontend-product-implementation` |
| three `.swift` screens, `Package.swift`, Storybook, and `docs/PRODUCTION_HANDOFF.md` | `native-product-implementation` |

#### Scenario: The offer waits for its moment

- **WHEN** the status line names `design-system-extractor` and the reply only answers a design question with no change to a screen
- **THEN** the reply carries no offer of `design-system-extractor`

#### Scenario: A project declines a station for good

- **WHEN** the product manager answers the offer of `design-system-to-storybook` with 「這個專案不用」 on 2026-12-21
- **THEN** `DECISION_LOG.md` holds `Skill offers declined: design-system-to-storybook 2026-12-21`, the status line ends with `declined for this project, never offered`, and no later session offers it

#### Scenario: Asking for a declined skill by name

- **WHEN** a person later writes 「用 design-system-to-storybook 把元件做進 Storybook」 in that project
- **THEN** the work goes to `design-system-to-storybook` and that skill is removed from the `Skill offers declined:` line

## MODIFIED Requirements

### Requirement: Proactive offers

In a project with `product-design/` documents the skill SHALL offer `review` in one sentence when no report exists under `product-design/reviews/` and `EXPERIENCE_MAP.md` lists five or more screens. When the user mentions a release, demo, or handoff, it SHALL offer `designer-check` when the team has a designer and the designer check is `waiting`, and otherwise SHALL offer `review` unless a review report is dated within the previous seven days. These offers SHALL count toward the two-sentence limit on director advice, SHALL be placed after the requested result, and SHALL NOT block the request. A reply SHALL carry at most one offer, counting the out-of-date notice of the document freshness check and the waiting designer check suggestion of `build`; when several are due the skill SHALL pick the first of: documents out of date, release or demo, designer check waiting, the next station on the skill route, screens without a review. Each kind of offer, the out-of-date notice included, SHALL be made at most once per session, and after the user declines reminders the skill SHALL make none for the rest of the session.

#### Scenario: Review offered once enough screens exist

- **WHEN** `build` adds a fifth screen to a product that has no review report
- **THEN** the screen is built as requested and the reply ends with one sentence offering `review`

#### Scenario: One offer per reply

- **WHEN** the documents are 12 commits behind and the product has six screens and no review report
- **THEN** the reply carries the out-of-date notice with its review offer and no second offer

#### Scenario: Declined reminders stop for the session

- **WHEN** the product manager answers an offer with 「不用提醒」 and then asks for another screen in the same session
- **THEN** the second reply carries no offer

##### Example: which offer a reply carries

| Screens recorded | Newest review report | User mentions | Designer check | Offer |
| --- | --- | --- | --- | --- |
| 5 | none | nothing | no designer | `review` |
| 4 | none | nothing | no designer | none |
| 6 | 3 days ago | demo | `waiting` | `designer-check` |
| 6 | 3 days ago | demo | no designer | none |
| 6 | 10 days ago | 上線 | no designer | `review` |

#### Scenario: The next station comes before a first review

- **WHEN** `build` adds a sixth screen to a product with no review report, no `design-system/` package, and no Storybook, and the status check's `skill route` line names `design-system-extractor` as the next station
- **THEN** the reply carries one offer, for `design-system-extractor`, and the `review` offer waits for a later reply
