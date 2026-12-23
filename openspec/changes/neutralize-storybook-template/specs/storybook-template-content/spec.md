## Purpose

Defines what the bundled Storybook template may contain, so that a new project starts from neutral content and never inherits another product's design system.

## ADDED Requirements

### Requirement: Neutral template content

Files that the bundled Storybook template installs SHALL NOT contain another product's design-system documents, component specifications, component tokens, icons, brand colors, Figma file identifiers, or product names.

#### Scenario: Template is installed into an empty folder

- **WHEN** a user installs the template with a project name and token prefix
- **THEN** the target contains the `example-card` specification as its only component specification
- **AND** no installed file contains a ChipK product name, component name, or Figma file identifier

#### Scenario: Product content is added to the template again

- **WHEN** a maintainer adds a file with a ChipK component name to the template
- **THEN** the template content test fails and names the file

### Requirement: Template development records stay out of installs

The template installer SHALL NOT copy the template's own `openspec/` folder into the target project.

#### Scenario: Install result has no change history

- **WHEN** the template is installed
- **THEN** the target has no `openspec/` folder

### Requirement: Template references resolve

Every design token that the template references SHALL be declared in the template's token files, and every design-system document named by the component catalog SHALL exist.

#### Scenario: Style references an undeclared token

- **WHEN** a template style uses a `sys` token that no token file declares
- **THEN** the template content test fails and names the token and the file

#### Scenario: Catalog names a missing document

- **WHEN** a catalog entry points to a component document that does not exist
- **THEN** the template content test fails and names the entry

### Requirement: Template checks need no extra tools

The template's `check:storybook-catalog` command SHALL run with Node.js and the installed npm dependencies only.

#### Scenario: Machine without ripgrep

- **WHEN** `check:storybook-catalog` runs on a machine that has no `rg` executable
- **THEN** the check lists the component stories and reports its result

### Requirement: Neutral Inspector token names

The Prototype Inspector SHALL name its third flow-edge color `--pi-sys-color-annotation-tertiary` and SHALL fall back to a built-in color where the project does not define it. The template copy and the `storybook-product-prototype` copy of the Inspector SHALL stay byte-identical.

#### Scenario: Project updates only the UI Flow module

- **WHEN** a project updates the UI Flow files and its own token layer lacks the new token
- **THEN** flow edges with the `tertiary` color are still drawn in the built-in color
