# Story

How a screen or a feature came to look the way it does, told to people who were not in the conversations: one page of slides to present from, and a video of that page when one is asked for. Each slide is one step: the screen before and after, what a viewer sees changed, why, and who decided. The pictures come from `product-design/history/` ([screen-history.md](screen-history.md)) and the reasons from `DECISION_LOG.md`; a story adds nothing to either. The script `scripts/story.mjs` gathers both, builds the page, and photographs and films it.

`story` changes no UI source files and no design document. It writes only to `product-design/stories/`, and appends no `DECISION_LOG.md` entry, because a story decides nothing.

## When To Read

| Moment | Read |
| --- | --- |
| Someone asks to present, show, or film how a screen or a feature evolved (迭代, 演變, 演化, "how did this screen get here", for a talk or a team review) | Making A Story |
| No snapshot of it is kept, or the snapshots start later than the feature did | Without Snapshots |
| A video is asked for, or offered and accepted | The Video |

## Making A Story

1. **What it is about.** One feature, named as `EXPERIENCE_MAP.md` › Feature Registry names it, or one screen, named as Screens And States names it. A request that fits neither is asked one question that names the two closest. A feature's story follows it across every screen it touched; a screen's story follows that screen whatever feature changed it.
2. **Draft.**

   ```
   node <this skill's folder>/scripts/story.mjs draft <project root> --feature "<feature>"
   ```

   or `--screen "<screen>"`, with `--state "<state>"` for one state only and `--name <slug>` for the file name. It writes `product-design/stories/<YYYY-MM-DD>-<slug>.json` with one step per kept snapshot, oldest first, each with the snapshot before it, and prints the log entries of the steps' dates. When it answers `no screen history yet` or `no snapshot matches`, go to Without Snapshots.
3. **Write it.** Fill the story file by Writing The Story below.
4. **Build.**

   ```
   node <this skill's folder>/scripts/story.mjs build <project root> <the story file>
   ```

   The page is written next to the story file with the same name and `.html`, every picture inside it, so that the one file can be sent or opened without the project. A `no-reason`, `no-picture`, `accent`, or `long` line says what the page shows in its place; fix the story file and build again only when the line names a mistake.
5. **Look at it.** When the host can render a page, open the title slide, the step with the longest text, and the last slide (the address ends in `#1`, `#<n>`) at 1920 by 1080 and look: nothing cut off, the pictures sharp, the words readable from the back of a room. Correct the story file and build again, once. When it cannot be rendered, say that the page was not looked at.
6. **Hand it over.** In the reply: the page's path and how to open it (in a browser; `open <path>` on macOS), how to present from it (← → to move, F for full screen, P to play), how many steps it has, and which steps have no reason or no picture. Then offer the video in one sentence, unless it was asked for (The Video).

A story is rebuilt, not edited by hand: change the story file and run `build` again. A later story of the same subject is a new file with its own date; earlier ones stay.

### Writing The Story

Nothing in a story is invented. Every sentence is taken from the documents, shortened and put in plain words.

