## ADDED Requirements

### Requirement: Story film

The skill SHALL ship `references/story-film.md`, `scripts/story-film.mjs`, runnable with Node 22 or later and no installation or network access, and `assets/story-film.template.html`, and every film it makes SHALL follow one format: a stage of 1920 by 1080 in the product's look; an opening that names the product, says in one line what the film shows, and introduces the person who decides, the AI, and uiux-director, each with its mark; one chapter for each stage of the work, starting on a bar line and named at the top left; the conversation on the left, where each decision is a bubble with its kind and time, each thing the AI did one quiet line, and each thing uiux-director wrote a card with its status that turns when a later decision confirms it; a canvas on the right that holds only the product's own pictures and moves them by what changed (a grid whose changed tiles flip, a numbered ring around what a decision points at, a wipe from one picture to the next, the earlier picture shrinking into a corner marked as before, one picture for each beat of a state switched back and forth, a page scrolling in a browser frame, a recording of the product running); the count of the decision log at the top right, rolling to the real entry number on each beat that records one, with a waiting tag that flies into it when the AI chose something nobody confirmed; the day's clock along the bottom; the totals counted from the documents; and a closing card. Every cue SHALL fall on the film's beat.

The skill SHALL make a film from a story whose page it built: draft the film file with the `draft` command, write it, build its page with the `build` command, photograph the start of each chapter and its busiest beat with the `stills` command and look at them, correct the film file and build again once, then render it with the `render` command. Each decision SHALL say what the person decided, in their words from the conversation when it holds them and otherwise from the log entry's Change; the skill MAY shorten and clarify those words with the time and the meaning unchanged, SHALL NOT give a decision a reason the log does not hold, and, when it reworded any decision, SHALL set `wording` to `edited` and SHALL write a `disclosure` sentence that the film shows at its opening and its closing. Each record SHALL name the real entry numbers of the log, and each picture SHALL be a file under `product-design/` that the project keeps or that `clip` recorded, shown whole or cropped, never drawn, generated, or retouched. Music SHALL come only from a file the person gives; the skill SHALL NOT download, generate, or choose music.

`draft` SHALL take a project root and a story file and SHALL write `<story>.film.json` next to it, giving a second draft its own file, with one chapter for each step holding the step's headline as a decision, its picture before wiped into its picture, and its reason and status as a note; the totals of log entries, conventions in use, and open questions counted from the documents; the story's style, or the style found in the project; and the person who decides as the designer when the log's `Designer:` line names one, otherwise the PM. `build` SHALL refuse a film file that is not in `product-design/stories/` or that fails its check, naming every problem and writing nothing; the check SHALL require one action on each beat, a known transition, pictures that exist inside `product-design/` and are PNG or JPEG, crops and marks as parts of a picture, a clip folder that holds `clip.json`, times written as HH:MM, and a disclosure when the wording is edited. `build` SHALL time the film on its `bpm`, 120 when it names none, starting each chapter on a bar line, SHALL write `<story>.film.html` that links its pictures and draws any moment of the film from the time alone, and SHALL report its length, the start of each chapter, a clock that would run backwards, a film longer than 150 seconds, and each color of the style it did not use as given. `stills` SHALL photograph the moments asked for. `render` SHALL photograph every frame at 30 frames a second and SHALL join them into an MP4 of H.264 with ffmpeg found through `--ffmpeg`, `FFMPEG_PATH`, or the `PATH`, or else with Blender found through `--blender`, `BLENDER_PATH`, the usual places, or the `PATH`; with music it SHALL fade the music out over the last two seconds of the film, or of the music when a WAV file says it is shorter, and SHALL report the silent seconds. `clip` SHALL record only an address on this machine (`localhost`, `127.0.0.1`, or a file), at most 30 frames a second, with a drag when one is given, and SHALL write the frames and `clip.json` to the folder named. Each command that drives a browser SHALL start its own headless browser with its own profile and port and SHALL close it and remove the profile. When the browser is not found, when Node has no WebSocket, or when no encoder is found, the command SHALL say so and SHALL exit with code 2; without an encoder `render` SHALL keep the frames in a folder next to the film's path; a browser or an encoder that fails SHALL be reported with what it said, and no partial film SHALL be left.

