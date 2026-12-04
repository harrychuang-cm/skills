## ADDED Requirements

### Requirement: Motion design direction

The skill SHALL act as the product's motion designer as part of the design direction. It SHALL give every motion one of five jobs: feedback on an action, continuity when something opens, closes, moves, arrives, or leaves, attention to what changed, showing a wait, or the product's signature moment. It SHALL NOT add motion that has none of these jobs, SHALL NOT animate content that is simply present on a screen, and SHALL NOT loop motion for ambience.

`DESIGN_DIRECTION.md` SHALL record, under the Material Design 3 token plan's Motion part: a motion character (the durations used for small, medium, and large changes, the easing family, how far things travel, with an audience or evidence reason), a signature motion or `none`, what never animates, and a motion table with one row per kind of change stating its job, what moves, its duration and easing tokens, and its behaviour when the platform's reduce-motion setting is on. The eight design decisions SHALL keep their names and numbers. A feeling word from the product manager SHALL be translated into motion moves together with the other moves, and the word alone SHALL NOT be the reason for a motion.

In `discover`, each candidate direction SHALL state its motion character, and its demo on the comparison page SHALL play that candidate's motion on one change that belongs to the core task, triggered by the viewer, using motion duration and easing tokens defined in that candidate's own token block. While nothing is triggered, nothing on the comparison page SHALL be animating. The demo SHALL replace travel and scaling with a fade or an immediate change when reduce-motion is on. The product manager's choice SHALL confirm the motion character the chosen demo showed.

#### Scenario: Candidates differ in how they move

- **WHEN** the comparison page is built for a watchlist product with a compact candidate for intraday traders and a spacious candidate for retired investors
- **THEN** each candidate lists a motion character, the two characters use different durations for the same change, and pressing the primary action in each demo plays that candidate's own motion

#### Scenario: The page is still at rest

- **WHEN** the comparison page is opened and nothing is pressed
- **THEN** no animation or transition is running on the page

#### Scenario: The chosen direction records the motion plan

- **WHEN** the product manager chooses a candidate
- **THEN** `DESIGN_DIRECTION.md` holds the motion character, the signature motion or `none`, what never animates, and a motion table row for the change the demo showed, marked `confirmed`, and rows the page did not show are marked `unconfirmed`

#### Scenario: Decoration is not given motion

- **WHEN** a draft direction proposes that every card fades up as the page scrolls
- **THEN** the skill removes it, because the content is simply present and the motion has none of the five jobs

##### Example: one feeling word, two audiences

| Feeling word | Audience | Motion character recorded |
| --- | --- | --- |
| 沉穩 | Retired investors checking weekly | 200 / 300 / 450 ms; standard and standard-decelerate easing; travel of 16px or less with a fade; figures never roll or flash |
| 沉穩 | Intraday traders | 100 / 200 / 300 ms; standard easing; changes happen in place; nothing delays input |

### Requirement: Motion in build and fix

In `build`, the skill SHALL give each change that the requested screen or component makes its motion from the recorded motion plan: feedback on every control the user can press, continuity for anything that opens, closes, expands, arrives, or leaves, and the recorded signature motion where the plan places it. A kind of change the plan does not list SHALL follow the recorded motion character and SHALL be added to the motion table as `unconfirmed`. An interactive component the skill builds SHALL define the transitions between its states, and an overlay component SHALL define both its entering and its leaving motion.

Motion in UI code SHALL take its durations and easing curves from motion tokens, or from the mapped tokens of an existing token system, and SHALL NOT use literal durations or easing curves. Transitions SHALL name the properties they animate. Leaving motion SHALL NOT last longer than the matching entering motion. Movement SHALL be made with transform and opacity where the platform allows. Every motion SHALL have a reduce-motion behaviour that replaces travel and scaling with a fade or an immediate change and still shows the result.

The skill SHALL build motion with the means the project already has: its style sheets, its existing animation utilities or library, and the platform's animation interfaces. It SHALL NOT add an animation dependency without asking, and when a recorded motion cannot be built with what exists it SHALL say which motion and why. Motion SHALL NOT change what an event handler does or when data loads, SHALL NOT delay the effect of an action until an animation ends, and SHALL NOT block input while it plays. In `fix`, motion counts as a UI-only change under the same limits.

Without a recorded direction, the skill SHALL give changes the motion the product already uses and SHALL NOT invent a motion character.

#### Scenario: A sheet is built with entering and leaving motion

- **WHEN** the product manager asks for a bottom sheet for adding an item in a project whose motion plan records sheet motion
- **THEN** the sheet enters and leaves with the recorded duration and easing tokens, the leaving motion is not longer than the entering one, the transition names its properties, a reduce-motion rule replaces the slide with a fade or an immediate change, and no dependency is added

#### Scenario: A change the plan does not list

- **WHEN** the request adds an expandable row and the motion table has no row for expanding
- **THEN** the skill builds the expansion following the recorded motion character and adds a row for it to the motion table marked `unconfirmed`

