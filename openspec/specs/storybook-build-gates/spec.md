# storybook-build-gates Specification

## Purpose

Defines the machine checks and records that keep a long component build trustworthy: completion checks, a short resume brief, and a component queue that never loses hand-written records.

## Requirements

### Requirement: Completion gate audit

`design-system-to-storybook` SHALL provide a script that checks components marked `done` in the component queue and reports, per component, missing state coverage, states that are neither evidenced nor confirmed, a missing or unreadable parity report where Figma or image evidence exists, open strict parity findings, unfinished dependencies, a missing component document, a missing story, a component without a generated docs page, and a missing implementation-map entry. With `--strict` the script SHALL exit with code 1 when any issue exists.

A docs page is proven by an `autodocs` tag on the story or for the whole Storybook, or by an `.mdx` file beside the story that belongs to it. When the implementation map records a `Component docs convention`, the audit SHALL report a warning instead of an issue.

An implementation-map entry is a heading, or a name-column cell of a table, that starts with the component name. Mentions in other columns or in the Design Parity table SHALL NOT count.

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

#### Scenario: Story belongs to a neighbour

- **WHEN** a `done` component has no usable Story target and its folder holds only the story of another component
- **THEN** the audit reports `story-missing` for it

#### Scenario: Component names differ only in parentheses

- **WHEN** `chip (filter)` and `chip (input)` are both `done` and only `chip (filter)` has state coverage
- **THEN** the audit reports `state-coverage-missing` for `chip (input)` only

#### Scenario: Component checked before it is marked done

- **WHEN** the audit runs with `--component` for a component that is still `in-progress`
- **THEN** the audit checks that component only

---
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

---
### Requirement: Components that need each other do not stop the queue

When two or more queued components depend on each other, directly or through other components, the resume brief and the completion audit SHALL let the component that comes first in the queue proceed without waiting for the later one. Every other unfinished dependency SHALL still block.

#### Scenario: Two components depend on each other

- **WHEN** `icon` and `button` depend on each other, both are `queued`, and `icon` comes first
- **THEN** the brief selects `icon` and marks `button` as a dependency that needs this component in turn
- **AND** the audit reports no `dependency-unfinished` for `icon` while `button` is unfinished

#### Scenario: Component downstream of a cycle

- **WHEN** a component outside the cycle depends on an unfinished component inside it
- **THEN** the brief does not select that component

---
### Requirement: Confirmed dependencies win

The component queue SHALL have a `Depends on (confirmed)` column for corrections. A value there, including `none` with or without a reason, SHALL replace the inferred dependencies in the planner's order, batches, and cycle detection, in the resume brief, and in the audit, and SHALL survive every queue rewrite.

#### Scenario: Planner guessed a dependency wrongly

- **WHEN** a queue row holds `none (planner misread the spec)` in `Depends on (confirmed)` and the planner runs again
- **THEN** the row keeps that text, its inferred dependency is gone, and the build order no longer waits for it

---
### Requirement: Queue tables are read in full

The planner, the resume brief, and the audit SHALL read every row of a queue table whose columns match the first table of its section, including rows below a blank line, a paragraph, or a repeated header. The brief and the audit SHALL print how many table rows they did not read.

#### Scenario: Rows are added below a paragraph

- **WHEN** a `done` row stands below a paragraph that follows the component queue table
- **THEN** the audit checks that component

#### Scenario: Table has other columns

- **WHEN** a second table with other columns stands in the component queue section
- **THEN** the audit and the brief print the section name and the number of rows they did not read

---
### Requirement: Queue rewrite preserves records

Rewriting the component queue SHALL keep the state coverage section, values filled into the Context list, sections the planner does not generate, and rows of components that are not in the current plan. Running the planner twice in a row SHALL produce the same queue.

#### Scenario: Planner runs again after state coverage was confirmed

- **WHEN** the queue holds a `State Coverage` section and the planner runs with `--write --queue`
- **THEN** the rewritten queue holds the same state coverage rows

#### Scenario: Component is no longer in the plan

- **WHEN** the queue holds a `done` row for a component that the inventory no longer lists as implementable
- **THEN** the rewritten queue still holds that row with status `done`

---
### Requirement: Summary output when writing files

The source trace and planning scripts SHALL print a summary instead of the full report when `--write` is given, and SHALL print the full report when `--full` is also given. Output without `--write` and output with `--json` SHALL stay unchanged.

#### Scenario: Plan is written to disk

- **WHEN** the planner runs with `--write --queue`
- **THEN** standard output names the written files, the totals, and the next step, and does not contain the build order table
