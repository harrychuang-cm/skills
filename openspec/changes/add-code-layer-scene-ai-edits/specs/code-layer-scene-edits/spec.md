## ADDED Requirements

### Requirement: Scene write binding

The binding's `scene` key SHALL accept an optional `write` object with `blender` (an absolute path), `source` (a path template relative to the project root, resolving inside the workspace root, containing `{object}`), `export` (`args`: Blender arguments containing the element `{objects}` once, `-b` or `--background`, and `--disable-autoexec` or `-666`; optional `timeoutMs`), `outputs` (path templates relative to the project root and resolving inside the workspace root, at least one ending in `.glb` and containing `{object}`) and optional `maxObjects` (1 to 200, default 12). A `write` object SHALL be invalid unless `scene` also has `palette`, `components` and a `materialToken` of the form `^prefix(.+)suffix$` whose prefix and suffix are literal text, and SHALL be invalid in a binding that also has `tokens`. A binding without `scene.write` SHALL behave as before.

#### Scenario: A complete scene write binding is accepted

- **WHEN** a scene-only binding has `palette`, `components`, `materialToken` `^clay-(.+)$` and a `write` object with the Blender path, `blender/source/{object}.blend`, export arguments containing `-b`, `--disable-autoexec` and `{objects}`, and outputs `models/{object}.glb`, `models/manifest.json` and `previews/{object}.png`
- **THEN** the binding loads and the material name of token `pink` is `clay-pink`

#### Scenario: Export arguments that would run embedded scripts are refused

- **WHEN** `scene.write.export.args` does not contain `--disable-autoexec` or `-666`
- **THEN** the binding is invalid and the message names the missing argument

#### Scenario: A material pattern that cannot be inverted is refused

- **WHEN** `scene.write` is present and `materialToken` is `clay-(\w+)` (not anchored)
- **THEN** the binding is invalid

#### Scenario: A binding with tokens cannot have scene writes

- **WHEN** a binding has `tokens` and `scene.write`
- **THEN** the binding is invalid and the message says that `scene.write` is for a binding without tokens


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene write engine