#### Scenario: A film drafted from a story

- **WHEN** `draft` runs on a story of two steps in a project whose log holds three entries, two conventions in use, one in the retired section, and one open question
- **THEN** the film file holds two chapters, the second wiping the first step's picture into its own, and its totals are 3, 2, and 1

#### Scenario: Reworded decisions without a disclosure

- **WHEN** a film file sets `wording` to `edited` and leaves `disclosure` empty
- **THEN** `build` names that problem, exits with code 1, and writes no page

#### Scenario: A picture's time does not move the clock

- **WHEN** a decision at 10:00 is followed by a picture stamped 09:00 and an AI line at 10:05
- **THEN** the clock goes from 10:00 to 10:05, the picture carries 09:00 on its stamp, and `build` reports no backward clock

#### Scenario: A film rendered without ffmpeg

- **WHEN** `render` runs on a machine with a browser and Blender and without ffmpeg
- **THEN** the MP4 is joined by Blender and the answer names Blender as the encoder

#### Scenario: Music shorter than the film

- **WHEN** `render` is given a WAV file of 90 seconds for a film of 102 seconds
- **THEN** the music fades out over its last two seconds, and the answer says that the last 12.1 seconds are silent

#### Scenario: A clip of a page on another machine

- **WHEN** `clip` is given an address that is not on this machine
- **THEN** it records nothing and says that a clip is taken of the product running here

### Requirement: The project's look

A story page and a film SHALL be dressed in the target product's own look. Their files SHALL hold a `style` with the roles `background`, `surface`, `text`, `muted`, `accent`, `attention`, `waiting`, `font`, `display`, `mono`, and `fonts`. The `draft` command of `scripts/story.mjs` SHALL fill `style` from the project and SHALL print where each value was found, and the `style` command SHALL print the same, with the other candidates for each role and the colors used most, without writing a file. The script SHALL take each value from the strongest evidence that gives one, in this order: `DESIGN_DIRECTION.md` (its key colors, the light column of its color roles, its font stacks, and its font files); the background, color, and typeface of the page itself and the custom properties whose names say their role; named constants in the code; and typefaces used without a name; within one kind, the value found in more places. It SHALL skip folders of installed, built, or hidden files and `product-design/`.

Before handing over a story or a film, the skill SHALL check its `style` against a kept picture of the product: the background and the text SHALL be the colors that picture shows most, the accent the product's own action or brand color and not the color of one object or place in it, and the faces those its words are set in; the skill SHALL correct a wrong value by hand, SHALL prefer a value the person names, and SHALL NOT write the style into a design document. When building, the text color SHALL reach a contrast of 4.5:1 on the background and a mark 3:1; a text color under it SHALL give way to one that reaches it, and a faint mark SHALL be moved toward the text in the same hue until it reaches it; the build SHALL report each value it did not use as given and what it used, and the reply SHALL say so in plain words. A background SHALL set the page's theme by its lightness. Typefaces SHALL be only those the project already names or ships; font files SHALL be put inside the page, and no font service link, downloaded face, or face the project does not use SHALL be added. Chinese faces SHALL be put before a stack's generic family. The story's and the film's words SHALL be in the document language, with the names the product shows written as the product writes them and the conventions' wording rows followed. When the project gives no color or face, the page SHALL keep its own look and the reply SHALL say so.

#### Scenario: The direction decides first

- **WHEN** a project's `DESIGN_DIRECTION.md` gives a primary key color and its stylesheet gives another color to a custom property named primary
- **THEN** the style's accent is the direction's primary, and the report names `product-design/DESIGN_DIRECTION.md` as its source

#### Scenario: A faint brand color

- **WHEN** a style's accent is a yellow with a contrast of 1.5:1 on its light background
- **THEN** the page uses a deeper yellow of the same hue that reaches 3:1, and `build` names both colors

#### Scenario: A project with no look to find

- **WHEN** a project's code names no color and no typeface
- **THEN** the story file's `style` is empty, the page keeps its own look, and the reply says that the project names no color or face

## MODIFIED Requirements

### Requirement: Story mode

