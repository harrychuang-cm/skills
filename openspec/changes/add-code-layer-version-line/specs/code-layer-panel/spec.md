## ADDED Requirements

### Requirement: Version line at the bottom of the inspector

While the inspector is expanded, it SHALL show one line at its very bottom, below the changes bar, that reads `Code Layer <version>`, where `<version>` is the Code Layer version the page is running, so that a person can confirm which version a project has without leaving Storybook. The version SHALL be taken from the `version` field of the dev server's `GET /session` response, which is the `version` of the installed `code-layer/package.json`. The line SHALL be in muted text no larger than the inspector's other secondary text, SHALL NOT be a control, and SHALL carry a tooltip in the interface language that says it is the Code Layer version this page is running; the line's own text SHALL be the same in both interface languages. The line SHALL NOT be shown while the inspector is collapsed, and SHALL NOT be shown, nor replaced by placeholder text, before a session has been received.

When a renewed session reports manager code that differs from the code the page loaded (the condition that already asks the person to reload), the line SHALL keep the version the page loaded with; otherwise the line SHALL show the version of the latest session.

#### Scenario: The installed version is on the panel

- **WHEN** Code Layer 1.9.0 is installed, the tool is turned on and the inspector is expanded
- **THEN** the bottom line of the inspector reads `Code Layer 1.9.0`

#### Scenario: A collapsed inspector shows no version

- **WHEN** the person collapses the inspector to its header
- **THEN** no version line is shown, and expanding the inspector shows it again

#### Scenario: No session yet

- **WHEN** the inspector is expanded before the first `GET /session` has been answered, or that request failed
- **THEN** no version line and no placeholder text is shown

#### Scenario: The page keeps the version it loaded with

- **WHEN** the page loaded with Code Layer 1.8.0 and the dev server restarts after an update to 1.9.0 that changed the manager code, without the page being reloaded
- **THEN** the line still reads `Code Layer 1.8.0` and the notice asking to reload is shown, and after the reload the line reads `Code Layer 1.9.0`

##### Example: which version the line shows after a session renewal

| Loaded session (version, build) | Renewed session (version, build) | Line shows | Reload asked |
| ------------------------------- | -------------------------------- | ---------- | ------------ |
| none                            | 1.9.0, b2                        | 1.9.0      | no           |
| 1.8.0, b1                       | 1.8.0, b1                        | 1.8.0      | no           |
| 1.8.0, b1                       | 1.9.0, b2                        | 1.8.0      | yes          |
| 1.8.0, b1                       | 1.8.1, b1                        | 1.8.1      | no           |
| 1.8.0, none                     | 1.9.0, b2                        | 1.9.0      | no           |

#### Scenario: The same text in both languages

- **WHEN** the person switches the interface language between 繁體中文 and English
- **THEN** the line reads `Code Layer 1.9.0` in both, and its tooltip is in the chosen language
