## Purpose

Let one Code Layer binding edit CSS tokens and change 3D objects in the same Storybook: a binding may hold `tokens` together with `scene.write` and `scene.swap`, both write engines run side by side without stepping on each other, undo reaches the engine that wrote an entry, and AI requests follow what is selected.

## ADDED Requirements

### Requirement: A binding may combine tokens with 3D writes

The binding SHALL be valid when it has `tokens` together with `scene.write`, `scene.swap`, or both; each part SHALL be validated as it is on its own. A binding with only `tokens` or only `scene` SHALL behave as before.

#### Scenario: The combined binding loads

- **WHEN** a binding has `tokens` (entry and three tiers), `scene` with `palette`, `components`, `materialToken`, `write` and `swap`, and `agent`
- **THEN** the binding is valid, the dev server starts without `config-invalid`, `GET /session` says `capabilities.write` true, and `GET /index` lists both the tokens and the palette

#### Scenario: Each part is still checked

- **WHEN** the combined binding has a `scene.swap.files` pattern outside the workspace root
- **THEN** the binding is invalid with the same message a scene-only binding gets

### Requirement: The two write engines share one queue, one AI lock and one set of read-only reasons

With the combined binding, the dev server SHALL start the token write engine and the 3D write engine with one write queue, one AI run lock and one list of read-only reasons. The state directory's lock and the recovery of an unfinished write SHALL run once. A token apply, a swap, a resize, an undo and an AI import SHALL never run at the same time; while an AI run of either kind holds the lock, every other write SHALL be refused with `agent-run-active`; when another dev server holds the state directory, both engines SHALL be read-only with one `locked` reason.

#### Scenario: An AI run blocks a swap and a token apply

- **WHEN** an AI run about an element holds the write lock and a person presses Swap on a 3D object, then applies a token change
- **THEN** both are refused with `agent-run-active` and nothing is written

#### Scenario: Another dev server holds the state directory

- **WHEN** another live process holds the state directory's lock
- **THEN** `GET /state` lists `locked` once, token applies and swaps are refused as read-only, and nothing is written

### Requirement: Undo, skip and reports reach the engine that wrote the entry

With the combined binding, the undo stack SHALL be one list over both engines' entries, oldest first, and only its latest entry SHALL be undoable or skippable. `POST /undo` and `GET /applies/:id` SHALL be handled by the engine whose files the entry recorded: an entry whose files have the roles `palette`, `scene-source`, `scene-output` or `swap-source` by the 3D engine, any other by the token engine. `GET /state` SHALL show the one stack with `source`, `swap` and `resize` on 3D entries and `null` on token entries, `write` true only when neither engine is read-only, and the writable set of both engines together.

#### Scenario: Undo across both kinds

- **WHEN** a person swaps the star, then applies a token change, then undoes twice
- **THEN** the first undo restores the stylesheet through the token engine, the second restores the story file through the 3D engine, and every byte of both files is back

##### Example: which engine undoes which entry

| Stack, oldest first | `POST /undo` with | Result |
| --- | --- | --- |
| swap S, token apply T | T | T undone by the token engine; S is now the latest |
| swap S | S | S undone by the 3D engine; the story file is back |
| swap S, token apply T | S | refused `not-latest`, latest T |
| token apply T, resize R | R | R undone by the 3D engine |

### Requirement: AI requests follow the selection

With the combined binding and AI runs enabled, a request SHALL be a stylesheet request when the selection is a DOM element and a 3D request when it is a 3D object of the binding's object list (or one of its parts). A stylesheet request SHALL use the token engine's allowed files, scope gate and checks; a 3D request SHALL be a color edit (needs `scene.write`) or a swap (needs `scene.swap`) with the 3D allowed files and gates, imported by the 3D engine. `GET /agent/status` SHALL report `scope` `both` and the 3D `kinds`; a missing Blender SHALL disable only 3D color edits (`kinds.edit` false, the reason under `sceneReasons`) while element requests and AI swaps stay ready. A binding with only tokens SHALL still refuse 3D selections, and a scene-only binding SHALL still refuse DOM selections.

#### Scenario: Each selection gets its own request

- **WHEN** a person asks the AI about the savings app's `h1`, then about the star placed in the scene
- **THEN** the first run may change only the token allowed files and is imported by the token engine; the second may change only the palette and is imported by the 3D engine

##### Example: request kind by selection

| Binding | Selection | Request kind | Result |
| --- | --- | --- | --- |
| tokens + scene.write + scene.swap | DOM element `h1` | edit | stylesheet run, scope `dom` |
| tokens + scene.write + scene.swap | 3D object `star` | edit | 3D run, scope `scene`, palette only |
| tokens + scene.write + scene.swap | 3D object `star` | swap | 3D run, scope `scene`, the story's files |
| tokens + scene.swap | 3D object `star` | edit | refused `scene-edit-unavailable` |
| tokens + scene.write + scene.swap | a 3D canvas with no listed object | edit | refused `scene-selection-invalid` |
| tokens only | 3D object `star` | edit | refused `scene-selection-invalid` |

#### Scenario: Blender is missing

- **WHEN** the combined binding's Blender path is not executable
- **THEN** `GET /agent/status` says ready with `kinds.edit` false and `scene-blender-missing` under `sceneReasons`; an element request and an AI swap are accepted; a 3D color edit is refused with `agent-not-ready`

### Requirement: The canvas and the inspector offer both kinds

With scope `both`, the selection label SHALL offer the AI control for a DOM element and for a selected 3D object that belongs to a listed object, and not for a 3D canvas without one. The 3D object panel SHALL describe colors as changeable through AI only when 3D color edits are available, and SHALL keep its size and swap sections; the token rows and their apply SHALL behave as with a token-only binding.

#### Scenario: Both kinds are offered

- **WHEN** a person selects the savings app's heading, then the star in the scene
- **THEN** the AI control is offered for both, and the inspector shows token rows for the heading and the size and swap sections for the star

### Requirement: The start line names both kinds of write

With the combined binding, the dev server's start line SHALL say whether token writes are enabled and which 3D writes the binding has, for example `ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)`.

#### Scenario: The combined start line

- **WHEN** Storybook starts with the combined binding and nothing makes it read-only
- **THEN** the log has `[code-layer] ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)`

### Requirement: The derivation also proposes 3D writes for a token project

When the derivation finds a token entry and the project also renders three.js with listed objects, it SHALL propose `scene.write` and `scene.swap` under needs confirmation with the same evidence as for a scene-only project, and SHALL still leave them out of the drafted binding.

#### Scenario: A token project with 3D objects

- **WHEN** a project has a token entry, `three`, a model manifest, Blender sources and stories that place objects by name
- **THEN** the proposal has `tokens` and `scene` in the binding, and `scene.write` and `scene.swap` under needs confirmation only

### Requirement: The command line undoes either kind

With the combined binding, the command line's undo SHALL undo the latest entry through the engine that wrote it, as `POST /undo` does.

#### Scenario: Undo a swap from the command line

- **WHEN** the latest entry is a swap and the command line's undo is run with its apply id
- **THEN** the story file is back byte for byte
