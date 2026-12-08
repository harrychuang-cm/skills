## ADDED Requirements

### Requirement: Story mode

In `story` mode the skill SHALL tell how one screen or one feature came to look the way it does, as a page of slides to present from, SHALL NOT modify UI source or the five core documents, apart from the Team row of the person in the conversation, and SHALL append no entry to `DECISION_LOG.md`; it SHALL write only inside the target project's `product-design/stories/`, except for that row and for snapshots it rebuilds into `product-design/history/` after the person agreed. It SHALL name the subject as `EXPERIENCE_MAP.md` names the feature or the screen, and SHALL ask one question naming the two closest when the request fits neither.

The skill SHALL draft the story with the `draft` command of `scripts/story.mjs`, fill the story file, build the page with the `build` command, and, when the host can render a page, look at the title slide, the step with the longest text, and the last slide before handing it over. Every `why` SHALL be taken from the `DECISION_LOG.md` entry of the step's date and mode that names its screen, shortened to one or two plain sentences without token names, file names, check IDs, or a convention ID without its words; when no entry gives a reason, `why` SHALL stay empty and the skill SHALL NOT write a likely reason. `decidedBy` SHALL say who the entry names, and `status` SHALL say whether the document that holds the decision marks it confirmed today. The skill SHALL keep the order of the steps, SHALL leave out only a step whose two pictures a viewer could not tell apart, a `baseline` step in the middle of the story whose picture the next step of that screen and state shows as the one before, a `rebuilt` step whose picture it gave to the step of that date without one that tells the same change, or, in a story of more than twelve steps, the steps that matter least to it, SHALL say how many steps it left out, not counting those `baseline` and `rebuilt` steps, and SHALL NOT otherwise merge steps or add a step that has neither a snapshot nor a log entry. A step that `draft` made from a log entry alone SHALL get a headline written from that entry, and SHALL be left out when the entry did not change what the screen shows.

The reply SHALL give the page's path and how to open it, how to present from it, the number of steps, and the steps that have no reason or no picture, and SHALL make one offer in one sentence: the video, unless it was asked for, or rebuilding the earlier screens when steps before the first picture are told from the log.

When no snapshot of the subject is kept, the skill SHALL say so and since when the project keeps pictures, SHALL offer, as the reply's one question, a story told from the log alone or rebuilding the screens from the project's git history first, and SHALL write nothing before the answer. When snapshots of the subject are kept and the log names it on earlier dates, the skill SHALL tell those earlier steps from the log, each without a picture, SHALL say in the reply from which date pictures exist, and SHALL offer rebuilding those screens from git. In a project whose `DECISION_LOG.md` holds `Screen history: declined`, the skill SHALL NOT offer rebuilding and SHALL say that pictures can be rebuilt once keeping is turned on again. When rebuilding, it SHALL export each old commit to a temporary folder outside the project, SHALL NOT check an old commit out in the working folder, SHALL NOT install anything to make an old version run, SHALL NOT draw, simulate, or edit a picture, SHALL keep each rebuilt picture through `scripts/screen-history.mjs add` with the mode `rebuilt`, the entry's date, and the commit, and SHALL delete the temporary folder. It SHALL offer rebuilding only for dates for which git holds a commit, SHALL keep a rebuilt picture only when it shows its step's change, giving a date's picture to the date's last step in that state and keeping it under the feature that step's entry names, and SHALL then write each kept picture into its step of the story file and build the page again without drafting again.

When a video is asked for, the skill SHALL run the `video` command. When it answers that the browser or ffmpeg is missing, the skill SHALL say that no video was made and that the page is ready to present from, SHALL ask whether to install what is missing, and SHALL install nothing before a yes. It SHALL report what the script answered and SHALL say that the film itself was not watched.

#### Scenario: A screen's story from the kept snapshots

- **WHEN** a person asks to turn how the home screen changed into something to present, in a project whose history holds four snapshots of that screen and whose log holds an entry for each change
- **THEN** `product-design/stories/` holds a story file and a page of the same name, each step's reason says what its log entry says, the reply gives the page's path, how to present from it, and the number of steps, and no UI source file, core document, or log entry has changed

#### Scenario: A step the log gives no reason for

- **WHEN** a step's date has no log entry that says why the screen changed
- **THEN** the step's `why` is empty, its slide says that the log gives no reason, and the reply names that step

#### Scenario: No snapshot is kept of the subject

- **WHEN** a person asks for the story of a feature whose changes were all made before screenshots were kept
- **THEN** the skill says that no picture of it exists and from which date pictures are kept, and asks whether to tell it from the log alone or to rebuild the older screens from git first, and writes nothing before the answer