When the binding has no `tokens` and has `scene.write`, the dev server SHALL start a scene write engine and register the undo, skip, apply-report and AI routes. The engine SHALL enumerate its writable set when it starts (the palette file, each listed object's source and outputs, and the outputs without `{object}`), refuse any other file, hold the state directory's lock, recover unfinished transactions from the journal at start, and write each file through a synced temporary file and a rename. An import SHALL refuse a file whose current bytes differ from the run's snapshot, SHALL journal backups before writing, and SHALL be undone as whole files. `GET /state` SHALL keep the shape of the token engine's state. The read-only reason `no-token-system` SHALL remain.

#### Scenario: An import is undone byte for byte

- **WHEN** an AI run's import changed a `.blend`, a `.glb`, a `.png` and the manifest, and the person undoes it
- **THEN** each of the four files has its earlier bytes again and the undo stack is empty

#### Scenario: A project change during the run blocks the import

- **WHEN** a file the run changed was also changed in the project after the copy was taken
- **THEN** the run ends `rejected` with `stale-base` and no project file is written


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene request and result

For a 3D selection, the request file SHALL state the scene rules (only palette values inside the palette block may change, other files must not change, part assignments go in the result's `assign`), the palette with how many objects use each token, the selected object's parts with their tokens, and the result format including `assign`. The result SHALL accept `assign` only for a scene request: an array of at most 50 objects with string `object` and `token` and optional string `part` and `from`. The verification command SHALL accept the same result. The approval text outside the browser SHALL name the palette file and part assignments as what the agent may change, and SHALL say that Code Layer then updates the affected models with Blender.

#### Scenario: A part assignment is written in the result

- **WHEN** the agent answers a request to make the bunny's nose purple with status `done` and `assign` `[{ "object": "bunny", "part": "nose", "token": "crystal" }]`
- **THEN** the result is valid for the scene request and invalid for a DOM request


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene edit gate

Before any Blender process starts, the server SHALL reject the run unless the copy differs from its snapshot only in the palette file; the text before and after the palette block is unchanged; the block has the same number of lines and every changed line holds exactly one entry with the same name and differs only in its color, which is `#RRGGBB`; each assignment names a listed object whose source exists, a part present in that object's model, a `from` token that part or object uses, and a `token` present in the edited palette. The affected objects SHALL be the assigned objects and every object whose model uses a token whose color changed; more than `maxObjects` SHALL be rejected with `scene-too-many-objects`. A run that changes nothing SHALL fail with `no-changes`.

#### Scenario: Adding a palette entry is rejected

- **WHEN** the agent adds a line `"moss": "#5C7A3A",` to the palette block
- **THEN** the run ends `rejected` with `scene-palette-structure` and Blender is not started

#### Scenario: Editing the export script is rejected

- **WHEN** the agent changes `blender/export.py` in the copy
- **THEN** the run ends `rejected` naming that file and Blender is not started

#### Scenario: A common token is capped

- **WHEN** the agent changes the color of a token used by 30 objects and `maxObjects` is 12
- **THEN** the run ends `rejected` with `scene-too-many-objects`


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Blender apply and export

After the edit gate, the server SHALL run the template's Blender script on each affected object's source in the copy with `--factory-startup` and `--disable-autoexec`: set the Base Color and viewport color of every material of a changed token from the new sRGB color, replace the matching material slots of each assignment (copying a token material when the file has no material for the target token), keep no backup `.blend1`, and save. It SHALL then run the binding's export arguments with `{objects}` replaced by the affected object names, in the copy. Both steps SHALL be cancellable and time-limited; a failure SHALL end the run `failed` with the step and the last line of its output. While they run the run's state SHALL be `building`.

#### Scenario: A palette color reaches the model

- **WHEN** the agent changes `pink` from `#F4A6B8` to `#F28CA8` and the bunny uses `pink`
- **THEN** after the run the bunny's GLB material `clay-pink` has the new color and the manifest lists `#F28CA8` for the bunny's pink parts

#### Scenario: Cancelling while Blender runs

- **WHEN** the person cancels during `building`
- **THEN** the Blender process group ends, the run is `cancelled` and no project file changed


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene output gate

After the export, the server SHALL import only when, ignoring `__pycache__` directories, no file was created or deleted in the copy; every changed file is the palette file with the content the edit gate accepted, an affected object's source or output, or an output without `{object}`; every affected object whose source changed also has a changed `.glb` output; and the object list file still parses with the same top-level keys. Otherwise the run SHALL end `rejected` with `scene-output-unexpected`, `scene-export-incomplete` or `scene-components-changed` and the path.

#### Scenario: An export that writes elsewhere is rejected

- **WHEN** the export also changes a model of an object that was not affected
- **THEN** the run ends `rejected` with `scene-output-unexpected` naming that file


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene AI in the panel

`GET /agent/status` SHALL report `scope` `scene` for a scene write engine and `dom` otherwise. With scope `scene`, the inspector SHALL offer the AI dialog for 3D selections and not for DOM selections; with scope `dom`, as before. The dialog SHALL use a 3D placeholder. The run report SHALL show binary files by size before and after, and the selection's materials before and after. After an import or its undo, the preview SHALL reload and restore the selection.

#### Scenario: A 3D selection opens the dialog

- **WHEN** scene AI runs are ready and the person selects the bunny's nose in the canvas
- **THEN** the AI button is enabled and opens the dialog for "Bunny › nose"

#### Scenario: The story shows the new model after the import

- **WHEN** a scene run is imported
- **THEN** the preview reloads, the bunny's nose is selected again and its material shows the new token


<!-- @trace
source: add-code-layer-scene-ai-edits
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

### Requirement: Scene write proposal

When a scene-only proposal finds a folder holding a `.blend` file for at least three and 80% of the listed objects, a folder holding their `.glb` models, a `package.json` script that runs a Blender executable with `-P <python script>` inside the project and without shell syntax, and a Blender executable on the machine, `derive_binding.mjs` SHALL list `scene.write` under `needsConfirmation` with the proposed object and the facts behind it, and SHALL NOT put it into the drafted binding. The proposed export arguments SHALL start with `-b --factory-startup --disable-autoexec`, keep the script's other arguments, and end with `--` and `{objects}`. A script that enables embedded scripts (`-y`, `--enable-autoexec`) SHALL NOT be proposed; the notes SHALL say why. Derivation SHALL start no process and write nothing.

#### Scenario: A Blender pipeline is proposed for confirmation

- **WHEN** a scene-only project has `blender/source/<object>.blend` and `models/<object>.glb` for its listed objects, pictures in `previews/`, and a script `models` that runs Blender with `-P blender/export.py --`
- **THEN** `needsConfirmation` has `scene.write` with `source` `blender/source/{object}.blend`, export arguments `-b --factory-startup --disable-autoexec … -P blender/export.py -- {objects}`, and outputs `models/{object}.glb`, the object list and `previews/{object}.png`, and the drafted binding has no `scene.write`

#### Scenario: An export that enables embedded scripts is not proposed

- **WHEN** the only Blender script passes `-y`
- **THEN** `scene.write` is not proposed and a note says the script enables embedded scripts
