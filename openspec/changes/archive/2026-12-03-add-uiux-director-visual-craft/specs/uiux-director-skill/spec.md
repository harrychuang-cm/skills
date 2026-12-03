## MODIFIED Requirements

### Requirement: Design direction comparison with references and demo

Before a design direction is confirmed, the skill SHALL present two or three candidate directions in a self-contained HTML comparison page written to `product-design/direction-comparison.html`, built from the skill's `assets/direction-comparison.template.html`. Each candidate SHALL show: a name, a one-sentence design concept tied to the target audience and the core task, one or two signature elements, a label saying whether it is the steadier or the bolder option, its density profile values, its key colors and main Material Design 3 system choices (color roles, typescale roles, shape scale, density scale), at least two real reference products each with a source URL, what to borrow and what not to borrow from each reference, and a demo of the same product screen in that direction. Every demo SHALL show the same content and the same primary action, using the product manager's own screen when one exists and otherwise a core-task screen drafted from the brief with realistic domain content. A candidate's demo SHALL be allowed its own composition: which element leads, how the content is grouped, and how the key number or object is shown. At least one candidate SHALL differ from the others in composition, candidates SHALL NOT differ in hue alone, and the candidates SHALL remain distinguishable when the page is viewed without color. At least one candidate SHALL be labeled as the bolder option and at least one as the steadier option. Reference cards SHALL link to sources and SHALL NOT embed copied third-party images unless the product manager supplied them. Each candidate's demo SHALL be styled only through that candidate's `--md-sys-*` values and the `--md-comp-*` slots that alias them, with no hex values and no `--md-ref-*` references in the demo markup or its styles. The page SHALL render without network access, SHALL lay the candidates side by side on wide screens and stacked on narrow screens, and SHALL itself avoid the generic AI-style patterns the skill forbids. For a product whose primary device is a desktop browser, the candidates MAY be stacked at full demo width when the page opens with all demos side by side at reduced scale. The product manager's choice, including any mix of candidates, SHALL be recorded in `DESIGN_DIRECTION.md` and `DECISION_LOG.md`.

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

## ADDED Requirements

### Requirement: Design concept and signature

For every candidate direction and for the chosen direction, the skill SHALL state a design concept: one sentence that says what the product's look expresses and why that fits the target audience and the core task. It SHALL name one or two signature elements: recurring, recognizable treatments of the product's own content, such as how the key number is shown, how the main list reads, or the typographic voice, that appear on the core-task screen. A signature element SHALL come from the product's content, the brand evidence, or an audience reason, and SHALL NOT be decoration. The skill SHALL check each signature element with a removal test (removing it loses information or function, not only ornament) and each candidate with a swap test (with the product name and logo replaced by a competitor's, the screen is still recognizable as this direction). The chosen concept and signature elements SHALL be recorded in `DESIGN_DIRECTION.md` under `Concept And Signature`, each signature element with where it appears, where it never appears, its source or audience reason, and a Confirmation value, so that later sessions and `anti-ai-style` treat them as the recorded direction. In `build`, a core-task screen SHALL carry the recorded signature elements, or the skill SHALL say why one does not apply to that screen.

#### Scenario: Chosen direction records its concept and signature

- **WHEN** the product manager chooses a candidate on the comparison page
- **THEN** `DESIGN_DIRECTION.md` holds the concept sentence and one or two signature elements, each with where it appears, where it never appears, a source or audience reason, and a Confirmation value

##### Example: a holdings app for retired investors

| Field | Recorded value |
| --- | --- |
| Design concept | A monthly statement you can read without glasses: one figure answers "how much did I receive this month", everything else waits below |
| Signature element 1 | The month's dividend as the single largest figure on the overview, set in tabular numerals with the unit in small text |
| Appears | Holdings overview and each holding's detail screen |
| Never appears | Settings, forms, and lists of more than one figure per row |
| Reason | Core task 1 is checking received dividends; the audience reads slowly and misreads small figures |

#### Scenario: Decoration is not a signature

- **WHEN** a drafted signature element is a background shape, a tilted label, or another ornament that carries no product content
- **THEN** the skill replaces it with a treatment of the product's content or drops it, and does not record it as a signature element

#### Scenario: Build carries the signature

- **WHEN** `build` makes a new core-task screen for a product whose `DESIGN_DIRECTION.md` records a signature element
- **THEN** the screen uses that signature element, or the reply says in one sentence why it does not apply to this screen

### Requirement: Feeling words translated into design moves

When the product manager describes the desired look with a feeling word (for example calm, professional, warm, premium, or lively), the skill SHALL NOT reject the word and SHALL NOT accept it as a reason by itself. It SHALL ask at most one follow-up question about what the word has to make the user feel or do, or which reference shows it, then translate the word into concrete design moves across type, color, spacing, shape, and motion using `references/visual-craft.md`, and record the word, what it means for this audience, and the moves in `DESIGN_DIRECTION.md` under `Concept And Signature`. Each recorded move SHALL carry an audience, task, or evidence reason.