- **`why`.** From the log entry of the step's date and mode that names its screen, among the entries `draft` printed: one or two sentences a person outside the team understands. No token names, file names, check IDs, or convention IDs without their words (「照『按鈕用動詞開頭』的慣例」, not 「照 WORD-1」). When no entry gives a reason, leave it empty: the slide then says that the log gives none. Never write a likely reason.
- **`decidedBy`.** Who the entry names as confirming, as it says it (「PM（對話中）」, 「設計師 Amy」). When the entry says the agent chose and nobody has looked yet, say that (「AI 選的，還沒有人確認」).
- **`status`.** `confirmed` or `unconfirmed`, as the document that holds the decision says today, not as it was on the step's date. Empty when the documents do not say.
- **`headline`.** What a viewer sees on this picture that the one before did not show, in at most 24 characters of Chinese or 60 of English. `draft` fills it from the snapshot's Change sentence; shorten it, and never widen it to something the picture does not show.
- **Steps.** Keep the order. Leave out a step whose two pictures a viewer could not tell apart from a seat in the room, and when `build` answers `long`, the steps that matter least to the story, until about twelve remain; say in the reply how many were left out. Never merge two steps into one, and never add a step that has no snapshot unless the log holds its entry: such a step has no `image`, and its slide says that no picture was kept.
- **The first step.** A `baseline` or `rebuilt` step that opens the story is where it starts; its `why` says what the screen was for at that point, from the brief or the direction, or stays empty.
- **`title`, `product`, `subtitle`.** The feature or screen as the map names it; the product's name from `PRODUCT_BRIEF.md`; one sentence that says who uses this and for what, from the brief, and what the story shows.
- **`now`.** Up to four sentences on where it stands today, from `EXPERIENCE_MAP.md`: what is on the screen, and the counted steps of the core tasks it serves.
- **`open`.** The Open Questions rows that name this screen or feature, up to four, each in one plain sentence. This is what the audience can still change.
- **`accent` and `theme`.** `accent` is the product's primary color as it is used on a dark surface, from the Token Plan; leave it empty when the direction has none. `theme` stays `dark` unless the person says the room is bright or asks for a light page.
- **Language.** The story is written in the document language. The script sets the page's own labels from the `language` line of the story file.
- **Sample data.** A story shows only what the snapshots hold, which is sample data ([screen-history.md](screen-history.md) › Keeping A Snapshot). A story meant for people outside the company is still checked for names and numbers that should not leave it, and the reply says that it was.

## Without Snapshots

Snapshots are kept from the day this skill first changed a screen in the project. A feature older than that has decisions in the log and no pictures.

- **Say what is missing,** in one sentence: from which date pictures exist, and how many log entries about the subject are older.
- **Offer the two ways, as the reply's one question.** A story told from the log alone, whose older steps say that no picture was kept; or rebuilding the older screens from the project's git history first, which takes longer and works only where the old versions can still be run. Write nothing before the answer.
- **Rebuilding,** after a yes. For each older log entry that names the screen: find the last commit of that date (`git log -1 --format=%h --until="<date> 23:59"`), export it to a temporary folder outside the project (`git archive <commit> | tar -x -C <folder>`), run that copy with what the project already has installed, render the screen at the pixel size of the kept snapshots, and keep it with `screen-history.mjs add ... --mode rebuilt --date <the entry's date> --commit <commit>`. Then delete the temporary folder.
- **Limits.** Never check an old commit out in the working folder, never install anything to make an old version run, and never draw, simulate, or edit a picture. A commit that does not run, a state that can only be reached through an interaction the old version does not offer, and a date with no commit get no picture: the step stays, and says so. Rebuilt pictures show the screen as the code was on that date, which is not always what the team saw; the index marks them `rebuilt`, and the slide says so.

## The Video

```
node <this skill's folder>/scripts/story.mjs video <the story page>
```

writes an MP4 next to the page: each slide held for six seconds (`--seconds <n>` changes it, and `seconds` in the story file sets it for the page's own playback too) and blended into the next, 1920 by 1080. `frames <the story page>` writes one PNG of each slide instead, for a deck in Keynote, PowerPoint, or Google Slides.

- **What it needs.** A Chromium browser (Chrome, Edge, Brave) and `ffmpeg`, both already on the machine. The script looks for them and installs nothing.
- **`no-ffmpeg` or `no-chrome`.** No video was made. Say so, say that the page is ready to present from and that `frames` still works when only ffmpeg is missing, and ask whether to install what is missing, naming the command (`brew install ffmpeg` on macOS). Install nothing before a yes.
- **`cuts`.** This ffmpeg cannot blend: the slides change at once. Say so in one sentence.
- **Not watched.** The agent cannot watch a video. Report what the script answered (slides, seconds, size) and say that the film itself was not watched; the slides were looked at in step 5.
- **Size.** A video is larger than every other file in `product-design/`. Say where it is and that a team that keeps the folder in git may want to leave `.mp4` files out or use Git LFS.
