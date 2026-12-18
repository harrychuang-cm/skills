## ADDED Requirements

### Requirement: Scene capture

While Storybook runs in development mode, the preview runtime SHALL observe every three.js scene and WebGL renderer the story creates, through three.js's own developer-tools hook, without the project importing or configuring anything. When the hook object already exists, the runtime SHALL add its listener to it instead of replacing it. Observation SHALL NOT change what the story renders: a wrapped render function SHALL call the original with the same arguments and return its result. The template SHALL NOT import `three`.

#### Scenario: A React Three Fiber story is observed without project changes

- **WHEN** a story renders a React Three Fiber canvas and the project's source has not been changed
- **THEN** the runtime knows the canvas's scene and camera before the first pointer move over it

#### Scenario: A project without three.js is unaffected

- **WHEN** the project does not use three.js
- **THEN** selection, inspection and writes behave exactly as without scene capture


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Selecting scene objects

While the tool is active, pointing at a canvas of an observed renderer SHALL hit-test the scene with the meshes' own ray-casting and the camera used to render it. A mesh SHALL always be selectable; a named non-mesh node SHALL be selectable unless it is a pass-through (one child and no geometry) or has the same name as its nearest selectable ancestor. A component root SHALL be a node whose `userData.component` is a string or whose name is in the binding's scene component list. A plain click SHALL select the outermost component root containing the hit mesh, or the mesh when there is none; with a selection, a click inside the selection's level SHALL select the child at that level. Double-click and Enter SHALL go one level down towards the pointer or the first child, Shift+Enter SHALL go up and from the outermost scene node SHALL select the canvas element, Tab and Shift+Tab SHALL move among siblings, and the primary modifier with a click SHALL select the hit mesh. A click on the canvas that hits no mesh SHALL fall back to DOM selection. The story SHALL receive none of these pointer events.

#### Scenario: Click, drill in, go up

- **WHEN** a person clicks the bunny's ear, presses Enter, then presses Shift+Enter twice
- **THEN** the selection is `Bunny`, then a part of the bunny, then `Bunny`, then the canvas element

#### Scenario: Object reactions are not triggered

- **WHEN** a person clicks an object that plays a reaction when clicked
- **THEN** the object is selected and its reaction does not play


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene selection overlay

The hover and selection outlines of a scene node SHALL be the screen rectangle of its world-space bounding box projected with the rendering camera, clipped to the canvas, recomputed on every animation frame so it follows the node while it moves. When part of the box is behind the camera the outline SHALL be the canvas rectangle. The selection label SHALL carry the node's label and its width × height × depth in scene units, followed by the binding's unit when one is set.

#### Scenario: The outline follows an animated part

- **WHEN** a selected part moves because of an idle animation
- **THEN** the outline moves with it without a new selection


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene inspection is read-only

For a selected scene node the inspector SHALL show: the object and part path, the node type, its world-space dimensions, the number of meshes and triangles under it, its local position, rotation in degrees and scale, and for each material under it (at most twelve) the material name, the token named by the binding's material rule, that token's value and file location from the binding's palette, the color shown on screen now, and the roughness, metalness, opacity and emissive color when present. When the shown color differs from the token's value, the inspector SHALL say that the color was changed while the story runs. No scene row SHALL be editable, nothing SHALL be staged or written for a scene selection, and the AI request control SHALL be unavailable with a reason. "Copy object reference" SHALL produce a scene version that names the story, the object path, each material with its token, value and file location, and the dimensions.

#### Scenario: Token and runtime color are told apart

- **WHEN** a part's material is named for the token `cloud` and the story tints it to another color at run time
- **THEN** the inspector shows `cloud` with its palette value and location, the different color shown now, and the note that it was changed at run time

#### Scenario: Nothing can be written for a scene node

- **WHEN** a scene node is selected
- **THEN** no row opens a token picker, the changes bar stays empty, and the AI control is disabled with a tooltip that says scene objects can only be inspected


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Scene-only server

When the binding has no token system, the dev server SHALL start without PostCSS, SHALL serve an index whose token and stylesheet lists are empty and which carries the scene palette and component list, SHALL be read-only with the reason `no-token-system`, and SHALL start neither the write engine nor agent runs. The palette SHALL be read from the binding's palette file, limited to the named block when one is given, and every entry SHALL carry its name, value and line.

#### Scenario: A scene-only project starts read-only

- **WHEN** Storybook starts with a binding that has `scene` and no `tokens`
- **THEN** the index lists the palette entries with their lines, the state says read-only with `no-token-system`, and no write route is available


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->
