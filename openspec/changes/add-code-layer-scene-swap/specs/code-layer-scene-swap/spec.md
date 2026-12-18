## ADDED Requirements

### Requirement: Scene swap binding

The binding's `scene` key SHALL accept an optional `swap` object with `files` (an array of 1 to 20 glob patterns relative to the project root whose matches resolve inside the workspace root), optional `preview` (a path template relative to the project root containing `{object}`), optional `size` (`key`: a property name of the components file's entries; `width` and `height`: indexes into that property's numeric array) and optional `maxLines` (1 to 200, default 30). A `swap` object SHALL be invalid unless `scene` also has `components`, and SHALL be invalid in a binding that also has `tokens`. A binding without `scene.swap` SHALL behave as before.

#### Scenario: A swap binding is accepted

- **WHEN** a scene-only binding has `components` `{ "source": "models/manifest.json" }` and `swap` `{ "files": ["src/**/*.{ts,tsx}"], "preview": "previews/{object}.png", "size": { "key": "size", "width": 0, "height": 2 } }`
- **THEN** the binding loads and `maxLines` is 30

#### Scenario: A swap binding without components is refused

- **WHEN** `scene.swap` is present and `scene.components` is absent
- **THEN** the binding is invalid and the message names `scene.components`

#### Scenario: A binding with tokens cannot have swaps

- **WHEN** a binding has `tokens` and `scene.swap`
- **THEN** the binding is invalid and the message says that `scene.swap` is for a binding without tokens

### Requirement: Swap write engine

When the binding has no `tokens` and has `scene.swap`, the dev server SHALL start the scene write engine even without `scene.write`, and SHALL register the swap, preview, undo, skip and apply-report routes. The engine's writable set SHALL include the files that `scene.swap.files` matches when the engine starts, with the same realpath and device checks as the other writable files. A swap SHALL be journaled as a whole-file backup like an AI import, so that crash recovery and undo treat it the same way.

#### Scenario: A swap is undone byte for byte

- **WHEN** a swap changed `src/site/Landing.tsx` and the person undoes it
- **THEN** the file has its earlier bytes again and the undo stack is empty

#### Scenario: A file outside the swap files is not writable

- **WHEN** a swap names a file that `scene.swap.files` does not match
- **THEN** the request is refused and no file is written

### Requirement: Placement locator

Given a selected object's name and the story's `parameters.fileName`, `POST /scene/locate` SHALL resolve the story's module in the dev server's module graph, walk its imported modules breadth first (at most 200), and keep files inside the workspace root, outside `node_modules`, matched by `scene.swap.files`. It SHALL parse each kept file with the project's `typescript` package and report every string literal or no-substitution template literal whose text equals the object name, except literal types, property names, module specifiers, arguments of `import()` and `require()`, element access keys, `case` labels, operands of comparisons, and arguments of method calls (a call whose callee is a property or element access, such as `c.part('star')`), which name or look something up and place nothing. Each candidate SHALL carry the file, start and end offsets, line number, the line's text, the file's SHA-256, and the neighboring size number when the literal is followed in its array literal by a numeric literal, when its object literal has a numeric `scale` property, or when its JSX element has a numeric `scale` attribute. Without the `typescript` package the locator SHALL answer `swap-needs-typescript`; without the story's module, `swap-story-file-unknown`.

#### Scenario: A name in an array of pairs is found with its size

- **WHEN** the selected object is `sheep` and the story imports a file containing `who: [['tree', 1.05], ['sheep', 0.95]]`
- **THEN** one candidate is reported at that line with size 0.95

#### Scenario: A name in an object literal is found with its scale

- **WHEN** the selected object is `bed` and an imported file contains `{ name: 'bed', at: [-1.3, -1.0], scale: 1.5 }`
- **THEN** a candidate is reported with size 1.5

#### Scenario: Types, keys and comments are not candidates

- **WHEN** an imported file contains `type ObjectName = 'sheep' | 'star'`, `{ 'sheep': 1 }` and the comment `// sheep`
- **THEN** none of them is reported

#### Scenario: Lookups are not candidates

- **WHEN** an imported file contains `c.part('star')`, `kind === 'star'`, `case 'star':` and `place('star', 1.2)`
- **THEN** only `place('star', 1.2)` is reported, with size 1.2

#### Scenario: Files the story does not import are not searched

- **WHEN** another story's file contains `'sheep'` and the selected story does not import it
- **THEN** that file is not reported

### Requirement: Direct swap

`POST /scene/swap` SHALL take the story file, the object name, the target name, a candidate (file, start, end, SHA-256) and an optional size. The dev server SHALL refuse the request with `stale-file` when the file's SHA-256 differs from the candidate's, when the text between the offsets is no longer the quoted object name, when the target is not a listed object, equals the object, or contains a quote, backslash or line break, and when a size is given that is not a finite number from 0.01 to 100 or the candidate has no size number. It SHALL replace the literal keeping its quote character, replace the size number when given (at most three decimals), parse the result, refuse with `swap-syntax` when the number of syntax errors grows, and otherwise write the file through the scene write engine.

#### Scenario: A sheep becomes a star

- **WHEN** the candidate is `['sheep', 0.95]` in `src/site/Landing.tsx`, the target is `star` and the size is 0.85
- **THEN** that line reads `['star', 0.85]`, nothing else in the file changes, and the change can be undone

#### Scenario: A file changed after locating is refused

- **WHEN** the file was edited after the candidate was reported
- **THEN** the swap is refused with `stale-file` and the file is unchanged