#### Scenario: A motion that needs a new dependency

- **WHEN** the recorded signature motion cannot be built with the project's style sheets or its existing animation library
- **THEN** the skill delivers the requested screen without that motion, names the motion that was left out and why, and asks before adding any dependency

#### Scenario: Motion does not delay an action

- **WHEN** a save button gains a success animation
- **THEN** the saved result is shown as soon as the save completes, and the next action is available while the animation plays

##### Example: what counts as a finding in generated UI code

| Code | Result |
| --- | --- |
| `transition: transform var(--md-sys-motion-duration-medium2) var(--md-sys-motion-easing-emphasized-decelerate)` | accepted |
| `transition: all 0.3s ease` | finding: unnamed properties, literal duration, literal easing |
| a card that rises and scales on hover | finding: feedback by movement on an element that does not drag or elevate |
| a slide-up sheet with no rule for reduce-motion | finding: no reduce-motion behaviour |

### Requirement: Motion check after building

After making or changing motion in `build` or `fix`, the skill SHALL check it with the deepest of three levels the host allows and SHALL say in one sentence which level was reached. Level one: trigger the change in the running product, read the running animations or the computed transition values to confirm that the properties, durations, and easing curves are the recorded tokens, and look at frames from the start, the middle, and the end of the motion. Level two: trigger the change, look at the resulting state, and repeat with reduce-motion on. Level three, when nothing can be run: read the source for named properties, motion tokens, a matching leaving motion, and reduce-motion handling, and say that the motion was not seen playing. The skill SHALL correct failed checks that lie inside the request in one pass, SHALL NOT change what was asked for, and SHALL NOT block the requested change on this check.

The skill SHALL keep a numbered motion checklist, MO1 to MO10, shared by `build`, `fix`, and `review`, whose IDs are stable. Each check SHALL give pass, fail, or not applicable, and a failure SHALL name the element or change that fails. The checks that compare against a recorded motion character or signature motion SHALL be not applicable when the direction records none.

#### Scenario: The check says what was seen

- **WHEN** a sheet is built on a host that renders pages and takes screenshots but cannot run script in the page
- **THEN** the reply says the motion was checked by triggering it and looking at the end state with and without reduce-motion, and does not claim that the frames in between were seen

#### Scenario: Nothing can be run

- **WHEN** the project cannot be started on the host
- **THEN** the requested change is delivered, and the reply says the motion was checked from source only and was not seen playing

#### Scenario: A failed check inside the request is corrected once

- **WHEN** the check finds that the new sheet leaves more slowly than it enters
- **THEN** the skill shortens the leaving motion in one pass and reports the adjustment with the check's ID

##### Example: what each level can confirm

| Level | Host can | Confirms | Cannot confirm |
| --- | --- | --- | --- |
| 1 | run script in the page and take screenshots | tokens in use, frames at start, middle, and end, reduce-motion behaviour | with a command-line headless browser only, a response that shows only while pressed or hovered (`:active`, `:hover`), read from source and said so |
| 2 | operate the page and take screenshots | the end state, the reduce-motion end state | how the motion looks while it plays |
| 3 | read files only | named properties, tokens, a leaving motion, reduce-motion handling in source | anything that happens when it runs |

### Requirement: Motion checks in review

In `review`, the skill SHALL run the motion checklist on the core-task paths of the running product and SHALL report each failure as a finding whose basis names the check ID and name. A motion finding SHALL be P1 when a core action gives no feedback, when motion blocks input or forces a wait on a core task, when reduce-motion is ignored, or when something flashes more than three times in a second, and P2 otherwise; a motion finding SHALL NOT be P0. Literal durations and easing curves in UI code SHALL be reported with the token findings. When an `anti-ai-style` tell covers the same element, the skill SHALL keep one finding that cites both. When the product cannot be run, the report's Limits SHALL say that motion was not seen playing and which checks were made from source.

#### Scenario: Missing feedback on the core action

- **WHEN** the primary action of a core task shows no state change when pressed
- **THEN** the report holds a P1 finding whose basis is `MO2 Feedback`

#### Scenario: A generic entrance animation

- **WHEN** every section of a screen fades up on scroll and `anti-ai-style` reports tell M3 for it
- **THEN** the report holds one finding for it that cites both `MO1 Has a job` and tell M3

#### Scenario: The product cannot be run

- **WHEN** `review` runs on a host that cannot start the product
- **THEN** the report's Limits say that motion was not seen playing, and only the checks that can be made from source are reported

##### Example: severity of motion findings

| Failure | Check | Severity |
| --- | --- | --- |
| The pay button shows nothing when pressed | MO2 | P1 |
| A two-second splash animation before the home screen can be used | MO7 | P1 |
| A sheet slides at full distance with reduce-motion on | MO8 | P1 |
| A dialog uses 600ms where the motion table records 300ms | MO4 | P2 |
| A settings toggle uses `transition: all` | MO6 | P2 |
