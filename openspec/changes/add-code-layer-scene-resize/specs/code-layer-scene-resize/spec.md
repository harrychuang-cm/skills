## Purpose

Let a person change the size of a 3D object placed in a story directly from the Code Layer inspector: the tool finds where the story's code places the object, rewrites only that place's size number, keeps the selection on the object, and can put the file back byte for byte.

## ADDED Requirements

### Requirement: Size section for a placed object

When the binding has `scene.swap` and the selection is a placed object (an object root, not a part), the inspector SHALL show a size section above "Swap for…", collapsed by default. Opening it SHALL locate the places where the story's own code places the object with the same locator as swapping, and SHALL list them. When there is one place it SHALL be chosen; when there are several and exactly one has a size number equal to the object's uniform scale, that one SHALL be chosen and the section SHALL say why; otherwise the person SHALL choose. The number field SHALL be prefilled with the chosen place's size number. A place without a single size number SHALL be shown as not adjustable with the reason, and the apply action SHALL be disabled with a stated reason while no place is chosen, the chosen place has no size number, the value is not a number from 0.01 to 100, the value equals the current size, or an AI run is active.

#### Scenario: One place is chosen and prefilled

- **WHEN** a person selects the star placed as `['star', 0.85]` and opens the size section
- **THEN** that place is chosen and the field reads `0.85`

#### Scenario: A place without a size number

- **WHEN** the only place of the selected object is `<Thing name="sheep" />` with no `scale`
- **THEN** the section says the place has no size number to change and the apply action is disabled

#### Scenario: The same value does nothing

- **WHEN** the field still holds the current size
- **THEN** the apply action is disabled

### Requirement: Direct resize writes one number

`POST /scene/resize` with `{ object, candidate: { file, start, end, hash }, size }` SHALL replace only the size number of that place, formatted with at most three decimals, and SHALL leave every other byte of the file as it was. It SHALL refuse without writing when the project has no `typescript` package (`swap-needs-typescript`), the body has other keys or a size outside 0.01–100 or equal to the current size (`schema-invalid`), the object is not in the binding's object list (`swap-target-invalid`), the file is not one `scene.swap.files` allows (`read-only`), the file's hash or the place no longer matches (`stale-file`), the place has no size number (`swap-size-invalid`), or the result would have more syntax errors (`swap-syntax`). The write SHALL go through the 3D write engine with a whole-file backup and SHALL add one undo entry whose source is `resize` and which records the object and the old and new size; `POST /undo` with that entry SHALL put the file back byte for byte.

#### Scenario: Only the number changes

- **WHEN** the star at `["star", 0.85]` is resized to 1.2
- **THEN** that line reads `["star", 1.2]`, the rest of the file is unchanged, and the undo stack's newest entry has source `resize` with `{ object: "star", from: 0.85, to: 1.2 }`

#### Scenario: Undo puts the bytes back

- **WHEN** the person undoes that entry
- **THEN** the file's bytes equal the bytes before the resize

#### Scenario: A file changed after locating

- **WHEN** the file was edited after the place was located
- **THEN** the request is refused with `stale-file` and nothing is written

##### Example: what a resize writes

| Place in the code | Size asked | Result | Refusal |
| ----------------- | ---------- | ------ | ------- |
| `['sheep', 0.95]` | 1.5 | `['sheep', 1.5]` | none |
| `{ id: 2, name: "sheep", scale: 0.8 }` | 1.23456 | `{ id: 2, name: "sheep", scale: 1.235 }` | none |
| `<Thing name="sheep" scale={1.5} />` | 2 | `<Thing name="sheep" scale={2} />` | none |
| `['sheep', 0.95]` | 0.95 | nothing written | `schema-invalid` |
| `['sheep', 0.95]` | 0 | nothing written | `schema-invalid` |
| `` [`sheep`, 'tree'] `` | 1 | nothing written | `swap-size-invalid` |

### Requirement: The selection stays on the resized object

After a resize is written, and after it is undone, the canvas SHALL keep the selection on the same object on the same canvas: when hot reload keeps the object, the canvas SHALL select it again once its scale has changed, so that the inspector shows the new scale; when hot reload replaces it, the canvas SHALL select the new object of the same name nearest to where the old one was. The canvas SHALL wait at most 10 seconds and, when the old object is still in a scene by then, SHALL select it again.

#### Scenario: The inspector shows the new scale

- **WHEN** the selected star is resized from 0.85 to 1.2 and the story updates through hot reload
- **THEN** the star is still selected and the inspector's scale row shows the new scale

### Requirement: Resize report and undo

After a resize, the inspector's report area SHALL say which object changed from which size to which, the file and line, and the line before and after, with an undo action; after the undo it SHALL say the size is back. Both the size section and "Swap for…" SHALL locate the object again after a resize or its undo.

#### Scenario: The report says what changed

- **WHEN** the star is resized from 0.85 to 1.2 in `src/site/Landing.tsx`
- **THEN** the report reads that the star's size changed from 0.85 to 1.2, names `src/site/Landing.tsx` and the line, and offers undo
