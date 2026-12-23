## Purpose

Defines the machine checks and records that keep a long component build trustworthy: completion checks, a short resume brief, and a component queue that never loses hand-written records.

## ADDED Requirements

### Requirement: Completion gate audit

`design-system-to-storybook` SHALL provide a script that checks components marked `done` in the component queue and reports, per component, missing state coverage, states that are neither evidenced nor confirmed, a missing or unreadable parity report where Figma or image evidence exists, open strict parity findings, unfinished dependencies, a missing component document, a missing story, a story without Autodocs, and a missing implementation-map entry. With `--strict` the script SHALL exit with code 1 when any issue exists.

#### Scenario: Done component with image evidence and no parity report

- **WHEN** a `done` component lists an image in its design sources, has no parity report, and has no recorded blocked reason
- **THEN** the audit reports `parity-report-missing` for it and exits 1 with `--strict`

##### Example: evidence decides whether a report is required

| Design sources | Report | Blocked reason | Result |
| --- | --- | --- | --- |
| `assets/deck.png` | none | none | `parity-report-missing` |
| `assets/deck.png` | none | `source image is cropped` | no issue |
| `https://www.figma.com/design/K/F?node-id=1-2` | 1 open strict finding | none | `parity-strict-open` |
| `S04`, listed as an image in the source trace | none | none | `parity-report-missing` |
| `product brief (no evidence)` | none | none | no issue |

#### Scenario: Inferred state without confirmation

- **WHEN** a `done` component has a state row with coverage `inferred` and an empty `Confirmed by` cell
- **THEN** the audit reports `state-coverage-unconfirmed` and names the state

#### Scenario: Component checked before it is marked done

- **WHEN** the audit runs with `--component` for a component that is still `in-progress`
- **THEN** the audit checks that component only

### Requirement: Resume brief

`design-system-to-storybook` SHALL provide a script that prints the next component to work on with its queue row, dependency statuses, state coverage, parity record, sources, and specification path, so that resuming does not require reading the full plan, queue, and implementation map.

#### Scenario: A component is already in progress

- **WHEN** one queue row has status `in-progress`
- **THEN** the brief selects that row

#### Scenario: Earliest queued row is waiting for a dependency

- **WHEN** the first `queued` row depends on an unfinished component and the second `queued` row has no unfinished dependency
- **THEN** the brief selects the second row

#### Scenario: Nothing can start

- **WHEN** no row is `in-progress` and every `queued` row waits for an unfinished dependency
- **THEN** the brief states that no component is ready and lists the rows that block progress

### Requirement: Queue rewrite preserves records

Rewriting the component queue SHALL keep the state coverage section, values filled into the Context list, sections the planner does not generate, and rows of components that are not in the current plan. Running the planner twice in a row SHALL produce the same queue.

#### Scenario: Planner runs again after state coverage was confirmed

- **WHEN** the queue holds a `State Coverage` section and the planner runs with `--write --queue`
- **THEN** the rewritten queue holds the same state coverage rows

#### Scenario: Component is no longer in the plan

- **WHEN** the queue holds a `done` row for a component that the inventory no longer lists as implementable
- **THEN** the rewritten queue still holds that row with status `done`

### Requirement: Summary output when writing files

The source trace and planning scripts SHALL print a summary instead of the full report when `--write` is given, and SHALL print the full report when `--full` is also given. Output without `--write` and output with `--json` SHALL stay unchanged.

#### Scenario: Plan is written to disk

- **WHEN** the planner runs with `--write --queue`
- **THEN** standard output names the written files, the totals, and the next step, and does not contain the build order table
