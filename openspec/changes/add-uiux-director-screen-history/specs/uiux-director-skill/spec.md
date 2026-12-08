## ADDED Requirements

### Requirement: Screen history

After `build`, `fix`, or `feature-change` changes a screen, and once the result has been rendered, looked at, and corrected, the skill SHALL keep one screenshot of each changed screen in the target project's `product-design/history/` by running the `add` command of `scripts/screen-history.mjs`. It SHALL take the screenshot in the state where the change shows, including a state that needs an interaction to reach; when one change shows in several states of a screen, it SHALL keep the state the screen opens in and at most one other. It SHALL name the screen, the state, and the feature as `EXPERIENCE_MAP.md` names them, without what a cell adds in parentheses, with `default` for the state a screen opens in. In `review` it SHALL keep one screenshot of each core-task screen it rendered, in its default state.

Before changing a screen that already exists, the skill SHALL list that screen's snapshots; when none exists for the state it is about to change and the screen can be rendered, it SHALL keep a screenshot of the screen as it is, with the mode `baseline`. It SHALL keep at most six screenshots for one request, core-task screens first. It SHALL render a screen at the pixel size of that screen's earlier snapshots, or at the target viewport from the brief for a first one (when the brief gives a range or no height: the size of the project's other snapshots, and otherwise 390 by 844 for a phone screen and 1440 by 900 for a desktop one), with sample or test data, and SHALL keep no screenshot of a screen that shows real customer data. When a screen cannot be rendered it SHALL keep none and SHALL NOT draw or simulate one.

The Change cell SHALL be one sentence, in the document language, saying what a viewer sees on this screenshot that differs from the one before it. The reason for the change SHALL stay in `DECISION_LOG.md` and SHALL NOT be copied into the index.

The first time a screenshot is kept in a project, the reply SHALL say in one sentence where the screenshots are kept and that the person can decline. When the person declines, the skill SHALL write the line `Screen history: declined <YYYY-MM-DD>` among the header lines of `DECISION_LOG.md`, SHALL keep no further screenshot and SHALL NOT run the script's `list` or `add` for that purpose, SHALL NOT ask again, and SHALL leave the screenshots already kept unless asked to delete them. Declining SHALL resolve no mode and SHALL append no `DECISION_LOG.md` entry; the reply SHALL say that no more are kept and how many stay.

The skill SHALL NOT read `product-design/history/INDEX.md` before UI work. It SHALL read the history through the script's `list` command, and only when someone asks how a screen or a feature came to look the way it does.

#### Scenario: A build on an existing screen keeps the screen before and after

- **WHEN** `build` changes a screen that already exists, can be rendered, and has no snapshot in the index
- **THEN** `product-design/history/` holds a `baseline` screenshot taken before the change and a `build` screenshot taken after the self-check, the index holds one row for each, and the reply says once where the screenshots are kept and that the person can decline

#### Scenario: A change behind an interaction

- **WHEN** `build` changes the content of a bottom sheet that opens from a button
- **THEN** the screenshot is taken with the sheet open, and its row names the sheet's state and not `default`

#### Scenario: The project declined

- **WHEN** the person answers that screenshots are not to be kept
- **THEN** `DECISION_LOG.md` holds the line `Screen history: declined` with the date, later requests keep no screenshot and add no row, the question is not asked again, and the screenshots kept before stay in place

#### Scenario: The screen cannot be rendered

- **WHEN** `build` changes a screen in a project the host cannot run
- **THEN** no screenshot is kept, no row is added, and the reply says that the screen could not be rendered

#### Scenario: A review keeps the core-task screens

- **WHEN** `review` renders the screens of the core tasks
- **THEN** each of those screens has one `review` snapshot in its default state, and a screen whose image equals its newest snapshot gains no row

#### Scenario: A build does not read the index

- **WHEN** `build` runs in a project whose index holds 40 rows
- **THEN** the session reads the index only through `list` filtered to the screen it is about to change

### Requirement: Screen history script

The skill SHALL ship `scripts/screen-history.mjs`, runnable with Node and no installation or network access, which writes only inside the target project's `product-design/history/` and never rewrites or deletes a row or a file there.

`add` SHALL take a project root, a screen name, a PNG file, and a change sentence, with an optional state (`default` when absent), feature, mode (one of the seven modes, `baseline`, or `rebuilt`; `build` when absent), folder name, date, and commit. It SHALL copy the image to `history/<folder>/<YYYY-MM-DD>-<n>.png`, where the folder is the one the screen's earlier rows use and `<n>` counts that folder's files of that date from 1, and SHALL append one row to `history/INDEX.md` holding the date, screen, state, feature, mode, change sentence, the image's pixel size, the commit, and the file path relative to `history/`. The commit SHALL be the project's short HEAD, followed by `+` when files outside `product-design/` have uncommitted changes, or `—` when the project is not a git repository. It SHALL create the index when it does not exist and report that this was the first snapshot. `<n>` SHALL be one more than the highest number that a file of that folder and date or a row of the index already holds. After each stored image it SHALL report the number of snapshots, the number of screens, and the total bytes, and SHALL report an image larger than 1,500,000 bytes. When the index is created and the document language is Traditional or Simplified Chinese, its headings SHALL carry their translation in that script; in any other language they SHALL be in English alone.

When the image is byte for byte the newest snapshot of the same screen and state, `add` SHALL store nothing, append nothing, and report `unchanged`. When its pixel size differs from that snapshot's, `add` SHALL store nothing, append nothing, and report `size-mismatch` with both sizes, unless `--resized` is given, in which case it SHALL store the image and report the earlier size. When `DECISION_LOG.md` holds a line starting `Screen history: declined`, `add` SHALL store nothing, append nothing, and report `declined`. `add` SHALL exit with code 1 and write nothing when the file is not a PNG, when the screen, the image, or the change sentence is missing, when the folder name is not lowercase letters and digits joined by single hyphens, when the folder that the screen's earlier rows name is not such a name, when the mode or the date is not valid, or when the project has no `product-design/` folder.

`list` SHALL print the rows oldest first, rows of one date in the order they were written, limited to one screen with `--screen` or one feature with `--feature`, as text or as JSON with `--json`. `check` SHALL report each row whose file does not exist, each PNG under `history/` at any depth that no row names, and the totals, and SHALL exit with code 1 when it reports a problem.

#### Scenario: The first snapshot creates the index

- **WHEN** `add` runs in a project whose `product-design/` holds no `history/` folder
- **THEN** the image is stored under `history/`, `history/INDEX.md` exists with one row, and the output reports the first snapshot

#### Scenario: An identical image is not stored twice

- **WHEN** `add` runs with an image that is byte for byte the newest snapshot of the same screen and state
- **THEN** no file is written, the index is unchanged, the output reports `unchanged`, and the exit code is 0

#### Scenario: A declined project keeps nothing

- **WHEN** `add` runs in a project whose `DECISION_LOG.md` holds `Screen history: declined 2026-12-08`
- **THEN** no file is written, the output reports `declined`, and the exit code is 0

#### Scenario: A file that is not a PNG

- **WHEN** `add` is given a JPEG file
- **THEN** nothing is written, the error names the file, and the exit code is 1

#### Scenario: The history of one feature

- **WHEN** `list --feature "到價提醒"` runs on an index that holds rows for three features
- **THEN** only the rows of that feature are printed, oldest first

#### Scenario: A row without its file

- **WHEN** `check` runs on a project where one row's file was deleted
- **THEN** the output names that row's file as missing and the exit code is 1

##### Example: what add reports

| State of the project | Image | Reported | Rows after |
| --- | --- | --- | --- |
| No `history/` folder | 390×844 PNG | `kept`, `first`, 1 snapshot of 1 screen | 1 |
| One row for the same screen and state, same bytes | the same PNG | `unchanged` | 1 |
| One row for the same screen and state, 390×844 | a different 780×1688 PNG | `size-mismatch` naming 390×844 | 1 |
| One row for the same screen and state, 390×844 | a different 780×1688 PNG with `--resized` | `kept`, `size-changed` naming 390×844 | 2 |
| One row for the same screen, state `default` | the same PNG with `--state "sheet open"` | `kept` (another state is another timeline) | 2 |
| `Screen history: declined 2026-12-08` in the log | any PNG | `declined` | unchanged |
| Any | a PNG of 1,600,000 bytes | `kept`, `large` | one more |
