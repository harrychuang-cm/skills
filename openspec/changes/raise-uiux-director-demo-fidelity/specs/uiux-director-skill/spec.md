## MODIFIED Requirements

### Requirement: Design direction comparison with references and demo

Before a design direction is confirmed, the skill SHALL present two or three candidate directions in a self-contained HTML comparison page written to `product-design/direction-comparison.html`, built from the skill's `assets/direction-comparison.template.html`. Each candidate SHALL show: a name, a one-sentence design concept tied to the target audience and the core task, one or two signature elements, a label saying whether it is the steadier or the bolder option, its density profile values, its key colors and main Material Design 3 system choices (color roles, typescale roles, shape scale, density scale), at least two real reference products each with a source URL, what to borrow and what not to borrow from each reference, and a demo of the same product screen in that direction. Every demo SHALL show the same content and the same primary action, using the product manager's own screen when one exists and otherwise a core-task screen drafted from the brief with realistic domain content. A candidate's demo SHALL be allowed its own composition: which element leads, how the content is grouped, and how the key number or object is shown. At least one candidate SHALL differ from the others in composition, candidates SHALL NOT differ in hue alone, and the candidates SHALL remain distinguishable when the page is viewed without color. At least one candidate SHALL be labeled as the bolder option and at least one as the steadier option. Reference cards SHALL link to sources and SHALL NOT embed copied third-party images unless the product manager supplied them. Each candidate's demo SHALL be styled only through that candidate's `--md-sys-*` values and the `--md-comp-*` slots that alias them, with no hex values and no `--md-ref-*` references in the demo markup or its styles. The page SHALL render without network access, SHALL lay the candidates side by side on wide screens and stacked on narrow screens, and SHALL itself avoid the generic AI-style patterns the skill forbids. For a product whose primary device is a desktop browser, the candidates SHALL be allowed to stack at full demo width when the page opens with all demos side by side at reduced scale. The product manager's choice, including any mix of candidates, SHALL be recorded in `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

Each demo SHALL be drawn as a finished screen at the primary device's viewport, at the finish the product will ship: the system bar area on a phone, the product's top bar with its actions, the product's navigation, and content to the bottom edge of the screen; icons from one family, drawn as inline SVG or taken from the project's own icon files, and never emoji; the charts and images its content has, with the product's own image files copied to `product-design/direction-assets/` and loaded by relative path; and the signature elements drawn as they will ship. No part of a demo SHALL be a placeholder such as an empty box, a letter in a square, or a line of text standing for a chart or an image. Where the real material of an element does not exist yet, the nearest real asset the product has SHALL stand in for it. The page SHALL NOT describe a demo as a sketch: its notice SHALL say which content is sample data, what stands in for what, and that screens built in the chosen direction reach the finish of its demo. Before the page is shown, each demo SHALL be rendered at the device viewport at rest and in its open state and checked against the visual craft checklist, and the failed checks SHALL be fixed.

#### Scenario: Product manager compares directions visually

- **WHEN** `discover` reaches the design direction step for a stock-watchlist product with an existing watchlist screen
- **THEN** `product-design/direction-comparison.html` shows two or three candidates, each showing the same watchlist content and the same primary action, each with a design concept, its signature elements, a steadier or bolder label, and at least two reference products with source links

#### Scenario: Candidates differ in more than color

- **WHEN** three drafted candidates share one composition and differ only in key color
- **THEN** the skill redrafts before showing the page so that at least one candidate has a different composition and the candidates can be told apart without color

##### Example: three candidates for a holdings overview

| Candidate | Label | Composition of the same content | Told apart without color by |
| --- | --- | --- | --- |
| A | steadier | Total value on top, then a list of holdings, one row each | Dense single-line rows |
| B | steadier | Total value on top, then holdings grouped by account with a subtotal per group | Group headings and subtotals |
| C | bolder | One large figure for this month's dividend leads; holdings follow as three large rows with the remainder behind "all holdings" | One dominant figure and three large rows |

#### Scenario: Mixed choice is recorded

- **WHEN** the product manager picks the density of candidate A with the color roles of candidate B
- **THEN** `DESIGN_DIRECTION.md` records the combined direction and `DECISION_LOG.md` records the choice with the date and the confirmer

#### Scenario: Demo is a finished screen

- **WHEN** the comparison page is built for a phone stock-watchlist product whose content includes each stock's intraday trend
- **THEN** each demo shows the status bar area, a top bar with its actions, the product's bottom navigation, icons of one family drawn as inline SVG, and the trend its composition uses drawn as a chart, and no demo contains an emoji icon or an empty placeholder box

#### Scenario: Missing material is replaced by a named stand-in

- **WHEN** a candidate's signature element is a 3D character model that has not been made yet and the product has a flat illustration of the character
- **THEN** the demo shows that illustration, copied to `product-design/direction-assets/` and loaded by relative path, and the page notice names it as the stand-in for the 3D model

#### Scenario: Page no longer calls the demos a sketch

- **WHEN** the comparison page is shown to the product manager
- **THEN** its notice says which content is sample data and that screens built in the chosen direction reach the finish of its demo, and the page contains no text calling a demo a sketch or not the final design

## ADDED Requirements

### Requirement: Reference screen

After the product manager chooses a direction on the comparison page, the skill SHALL keep the chosen demo as the direction's reference screen: screenshots of the demo at rest and in its open state, taken at the device viewport and saved as `product-design/reference-screens/<YYYY-MM-DD>-rest.png` and `product-design/reference-screens/<YYYY-MM-DD>-open.png`, recorded in `DESIGN_DIRECTION.md` › Reference Screen with the demo's anchor on the comparison page, the viewport, what stands in for what, and its confirmation. When the product manager mixes candidates, the skill SHALL first draw the mix as one more demo on the comparison page and show it, and SHALL take the screenshots from that demo only after the product manager agrees to it. The visual craft checklist SHALL gain the appended check V15 Reference finish, which passes when a rendered screen, set next to the reference screen, has the same top bar and navigation treatment, the same icon family and stroke, the same type roles and figure styling, and the signature drawn the same way, with no part reduced to a placeholder. `build` and `fix` SHALL judge V15 with the reference screenshots open next to the render, and `review` SHALL report a V15 failure as a craft finding like the other checks. When `DESIGN_DIRECTION.md` records no reference screen, V15 SHALL be not applicable: the skill SHALL say so in one sentence and offer to make one, and SHALL NOT assume a reference to check against. A reference screen made later for a direction already recorded SHALL be drawn from the recorded Token Plan, shown to the product manager before it is saved, and SHALL change no recorded decision; where it would differ from a recorded entry, the difference SHALL be handled as a direction change. When a later direction change alters something the reference screen shows, V15 SHALL follow the recorded entry for that part and the skill SHALL offer to replace the reference screen.

#### Scenario: Chosen demo becomes the reference screen

- **WHEN** the product manager chooses candidate B on 2026-12-21
- **THEN** `product-design/reference-screens/2026-12-21-rest.png` and `product-design/reference-screens/2026-12-21-open.png` hold candidate B's demo at the device viewport, and `DESIGN_DIRECTION.md` › Reference Screen lists both files with the source `direction-comparison.html#candidate-b-name`

