## ADDED Requirements

### Requirement: Typeface plan in the design direction

The skill SHALL treat the typeface as part of decision 5, Type, and SHALL record a typeface plan in `DESIGN_DIRECTION.md` under Material Design 3 Token Plan › Typescale. The plan SHALL hold the brand role face, the plain role face, the figure face, the weights in use, the two font stacks as the values of `--md-sys-typescale-brand-font` and `--md-sys-typescale-plain-font`, the delivery (system faces only, or the files that ship with the measured size of each), and the license. Each face SHALL carry a reason that comes from brand evidence, the platform, the audience and task, or the design concept, in that order of precedence. The name and number of decision 5 SHALL NOT change.

Body and data text SHALL use a 黑體 or a 明體 face. A rounded, script, or display face SHALL appear only in the brand role. The plan SHALL list at most two families and one figure face. A license SHALL be recorded with the page it was read on in the current session, and a license that was not read at its source SHALL be recorded as `unverified`. A file size in the plan SHALL be a measured size.

When `discover` drafts candidate directions, each candidate SHALL name its faces with the reason.

#### Scenario: A direction is chosen with a system face and a figure face

- **WHEN** the product manager chooses a candidate whose body text uses the system 黑體 and whose figures use a Latin face placed first in the stack
- **THEN** `DESIGN_DIRECTION.md` › Typescale holds the seven rows of the typeface plan, with Delivery reading `system faces only` when no font file ships

##### Example: plan rows for a stock watchlist product

| Item | Recorded value |
| --- | --- |
| Brand role face | Songti TC for the lead figure label, reason: calm authority for older investors, source: brand guide page 4 |
| Plain role face | PingFang TC, reason: system face on the audience's main platform |
| Figure face | Helvetica Neue, tabular in the price list |
| Weights in use | 400 for text, 600 for the lead figure and titles |
| Font stacks | brand: `"Songti TC", "PMingLiU", serif`; plain: `"Helvetica Neue", "PingFang TC", "Microsoft JhengHei", sans-serif` |
| Delivery | `system faces only` |
| License | system faces, no license to record |

#### Scenario: A license was not read at its source

- **WHEN** a candidate names an openly licensed face and the agent did not open the license page in the session
- **THEN** the License row reads `unverified` and no license name is stated as fact

#### Scenario: A display face is proposed for body text

- **WHEN** a candidate's reasoning leads to a rounded or script face for body or data text
- **THEN** the skill keeps that face to the brand role and sets body and data text in a 黑體 or 明體 face

### Requirement: Typeface shown honestly on the comparison page

The direction comparison page SHALL NOT load a font from the network. It SHALL show a face for real only when the computer that opens the page has it installed, or when its files are in the project under `product-design/fonts/` and the page loads them with `@font-face` from that relative path. Each candidate SHALL mark the faces it intends, and each font stack SHALL list the intended faces first and name the Chinese fallback faces. For each candidate, the page's script SHALL check, when the page is opened, whether the computer has each intended face, and SHALL write under the candidate either that the intended faces are the ones shown, or which intended face is missing and which face in the stack is shown in its place. The script SHALL also report an intended name that is not in the candidate's stacks and an intended face that sits behind another available face in its stack. The script SHALL decide availability by measuring rendered text in the named face against the generic families and SHALL NOT rely on `document.fonts.check()`.

The skill SHALL NOT download a font or add a font file to the project without asking the product manager, and the question SHALL state the file size and the license. When a candidate's point is its kind of typeface and the intended face is missing, the skill SHALL place a face of the same kind that the computer has next in the stack before showing the page. When the demo showed a substitute face, choosing that direction SHALL leave the face `unconfirmed`.

#### Scenario: The intended face is not installed

- **WHEN** a candidate's brand stack is `"Noto Serif TC", "Songti TC", serif`, and the page is opened on a computer that has Songti TC and does not have Noto Serif TC
- **THEN** the line under that candidate says the intended 「Noto Serif TC」 is not on this computer and that 「Songti TC」 is shown