#### Scenario: Pictures start later than the log

- **WHEN** a person asks for the story of a screen whose history holds snapshots of one date only and whose log names the screen in three earlier entries
- **THEN** the story holds a step without a picture for each earlier entry that changed what the screen shows, each of those slides says that no picture was kept, the reply says from which date pictures exist, and its one offer is rebuilding the earlier screens from git

#### Scenario: Older screens are rebuilt from git

- **WHEN** the person chooses rebuilding, and the old versions of the project can be run with what is already installed
- **THEN** each rebuilt screen is kept in `product-design/history/` with the mode `rebuilt`, the date of its log entry, and its commit, the working folder's checkout is unchanged, and no temporary folder remains

#### Scenario: A video on a machine without ffmpeg

- **WHEN** a video is asked for and the `video` command answers `no-ffmpeg`
- **THEN** the reply says that no video was made and that the page is ready to present from, asks whether to install ffmpeg, and nothing is installed

### Requirement: Story script

The skill SHALL ship `scripts/story.mjs`, runnable with Node and no installation or network access, and `assets/story.template.html`. The script SHALL download and install nothing.

`draft` SHALL take a project root and either a feature name or a screen name, with an optional state and file name. It SHALL read the snapshots through the screen history index, oldest first, and SHALL write `product-design/stories/<YYYY-MM-DD>-<slug>.json` holding one step for each snapshot of the subject, each with the snapshot's date, mode, screen, state, image path, change sentence as its headline, commit, and the path of the previous snapshot of the same screen and state in the whole index, none for a `baseline`, with empty `why`, `decidedBy`, and `status`. For each entry of `DECISION_LOG.md` and of the files under `log/` that names the subject, and the state when one was given, and that no snapshot tells, it SHALL add a step without an image and with an empty headline, carrying the entry's date and the mode the entry starts with, in date order with the other steps. The snapshots of a date, other than `baseline` ones, tell every such entry of that date when the date has no more such entries than features with a picture, and otherwise only an entry that names the feature a snapshot was kept for, in that snapshot's mode when the entry states a mode and the snapshot is not a `rebuilt` one; a step made from another entry of that date SHALL stand after the date's pictures when the log holds its entry after one that the pictures tell, and before them otherwise. It SHALL take the entries in the order they were made: the files under `log/` before `DECISION_LOG.md`, and a file whose first entry is newer than its last from its end. It SHALL report how many steps have a picture and how many come from the log alone, SHALL name for each step without a picture the entry it was made from, and SHALL say from which date pictures start when steps from the log are older, telling the skill to offer rebuilding unless the log holds `Screen history: declined`. It SHALL mark a `baseline` step that is not the first step and whose picture a later step shows as its picture before, and a `rebuilt` step whose date also has a step without a picture. It SHALL print the steps and the entries of `DECISION_LOG.md` and of the files under `log/` that carry the steps' dates: for each date the entries that name the story's screen or feature, or every entry of that date, marked as such, when none names them. It SHALL give a second draft of the same name and date its own file. When the project has no screen history or no snapshot matches, it SHALL write nothing, SHALL say so, and SHALL report how many log entries name the subject and since when the project keeps snapshots; given `--log` and at least one such entry, it SHALL instead write a story of the steps made from those entries. It SHALL exit with code 1 when neither or both of the feature and the screen are given, when the file name is not lowercase letters and digits joined by hyphens, or when the project has no `product-design/` folder.

`build` SHALL take a project root and a story file, found from the current folder or from the project root, SHALL refuse a story file that is not in `product-design/stories/`, SHALL refuse a story file that is not valid, naming every problem and writing nothing, and SHALL otherwise write a page of the same name ending in `.html` next to the story file. A story file is valid when it holds a title, at least one step, and for each step a date, a headline, and a screen; when each image and each previous image it names exists inside `product-design/` and is a PNG; and when its theme, accent color, seconds, and closing lists, where given, are well formed. The page SHALL be one HTML file that loads nothing from the network and holds every picture, each once; it SHALL show a title slide, one slide for each step with the previous and the current picture, the headline, the reason, who decided, and the status, and a closing slide when the story file holds what stands now or what is still open; it SHALL say on the slide when a step has no reason or no picture, SHALL show a `rebuilt` step without a reason as a state and not as a change that lacks one, SHALL lay a step without a picture out as text alone, and SHALL keep a short quoted word of a headline on one line. It SHALL lay each slide out on a stage of 1920 by 1080 scaled to the window, SHALL move between slides with the keyboard and by itself when asked, and SHALL show a slide without motion and without key hints when the address ends in `#still-<n>`. Its own labels SHALL be in Traditional Chinese, Simplified Chinese, or English according to the story file's language. `build` SHALL report the number of slides and bytes, each step without a picture, each step without a reason other than a `baseline` step and a `rebuilt` step, an accent color whose contrast on the page's background is under 3:1 and was replaced by a neutral one, and a story of more than twelve steps.