#### Scenario: Mixed choice is drawn before it is kept

- **WHEN** the product manager chooses the density of candidate A with the large figure of candidate C
- **THEN** the comparison page gains one more demo showing the mix, the product manager is shown it, and the reference screenshots are taken from that demo after the product manager agrees

#### Scenario: Built screen falls short of the reference

- **WHEN** `build` renders a watchlist screen whose bottom navigation is plain text links while the reference screen draws icon tabs with a selected indicator
- **THEN** the self-check reports V15 as failed, naming the bottom navigation, and corrects it in the same pass when the navigation lies within the request

##### Example: V15 verdicts against one reference screen

| Element in the reference screen | Element in the built screen | V15 |
| --- | --- | --- |
| Icon tabs with a selected indicator | Plain text links | fail: bottom navigation |
| Line icons at one stroke weight | Emoji in the top bar | fail: top bar icons |
| An intraday line chart per row | The text "走勢圖" in each row | fail: row chart |
| Same app bar, icons, figures, and signature | Same, with different sample data | pass |

#### Scenario: Direction without a reference screen

- **WHEN** `build` runs in a project whose `DESIGN_DIRECTION.md` has no Reference Screen section
- **THEN** the self-check reports V15 as not applicable in one sentence with an offer to make a reference screen, and no reference screen is assumed

#### Scenario: Reference screen made later changes no decision

- **WHEN** the product manager agrees to make a reference screen for a direction recorded before reference screens existed
- **THEN** the skill draws the core-task screen from the recorded Token Plan, shows it, saves the screenshots only after the product manager agrees, and changes no entry of `DESIGN_DIRECTION.md` other than the Reference Screen section