##### Example: the line written under a candidate

| Brand stack | Marked as intended | On this computer | Line under the candidate |
| --- | --- | --- | --- |
| `"Songti TC", serif` | Songti TC | Songti TC installed | States that the computer has the intended 「Songti TC」 and that it is the face shown |
| `"Noto Serif TC", "Songti TC", serif` | Noto Serif TC | Only Songti TC installed | States that the intended 「Noto Serif TC」 is missing and 「Songti TC」 is shown in its place |
| `"Noto Serif TC", serif` | Noto Serif TC | Not installed | States that the intended 「Noto Serif TC」 is missing and the system default face is shown |
| `"Brand Serif", serif` with `@font-face` from `product-design/fonts/` | Brand Serif | File present | States that the computer has the intended 「Brand Serif」 and that it is the face shown |
| `"PingFang TC", "Songti TC", serif` | Songti TC | Both installed | States that the intended 「Songti TC」 sits behind 「PingFang TC」 and that 「PingFang TC」 is shown |

#### Scenario: The product manager is asked before a font is downloaded

- **WHEN** a candidate depends on an openly licensed face that is neither installed nor in `product-design/fonts/`
- **THEN** the skill asks before downloading, states the size and the license in the question, and builds the page with a same-kind substitute when the product manager declines

#### Scenario: The chosen direction was shown in a substitute face

- **WHEN** the product manager chooses a direction whose demo showed Songti TC in place of the intended Noto Serif TC
- **THEN** the brand role face in the typeface plan is recorded as `unconfirmed` with an Open Question

### Requirement: Typeface in build and review

In `build` and `fix`, text SHALL take its family from `--md-sys-typescale-brand-font` or `--md-sys-typescale-plain-font`, or from the existing tokens mapped to them, and SHALL use only the weights the typeface plan lists. The skill SHALL NOT add a font file, a font package, or a link to a font service without asking the product manager first, with the size and the license stated. When the direction records no typeface plan, the skill SHALL use the faces the product already uses, SHALL NOT invent a plan, and SHALL NOT add a font.

The craft checklist SHALL include a check V14, Typeface, appended after V13 without renumbering V1 through V13. V14 SHALL pass when the rendered screen shows the recorded face or the fallback the plan names for the platform, every weight on screen is one the plan lists and none is synthesized by the browser, and figures use the recorded figure face and are tabular where the plan says so. V14 SHALL be not applicable when the direction records no typeface plan, and the skill SHALL say so in one sentence. In `review`, a V14 failure SHALL be a P2 finding, or P1 when text on a core-task screen cannot be read as a result. A product that uses system faces with no recorded plan SHALL NOT be a finding.

#### Scenario: A build would need a font the project does not have

- **WHEN** `build` makes a screen whose direction records a loaded brand face and the font file is not in the project
- **THEN** the skill asks before adding the file, stating its size and license, and does not add it silently

#### Scenario: A weight outside the plan

- **WHEN** a screen sets a title in weight 700 and the typeface plan lists weights 400 and 600
- **THEN** V14 fails for that screen, and in `build` the title is changed to a listed weight or the plan change is asked about

#### Scenario: No typeface plan is recorded

- **WHEN** `build` runs in a project whose `DESIGN_DIRECTION.md` has no typeface plan
- **THEN** V14 is reported as not applicable in one sentence, no plan is written in order to check it, and no font is added

### Requirement: Reference study of liked references

For a reference the product manager likes, the skill SHALL start from what the product manager said they like and SHALL record two to four readings that could produce it, each a count or a ratio, from this set: composition, type contrast, typeface, spacing rhythm, density, color proportion, shape and surface, alignment, and motion on a live product. Each reading SHALL carry a source label: `measured (live page)`, `measured (screenshot)`, or `estimated`. An `estimated` reading SHALL be written as a count or a ratio and SHALL NOT state a pixel value.

