## MODIFIED Requirements

### Requirement: Platform prerequisites

Before planning any write the installer SHALL verify that the target is a Storybook project using a Vite-based framework, that its main and preview configuration do not use CSF factories, that the project binding is valid for the template being installed, that every path the binding refers to exists, and that the state directory lies outside the Storybook project root. A binding SHALL be valid with a token system, with a `scene` description, or with both; a binding with neither SHALL be invalid. A failed prerequisite SHALL stop the run with zero writes and a message that says what to change. The installer SHALL report the Storybook major version: 10 without a warning, 11 with a warning that selection and inspection have been verified and token writes have not, any other version with a warning that it has not been verified.

#### Scenario: A state directory inside the project is refused

- **WHEN** the binding places the state directory inside the Storybook project root
- **THEN** the installer refuses, explains that journals and backups would be served by the dev server, and writes nothing

#### Scenario: A scene-only binding is accepted

- **WHEN** the binding has a `scene` key and no `tokens` key, and every path it names exists
- **THEN** the installer plans the installation and reports no binding error

#### Scenario: A binding with neither tokens nor scene is refused

- **WHEN** the binding has neither a `tokens` key nor a `scene` key
- **THEN** the installer refuses with `binding-invalid` and writes nothing


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->

---
### Requirement: Binding derivation

The skill SHALL provide a read-only derivation that inspects a Storybook project and proposes a binding together with the evidence for each value: the token prefix from the token files, the tier files from the entry file's imports in order, the component roots from the story globs, the class prefixes from the project configuration, candidate check commands from the project's scripts, and a component specification directory when one exists beside the token source. A token entry SHALL be proposed or listed only when it is inside the Storybook project, is loaded by the preview directly or through stylesheet imports, or is a same-structure counterpart of an entry inside the project; entries found in unrelated sibling directories SHALL NOT be proposed, listed as options or used as a fallback. When the workspace root is the Storybook project itself, the proposed state directory SHALL be `<parent>/.code-layer/<projectId>`. When the project depends on `three`, the derivation SHALL propose a `scene` description with its evidence: palette candidates (files with at least eight distinct named hex colors), a material-name rule derived from the material names in the project's GLB or glTF files, and a component list from a JSON file whose top-level keys match those model file names; when no token entry qualifies and the project depends on `three`, the proposal SHALL be a scene-only binding instead of a refusal. Values that the evidence does not settle — which token directory is the source of truth and which the mirror, the workspace root, the state directory, check commands outside the project, and the scene palette and rules — SHALL be listed as needing confirmation instead of being guessed. A separate write step SHALL validate the confirmed binding, SHALL refuse to overwrite an existing binding, and SHALL be the only way the skill creates one. Derivation SHALL NOT start any agent process or any network request.

#### Scenario: Ambiguity is surfaced, not resolved silently

- **WHEN** a project has token files both inside and outside the Storybook root with identical content
- **THEN** the proposal lists the source-of-truth question as needing confirmation and names both directories

#### Scenario: An existing binding is never replaced

- **WHEN** the write step is run and the project already has a binding
- **THEN** it refuses and the existing binding is unchanged

#### Scenario: Unrelated sibling projects are ignored

- **WHEN** the Storybook project has no token files and a sibling directory of its parent holds another project's token entry
- **THEN** the proposal neither proposes nor lists that entry, and without a `three` dependency the derivation refuses with `token-entry-not-found`

#### Scenario: A 3D project without tokens gets a scene-only proposal

- **WHEN** the project depends on `three`, has no token entry, has GLB files whose materials are named `clay-<name>`, and a file declares those names with hex colors
- **THEN** the proposal has no `tokens` key, its `scene.materialToken` is `^clay-(.+)$`, the palette file is offered as a candidate with its color count, and both are listed as needing confirmation


<!-- @trace
source: add-code-layer-3d-inspection
updated: 2026-12-18
code:
  - storybook-code-layer/
-->