`frames` SHALL take a page that `build` wrote and SHALL write one PNG of 1920 by 1080 for each slide, using a Chromium browser found through `--chrome`, the `CHROME_PATH` variable, the usual places of the platform, or the `PATH`. `video` SHALL write an MP4 of those pictures, each held for the story's seconds or for `--seconds`, using ffmpeg found through `--ffmpeg`, the `FFMPEG_PATH` variable, or the `PATH`; it SHALL blend each picture into the next when that ffmpeg has the `xfade` filter and SHALL join them without a blend, and say so, when it has not. `frames` SHALL remove the pictures of an earlier run in the same folder that the new run does not replace, and `video` SHALL ask ffmpeg for its filters before any slide is photographed. When the browser or ffmpeg is not found, or does not finish, the command SHALL say which, SHALL leave no partial video and no partial set of pictures, SHALL leave the video and the pictures of an earlier run as they were, and SHALL exit with code 2.

#### Scenario: A draft of one screen

- **WHEN** `draft --screen "自選股首頁"` runs on a history that holds three snapshots of that screen and one of another screen
- **THEN** the story file holds three steps, oldest first, the second and third naming the snapshot before them, and the output prints the log entries of the steps' dates that name the screen

#### Scenario: A draft without a history

- **WHEN** `draft` runs in a project whose `product-design/` holds no `history/INDEX.md`
- **THEN** no file is written, the output says that there is no screen history yet and how many log entries name the subject, and the exit code is 0

#### Scenario: A draft whose log is older than its pictures

- **WHEN** `draft` runs for a screen with three snapshots from 2026-12-04 on, in a project whose log names that screen in one entry of 2025-10-02 and one of 2026-11-21
- **THEN** the story file starts with two steps of those dates without an image and with an empty headline, followed by the three steps of the snapshots, and the output says that three steps have a picture, that two come from the log alone, and that pictures start on 2026-12-04

#### Scenario: A day whose pictures show one of its changes

- **WHEN** `draft` runs for a screen whose only snapshots were kept on 2026-12-08 for the feature 新增股票, in a project whose log names that screen in three entries of that date, the second of which names 新增股票
- **THEN** the story file holds a step without an image for the first entry, then the steps of the snapshots, then a step without an image for the third entry

#### Scenario: A rebuilt picture finds its entry

- **WHEN** `draft` runs for a screen that has a `rebuilt` snapshot of 2026-12-04 kept for the feature 股票名稱, in a project whose log names that screen and 股票名稱 in an entry of that date
- **THEN** the story file holds the step of that snapshot and no step without an image for that entry

#### Scenario: A draft from the log alone

- **WHEN** `draft` runs with `--log` for a screen that has no snapshot and that two log entries name
- **THEN** a story file with two steps without an image is written, and the output says that no picture of the subject is kept

#### Scenario: A page that holds its pictures

- **WHEN** `build` runs on a valid story file of three steps
- **THEN** a page of the same name exists next to it, it references no address on the network, it holds each picture once as embedded data, and the output reports the number of slides

#### Scenario: A story file that cannot be shown

- **WHEN** `build` runs on a story file whose second step names an image that does not exist
- **THEN** no page is written, the error names that step and that image, and the exit code is 1

#### Scenario: A step without a reason

- **WHEN** `build` runs on a story file in which one step other than the first has an empty `why`
- **THEN** the page is written, the output names that step as having no reason, and its slide says that the log gives none

#### Scenario: A video without ffmpeg

- **WHEN** `video` runs on a machine where no ffmpeg is found
- **THEN** no file is written, the output says that ffmpeg was not found and that the page is ready to present from, and the exit code is 2

#### Scenario: A film that fails halfway

- **WHEN** `video` runs for a page that already has a video next to it, and ffmpeg stops with an error after it began to write
- **THEN** the command answers `ffmpeg-failed` with what ffmpeg said and exits with code 2, the earlier video is unchanged, and no other file was added next to the page

#### Scenario: Pictures of a story that got shorter

- **WHEN** `frames` runs for a page of five slides whose folder holds seven pictures of an earlier run
- **THEN** the folder holds `slide-01.png` to `slide-05.png` of this run and no `slide-06.png` or `slide-07.png`

#### Scenario: An ffmpeg without the blend filter

