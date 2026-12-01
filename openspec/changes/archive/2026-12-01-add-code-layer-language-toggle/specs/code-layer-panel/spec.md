## MODIFIED Requirements

### Requirement: Interface language

Every string the tool shows — in the toolbar, the panel, the overlay, reasons, reports and the object reference labels — SHALL come from one message catalog with Traditional Chinese and English entries that have identical key sets. The language SHALL follow the viewer's own choice when one is stored, otherwise the binding's `locale` when set, otherwise the browser language, falling back to English. The inspector header SHALL carry a language control that shows the current language and switches to the other language when activated. Switching SHALL store the viewer's choice in the browser, SHALL relabel the toolbar, the panel, the overlay on the canvas and any open report or dialog without a reload, and SHALL make every agent request submitted afterwards ask for its out-of-browser confirmation in the chosen language. When browser storage is unavailable the choice SHALL apply until the tab is closed. Server error codes SHALL be translated by the catalog; text produced by project check commands SHALL be shown as produced.

#### Scenario: The two catalogs stay complete

- **WHEN** the catalogs are compared
- **THEN** every key present in one language is present in the other

#### Scenario: Language follows the binding

- **WHEN** the binding sets `locale` to `en`, the browser language is Traditional Chinese, and the viewer has not chosen a language
- **THEN** the panel, overlay and reports are in English

#### Scenario: The viewer's choice wins and is remembered

- **WHEN** the binding sets `locale` to `en`, the viewer activates the language control, and then reloads the page
- **THEN** the panel, overlay and reports are in Traditional Chinese before and after the reload

#### Scenario: Switching relabels the canvas without a reload

- **WHEN** a component is selected in English and the viewer switches to Traditional Chinese
- **THEN** the selection label on the canvas and the inspector show Traditional Chinese text without the story or the page reloading, and the selection is kept

#### Scenario: The confirmation follows the chosen language

- **WHEN** the viewer switches to English and then submits an agent request
- **THEN** the out-of-browser confirmation for that request uses the English labels

##### Example: which language is shown

| Viewer's choice | Binding `locale` | Browser language | Shown |
| --------------- | ---------------- | ---------------- | ----- |
| none | none | en-US | English |
| none | none | zh-TW | Traditional Chinese |
| none | en | zh-TW | English |
| zh-Hant | en | en-US | Traditional Chinese |
| en | zh-Hant | zh-TW | English |