In `story` mode the skill SHALL tell how one screen or one feature came to look the way it does, as a page of slides to present from and, when asked, a film, both in the product's own colors, typefaces, and words, SHALL NOT modify UI source or the five core documents, apart from the Team row of the person in the conversation, and SHALL append no entry to `DECISION_LOG.md`; it SHALL write only inside the target project's `product-design/stories/`, except for that row and for snapshots it rebuilds into `product-design/history/` after the person agreed. It SHALL name the subject as `EXPERIENCE_MAP.md` names the feature or the screen, and SHALL ask one question naming the two closest when the request fits neither.

The skill SHALL draft the story with the `draft` command of `scripts/story.mjs`, fill the story file, build the page with the `build` command, and, when the host can render a page, look at the title slide, the step with the longest text, and the last slide before handing it over. Every `why` SHALL be taken from the `DECISION_LOG.md` entry of the step's date and mode that names its screen, shortened to one or two plain sentences without token names, file names, check IDs, or a convention ID without its words; when no entry gives a reason, `why` SHALL stay empty and the skill SHALL NOT write a likely reason. `decidedBy` SHALL say who the entry names, and `status` SHALL say whether the document that holds the decision marks it confirmed today. The skill SHALL keep the order of the steps, SHALL leave out only a step whose two pictures a viewer could not tell apart, a `baseline` step in the middle of the story whose picture the next step of that screen and state shows as the one before, a `rebuilt` step whose picture it gave to the step of that date without one that tells the same change, or, in a story of more than twelve steps, the steps that matter least to it, SHALL say how many steps it left out, not counting those `baseline` and `rebuilt` steps, and SHALL NOT otherwise merge steps or add a step that has neither a snapshot nor a log entry. A step that `draft` made from a log entry alone SHALL get a headline written from that entry, and SHALL be left out when the entry did not change what the screen shows.

The reply SHALL give the page's path and how to open it, how to present from it, the number of steps, and the steps that have no reason or no picture, and SHALL make one offer in one sentence: the video, unless it was asked for, or rebuilding the earlier screens when steps before the first picture are told from the log.

When no snapshot of the subject is kept, the skill SHALL say so and since when the project keeps pictures, SHALL offer, as the reply's one question, a story told from the log alone or rebuilding the screens from the project's git history first, and SHALL write nothing before the answer. When snapshots of the subject are kept and the log names it on earlier dates, the skill SHALL tell those earlier steps from the log, each without a picture, SHALL say in the reply from which date pictures exist, and SHALL offer rebuilding those screens from git. In a project whose `DECISION_LOG.md` holds `Screen history: declined`, the skill SHALL NOT offer rebuilding and SHALL say that pictures can be rebuilt once keeping is turned on again. When rebuilding, it SHALL export each old commit to a temporary folder outside the project, SHALL NOT check an old commit out in the working folder, SHALL NOT install anything to make an old version run, SHALL NOT draw, simulate, or edit a picture, SHALL keep each rebuilt picture through `scripts/screen-history.mjs add` with the mode `rebuilt`, the entry's date, and the commit, and SHALL delete the temporary folder. It SHALL offer rebuilding only for dates for which git holds a commit, SHALL keep a rebuilt picture only when it shows its step's change, giving a date's picture to the date's last step in that state and keeping it under the feature that step's entry names, and SHALL then write each kept picture into its step of the story file and build the page again without drafting again.

When a video is asked for, the skill SHALL make the story's film by the Story film requirement, and SHALL run the `video` command of `scripts/story.mjs` only when the person asks for the slides themselves as a video. When the script answers that the browser, or every encoder it can use, is missing, the skill SHALL say that no video was made and that the page is ready to present from, SHALL say where kept frames are, SHALL ask whether to install what is missing, and SHALL install nothing before a yes. It SHALL report what the script answered and the moments it looked at, and SHALL say that the film itself was not watched.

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

#### Scenario: A video is asked for

- **WHEN** a person asks for a video of a story whose page was built
- **THEN** `product-design/stories/` holds a film file, its page, and an MP4 of that film, and no video of the slides played one after another is made

#### Scenario: A video on a machine without an encoder

- **WHEN** a video is asked for and the `render` command answers `no-encoder`
- **THEN** the reply says that no video was made, where the frames were kept, and that the page is ready to present from, asks whether to install ffmpeg, and nothing is installed