#### Scenario: A feeling word becomes recorded moves

- **WHEN** the product manager says the product for retired investors has to feel calm and reliable
- **THEN** the skill asks one follow-up question, and records the word with its meaning for this audience and at least three concrete moves, each with a reason

##### Example: calm and reliable for retired investors

- **GIVEN** the brief's primary users are retired investors who check holdings weekly
- **WHEN** the product manager says 「想要沉穩、可靠的感覺」 and answers the follow-up with 「看了不會緊張，數字不會看錯」
- **THEN** `DESIGN_DIRECTION.md` records the word 沉穩、可靠, the meaning 「看了不緊張、數字不會看錯」, and moves such as a low-chroma palette with one action color, body text at a larger size with generous line height, tabular numerals for every figure, and no motion on price changes, each with its audience reason

#### Scenario: The word alone does not justify a value

- **WHEN** a recorded value's only reason is a feeling word such as "feels premium"
- **THEN** the skill adds the audience, task, or evidence reason behind the move, or changes the value

### Requirement: Visual craft guidance and checklist

The skill SHALL provide `references/visual-craft.md` with positive guidance for composition and proportion, type contrast and Chinese typography, spacing rhythm, alignment, shape and surface character, icons and imagery, data display, the voice of empty, error, and success states, and motion character. The file SHALL hold a numbered checklist of visual craft checks, each with a stable ID and a pass condition that can be judged from a rendered screen. Type sizes and shape steps taken from the Material Design 3 baseline SHALL be treated as a starting ladder: the direction SHALL record its type character (the size relation between the leading text and body text on the core-task screen) and its shape character, each with a reason. The file SHALL also hold the baseline rules the skill applies when `anti-ai-style` is unavailable.

#### Scenario: Checklist results name a check and a verdict

- **WHEN** an agent runs the visual craft checklist on a rendered core-task screen
- **THEN** each check yields pass, fail, or not applicable with its ID, and each failure names the element that fails

#### Scenario: Type and shape character are decided

- **WHEN** a design direction is written to `DESIGN_DIRECTION.md`
- **THEN** it records the type character and the shape character with a reason for each, and does not leave the Material Design 3 baseline sizes or corner steps as unexplained defaults

### Requirement: Visual self-check after rendering

In `build` and `fix`, when the host can render the changed screen, the skill SHALL render it at the target viewport, look at the result, and run the visual craft checklist against the recorded direction, including whether the recorded signature elements appear on core-task screens. It SHALL correct failed checks that lie within the scope of the request in at most one refinement pass, SHALL NOT change what the product manager asked for, and SHALL report in one sentence what was checked and what was adjusted. A failed check whose fix lies outside the request SHALL be mentioned as advice and left unapplied. When the screen cannot be rendered, the skill SHALL say that the visual self-check was skipped and why. The self-check SHALL NOT block the requested change. Before showing the comparison page to the product manager, the skill SHALL look at the rendered page in the same way and confirm that the candidates can be told apart without color.

#### Scenario: Rendered screen is checked and refined once

- **WHEN** `build` produces a watchlist screen and the host can render it
- **THEN** the skill renders the screen, runs the checklist, corrects the failed checks within the request in one pass, and reports in one sentence what it checked and adjusted

#### Scenario: Screen cannot be rendered

- **WHEN** `build` produces a screen in a project the host cannot run
- **THEN** the reply says the visual self-check was skipped and gives the reason, and the requested change is still delivered

#### Scenario: Failed check outside the request

- **WHEN** a failed check comes from a shared component the request did not ask to change
- **THEN** the skill leaves the component unchanged and mentions the check in its advice

### Requirement: Visual craft checks in review

In `review` mode the skill SHALL run the visual craft checklist on the rendered core-task screens and report each failure as a finding whose basis names the check ID. A craft finding SHALL be ranked P1 when it hides the leading element or the core action of a core-task screen, and P2 otherwise. When the team has a designer and a craft finding has more than one defensible fix that shapes the product's look, it SHALL be marked as needing the designer's decision. When the screens cannot be rendered, the report SHALL say that the craft checks were not run and why.

#### Scenario: Flat hierarchy is reported with its check ID

- **WHEN** `review` renders a core-task screen on which every figure has the same size and weight
- **THEN** the report contains a finding whose basis names the hierarchy check's ID, ranked P1, with the screen's screenshot

#### Scenario: Craft checks without rendered screens

- **WHEN** `review` runs on a project whose screens cannot be rendered
- **THEN** the report's limits say the visual craft checks were not run and give the reason