The skill SHALL turn each reading into a move for this product by carrying the relation and not the reference's absolute values. A reading that works against the recorded audience SHALL NOT be borrowed, and the skill SHALL say so to the product manager with the reason. The skill SHALL NOT borrow identity: the logo, the signature hues, the illustration style, the product name, or distinctive wording. The skill SHALL tell the product manager what it found in two or three sentences before drafting candidates, and SHALL record the readings in `PRODUCT_BRIEF.md` › PM References › Reference Study after the product manager agrees or corrects them. A candidate that carries a reading's relation only in part SHALL say so, with the reason, in its reference entry. The skill SHALL study at most three references in depth.

#### Scenario: The product manager likes a reference for being clean

- **WHEN** the product manager supplies a PNG screenshot of an app and says 「我喜歡它很乾淨」
- **THEN** the skill runs the measurement script, tells the product manager in two or three sentences which readings produce the clean look, and after the product manager agrees records two to four readings labeled `measured (screenshot)` under Reference Study

##### Example: readings and the moves they become

| Reading | Value on the reference | Source | Move for this product |
| --- | --- | --- | --- |
| Color proportion | One hue group on 2% of the area | `measured (screenshot)` | One accent role, used only on the primary action |
| Type contrast | Three text sizes; the lead is 3 times the body | `measured (screenshot)` | Keep the 3:1 ratio at this audience's 18px body size |
| Spacing rhythm | Sections 4 times further apart than rows | `measured (screenshot)` | Section gap four times the row gap on the existing spacing scale |

#### Scenario: The reference is only an image in the conversation

- **WHEN** the reference is an image the agent can see and cannot open as a file
- **THEN** the readings are labeled `estimated`, are written as counts and ratios, and state no pixel values

#### Scenario: A reading conflicts with the audience

- **WHEN** the reference sets body text at 13px and the product brief records readers aged 55 and older
- **THEN** the skill does not carry the 13px size, records it under Not borrow, and tells the product manager the reason

### Requirement: Reference measurement script

The skill SHALL ship `scripts/reference-measure.mjs`, which reads a PNG screenshot using Node built-in modules only and reports: the image size and the scale with how the scale was decided; the share of the area taken by the most common colors; the totals for neutral, tinted neutral, and chromatic area and the hue groups; the content bands from top to bottom with the gap after each; the repeated gap sizes and band heights; and the left edges at which bands start. It SHALL accept `--scale`, `--region <x,y,w,h>`, and `--json`. It SHALL NOT count the sides of a container, a flat filled block, or a hairline as a content band.

When the file is not a PNG it can decode, the script SHALL exit with code 2 and a message that says how to convert the file. When the scale cannot be matched from the image width, the script SHALL report the scale as assumed and say so in its notes. The script SHALL have tests that run with `node --test`.

#### Scenario: A phone screenshot at a known size

- **WHEN** the script reads a 780 by 1688 pixel PNG
- **THEN** it reports a scale of 2 marked as matched, a point width of 390, and band and gap values in points

##### Example: scale resolution

| Image width × height | `--scale` | Reported scale | Source |
| --- | --- | --- | --- |
| 780 × 1688 | not given | 2 | `matched` |
| 1170 × 2532 | not given | 3 | `matched` |
| 1000 × 700 | not given | 1 | `assumed` |
| 1000 × 700 | 2 | 2 | `given` |

#### Scenario: A file the script cannot decode

- **WHEN** the script is given a JPEG file
- **THEN** it exits with code 2 and its message names the reason and a way to convert the file to PNG

#### Scenario: A card with a filled button

- **WHEN** the screenshot shows a card whose sides run the height of the card and a button with a flat fill and a text label
- **THEN** the card's sides and the button's fill are not reported as bands, and the button's label is reported as one band