#### Scenario: An unknown target is refused

- **WHEN** the target is `unicorn` and the components file has no such key
- **THEN** the swap is refused and the file is unchanged

### Requirement: AI swap request and gate

For a 3D selection with `scene.swap` and a ready agent, the panel SHALL be able to send a request of kind `swap`. Its request file SHALL state the selected object, the target when chosen, every candidate with its line, the listed objects with their sizes when `scene.swap.size` is set, the files the agent may change (the story's module files matched by `scene.swap.files`, at most 20, candidate files first) and the rules; its result SHALL accept `swap` `{ from, to }` with string values only for this kind. After the agent finishes, the dev server SHALL reject the run unless: no file was created or deleted; every changed file is in the allowed list; added plus removed lines across files do not exceed `maxLines`; no changed file has more syntax errors, more import or export declarations with a module specifier, or more `import()` or `require()` calls than before; and `swap.to` is a listed object whose name, ignoring case, appears more often in the added lines than in the removed lines. The approval text outside the browser SHALL list the files the agent may change and SHALL say that the diff is shown before anything is written.

#### Scenario: A component-per-object placement is changed by the agent

- **WHEN** the story renders `<Sheep scale={0.95} />`, the agent changes it to `<Star scale={0.85} />` and answers `swap` `{ "from": "sheep", "to": "star" }`
- **THEN** the run passes the gate and waits for review

#### Scenario: A new import is rejected

- **WHEN** the agent's change adds `import { thing } from 'somewhere'`
- **THEN** the run ends `rejected` and no project file changes

#### Scenario: A change outside the allowed files is rejected

- **WHEN** the agent also edits a file the story does not import
- **THEN** the run ends `rejected` and no project file changes

#### Scenario: A target already on the changed line does not count

- **WHEN** the line `[['sheep', 0.95], ['star', 0.85]]` becomes `[['tree', 0.95], ['star', 0.85]]` and the agent answers `swap` `{ "from": "sheep", "to": "star" }`
- **THEN** the run ends `rejected` with `swap-target-missing`, because `star` appears as often in the added lines as in the removed ones

### Requirement: Swap review

A swap run that passes the gate SHALL enter the state `review`, keep its work copy and the write lock, and show each changed file's unified diff (at most 400 lines) with Apply and Discard actions. Apply SHALL import the changes as an AI import (with the `stale-base` check and undo) and end `imported`; Discard, or 30 minutes without an answer, SHALL end the run `discarded`, delete the work copy and release the lock without changing the project.

#### Scenario: Discarding leaves the project unchanged

- **WHEN** a swap run is in `review` and the person discards it
- **THEN** the run ends `discarded`, no project file changed and other writes are possible again

#### Scenario: Applying writes the reviewed diff

- **WHEN** a swap run is in `review` and the person applies it
- **THEN** the project files equal the work copy's changed files and the import can be undone

### Requirement: Swap in the panel

When `scene.swap` is available, the 3D object panel SHALL show a "Swap for…" section after the materials: the listed objects except the selected one (from `GET /scene/objects`: names, front sizes, whether a preview exists, whether `typescript` resolves), with names, sizes and preview images (served by `GET /scene/preview/:object` from `scene.swap.preview`, png, jpg or webp only), filterable by name. After a target is chosen it SHALL list the candidates with file, line and code, preselect the only candidate, and when there are several, preselect the one candidate whose size number equals the selected object's scale when that scale is the same on all three axes and exactly one candidate matches, saying why; otherwise it SHALL require a choice. It SHALL prefill the size with the suggestion that keeps the square root of width times height when `scene.swap.size` is set, else the current size, until the person types another. It SHALL offer Swap (direct) and Ask AI (when the agent is ready), show each unavailable action's reason, and update the story through hot reload after a swap.

After a swap is written (directly, by applying an AI swap, or by undoing either), the canvas SHALL select the new object: an object with the target name that was not there before the write, on the canvas that held the old object (found again by its place in the page's element tree, since hot reload may replace every canvas), nearest in world position to the old object. It SHALL wait up to 10 seconds for one to appear and not restore the old selection meanwhile; when none appears on that canvas, it SHALL take one on the canvas that overlaps the old canvas's place on the page, or the only new one on the page, and otherwise clear the selection.

#### Scenario: The only candidate is preselected

- **WHEN** the person selects a sheep placed once as `['sheep', 0.95]`, opens "Swap for…" and chooses `star`, with sizes `[0.681, 1, 0.779]` and `[1, 0.266, 0.955]` and `size` `{ "key": "size", "width": 0, "height": 2 }`
- **THEN** that candidate is preselected and the size field shows 0.71

#### Scenario: Several candidates need a choice

- **WHEN** the object name occurs in two candidates and neither size number equals the selected object's scale
- **THEN** Swap stays disabled until the person picks one

#### Scenario: The candidate with the object's scale is preselected

- **WHEN** the selected star has scale 0.85 on every axis and the candidates are `['star', 0.85]` and `<WorldObject name="star" />` without a size
- **THEN** `['star', 0.85]` is preselected and the panel says it matches the scale 0.85

#### Scenario: The selection follows the swap on its own canvas

- **WHEN** the star in the footer scene is swapped for a sheep, other scenes on the page already show sheep, and hot reload replaces every canvas
- **THEN** the sheep in the footer scene is selected, not one in another scene

#### Scenario: No candidate points to the AI

- **WHEN** the locator reports no candidate and the agent is ready
- **THEN** Swap is disabled with the reason and Ask AI is available