- **WHEN** `video` runs with an ffmpeg that has no `xfade` filter
- **THEN** the MP4 is written with the pictures joined one after another, and the output says that the slides change without a blend

##### Example: what video and frames report

| Browser | ffmpeg | Command | Reported | Exit code |
| --- | --- | --- | --- | --- |
| found | found, with `xfade` | `video` on a page of 5 slides, 6 seconds each | `video`, 5 slides, 27.6 seconds | 0 |
| found | found, without `xfade` | `video --seconds 4` on a page of 5 slides | `video`, 5 slides, 20 seconds, and `cuts` | 0 |
| found | not found | `video` | `no-ffmpeg` | 2 |
| not found | not looked for | `frames` | `no-chrome` | 2 |
| found, fails on a slide | any | `frames` | `chrome-failed` naming the slide | 2 |
| found | found, fails | `video` | `ffmpeg-failed` with what ffmpeg said | 2 |
| found | not needed | `frames` on a page of 5 slides | `frames`, 5 pictures | 0 |

## MODIFIED Requirements

### Requirement: Mode resolution

The skill SHALL operate in exactly one of eight modes per request: `discover`, `build`, `review`, `fix`, `feature-change`, `designer-check`, `handoff`, and `story`. An explicit mode named by the user SHALL take precedence. When no mode is named, the skill SHALL resolve the mode from the request and the target project state as shown in the example table, and SHALL state the resolved mode in its first reply. A request that only enables the skill for a project SHALL be handled as a setup action that resolves no mode, and a design question that asks for no change SHALL be answered without resolving a mode. When the skill was not named, the target has no `product-design/PRODUCT_BRIEF.md`, and the request makes or changes a screen or adds, removes, or moves a feature, the first-touch offer SHALL come before mode resolution; after a recorded first-touch answer of `deferred`, or of `started` in a later session, such a request SHALL be done under the `build` or `feature-change` rules that need no recorded direction, and SHALL NOT start `discover`.

#### Scenario: Mode resolved from request and project state

- **WHEN** a request names no mode
- **THEN** the skill selects the mode from the request intent and the presence of `product-design/` documents and existing UI, and announces it

##### Example: default mode selection

| Request intent | `product-design/PRODUCT_BRIEF.md` | Existing UI in target | Resolved mode |
| --- | --- | --- | --- |
| Start or shape a product idea | absent | absent | `discover` |
| Look at or improve the current product | absent or present | present | `review` |
| Apply selected review findings | present | present | `fix` |
| Add, remove, or move a feature | absent or present | absent or present | `feature-change` |
| Make or change a screen | present with a confirmed direction | absent or present | `build` |
| Make or change a screen | absent | absent or present | `discover` before `build` |
| Change a recorded direction decision (density, color, type, navigation) | present with a confirmed direction | absent or present | `build`, as a direction change (Authority) |
| Prepare or record a check with the team's designer, or hand the product over to the designer | absent or present | absent or present | `designer-check` |
| Brief or hand the product over to a new product manager, engineer, or other team member | present | absent or present | `handoff` |
| Present, show, or film how a screen or a feature came to look the way it does | absent or present | present | `story` |
| Ask why or how something is designed, with no change requested | absent or present | absent or present | none: answered directly |
| State a fact or a constraint, with no change requested | absent or present | absent or present | none: recorded directly |

#### Scenario: Enabling the skill resolves no mode

- **WHEN** a user says 「在這個專案啟用 uiux-director」 in a project without `product-design/`
- **THEN** the skill writes the setup block, names no mode, and asks no interview question

#### Scenario: Deferred project builds without discover

- **WHEN** a product manager asks for a settings page without naming the skill in a project that has no brief and whose managed block reads `Status: deferred 2026-12-03`
- **THEN** the page is made following the target's existing tokens and components and the baseline rules, no `product-design/` document is written, and `discover` does not start

#### Scenario: A handoff without documents

- **WHEN** a person asks to hand the product over to a new engineer in a project that has no `product-design/PRODUCT_BRIEF.md`
- **THEN** the skill says there are no design documents to hand over yet and offers `review` when the project has UI, or `discover` when it has none

#### Scenario: A request to present how a feature evolved

- **WHEN** a person asks to turn how the price alert feature changed into something they can present to the team
- **THEN** the skill resolves `story`, names it in the first sentence of the reply, and changes no UI source file

### Requirement: Reading list by mode

The skill SHALL hold `references/reading-list.md`, which names the sections of the skill's reference files that each kind of request needs, each section written as `<file> › <Heading>`. It SHALL hold one list of the sections every mode needs, one list for each of `build`, `review`, `fix`, `feature-change`, `designer-check`, `handoff`, and `story`, three lists for `discover` (the interview and research, the direction, and the experience map), and one list each for a design question, routed work, the first-touch question, and enabling the skill for a project. Each list SHALL state a limit in characters and SHALL name the cases in which a further section or list is needed. The `build` list together with the sections every mode needs SHALL NOT exceed 90,000 characters. Every `##` section of every reference file, other than a `When To Read` section, SHALL be named by at least one list or case, either as a whole or through each of its `###` sections.

The skill SHALL ship `scripts/reading-list.mjs`, runnable with Node and no installation or network access, which reads only the skill's own folder and writes no file. Given the name of a list, it SHALL print the text of every section that list names, unchanged and each section once, each preceded by a line that gives its file and heading; for a mode's list it SHALL print the sections every mode needs first. Before the sections it SHALL print the number of sections and characters, a statement that the output is all the reference text the request needs, the `--after` value that a later list in the same session uses, and each case with the command that prints what the case needs, naming only the sections that the output and the `--after` lists do not already hold, and leaving out a case with none left. With `--after` and one or more list names it SHALL omit the sections those lists print and name them instead; where a section it prints holds one of them, it SHALL print that section with one line in place of the part already printed. With `--section` it SHALL print only the named sections. With `--sizes` it SHALL print, for each list, its number of sections, its characters, the characters of the whole files those sections come from, and its limit. It SHALL exit with code 1 and print nothing to standard output when the list name is unknown, a named section does not exist, or no argument is given.

After a mode is resolved, the skill SHALL run the script once for that mode and SHALL NOT also open the reference files its output was drawn from. It SHALL load a further section only when one of the listed cases arises or a step of `SKILL.md` names a section the output does not hold. When the host cannot run the script, the skill SHALL read the sections the reading list names for the mode.

The consistency test SHALL fail when a list names a section that does not exist, when a list exceeds its limit, or when a section of a reference file is named by no list and no case.

#### Scenario: A build prints only what a build needs

- **WHEN** `node scripts/reading-list.mjs build` runs in the skill's folder
- **THEN** the output holds the text of `build-rules.md › The Reply` and of `visual-craft.md › The Craft Checklist`, does not hold the text of `design-direction.md › Candidate Directions And The Comparison Page` or `proactive-use.md › First Touch`, and reports at most 90,000 characters

#### Scenario: A second mode in the same session

- **WHEN** `node scripts/reading-list.mjs fix --after build` runs
- **THEN** no section that `build` prints is printed again, the output names the omitted sections, the sections only `fix` needs are printed, and the output gives `--after build,fix` as the value a later list uses

#### Scenario: A case loads one section

- **WHEN** a `build` request needs a token whose value has to change, and the session runs `node scripts/reading-list.mjs --section "md3-token-method.md › Changing Tokens While Building"`
- **THEN** the output is that section's text and nothing else from `md3-token-method.md`

#### Scenario: An unknown list

- **WHEN** `node scripts/reading-list.mjs polish` runs
- **THEN** nothing is printed to standard output, the error names the lists that exist, and the exit code is 1

#### Scenario: A list that grows past its limit fails the test

- **WHEN** a section is added to the `build` list so that the list holds more characters than its stated limit
- **THEN** the consistency test fails and its message names the list, its size, and its limit

#### Scenario: A new section must be placed

- **WHEN** a `##` section is added to a reference file and no list or case in `references/reading-list.md` names it
- **THEN** the consistency test fails and its message names the file and the heading

#### Scenario: The host cannot run the script

- **WHEN** `build` is resolved on a host that cannot run Node
- **THEN** the session reads the sections that `references/reading-list.md` names for `build` and for every mode, and the request is carried out as usual

##### Example: what each command prints

| Command | Sections printed |
| --- | --- |
| `reading-list.mjs build` | Those of Every Mode, then those of `build` |
| `reading-list.mjs fix --after build` | Those of `fix` that neither Every Mode nor `build` names |
| `reading-list.mjs question` | Those of `question` only |
| `reading-list.mjs --section "roles.md › Handoff"` | That one section |
| `reading-list.mjs polish` | None; exit code 1 |

#### Scenario: A story prints the story rules and not the build rules

- **WHEN** `node scripts/reading-list.mjs story` runs in the skill's folder
- **THEN** the output holds the text of `story.md › Making A Story` and of `screen-history.md › Reading The History`, does not hold the text of `build-rules.md › The Reply` or `visual-craft.md › The Craft Checklist`, and names `story.md › Without Snapshots` and `story.md › The Video` as cases

