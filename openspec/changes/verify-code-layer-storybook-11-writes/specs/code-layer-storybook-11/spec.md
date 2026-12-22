## Purpose

Code Layer supports Storybook 10.x and 11.x alike: its installer reports no version warning for either, every CSS write the panel offers is applied, verified and undone on Storybook 11.0.5, and a change staged again after an apply is previewed in the same preview document.

## ADDED Requirements

### Requirement: The installer SHALL report no version warning for Storybook 10.x and 11.x

The platform check of `install`, `--check` and `--update` SHALL report no Storybook version issue when the project's `node_modules/storybook/package.json` has a major version of 10 or 11. Any other major version, and a missing or unreadable `node_modules/storybook/package.json`, SHALL be reported as the warning `storybook-version-unverified`, whose message names 10.x and 11.x as the verified versions. A version issue SHALL never refuse the installation. The code `storybook-version-partly-verified` SHALL no longer be reported.

#### Scenario: Version issues by Storybook version

- **WHEN** the platform check runs on a project with the listed `node_modules/storybook` version
- **THEN** the version issues are as listed

##### Example: version issues

| Storybook version | Version issues |
| --- | --- |
| `10.1.4` | none |
| `11.0.5` | none |
| `12.0.0` | warning `storybook-version-unverified` |
| no `node_modules/storybook` | warning `storybook-version-unverified` |

### Requirement: A change staged again after an apply SHALL be previewed

The preview document SHALL stop previewing a staged change only while that staging is being applied, from the measurement before the write until its verification ends, and SHALL tell one staging from another by the change's creation time. A change that is staged again after its apply ended, with the same id and a new creation time, SHALL be previewed and SHALL report its status in the same preview document, without a reload. A change whose apply is in flight SHALL not be previewed. Cancelling an apply SHALL make its changes previewed again, as before.

#### Scenario: The same token change after an apply and an undo

- **WHEN** in one preview document a change of `--lw-comp-lead-text-color` to `--lw-sys-color-primary` is staged, applied and undone, and the same change is staged again
- **THEN** the changes list shows it as previewing and the element is drawn in the color of `--lw-sys-color-primary` before anything is applied

#### Scenario: A change being applied

- **WHEN** a staged change is applied and its verification has not ended
- **THEN** the preview document does not preview it, and the verification measures the page without the preview

### Requirement: Verification SHALL read flow-start and flow-end as flex-start and flex-end

Chrome 159 serializes the computed `flex-start` and `flex-end` of `justify-content` and `align-items` as `flow-start` and `flow-end`. When the verification of an apply or an undo compares a measured computed value with an expected value, it SHALL treat `flow-start` as `flex-start` and `flow-end` as `flex-end`, so that a layout keyword written correctly is verified whichever serialization the browser uses, also when the expected value is the written keyword itself because no measurement was taken before the write. Other keywords SHALL be compared as before.

#### Scenario: Keyword serializations

- **WHEN** a measured value is compared with an expected value
- **THEN** they are the same or not as listed

##### Example: keyword serializations

| Measured | Expected | Same |
| --- | --- | --- |
| `flow-end` | `flex-end` | yes |
| `flex-start` | `flow-start` | yes |
| `center` | `center` | yes |
| `flow-end` | `flex-start` | no |
| `flow-end` | `end` | no |
| none | `flex-end` | no |

### Requirement: CSS writes SHALL be verified on Storybook 11.0.5

Every CSS write the panel offers SHALL be applied, verified and undone through the panel on a project running Storybook 11.0.5: a token re-bind in the scope rule and in a theme block, a declaration re-bind, an alias re-bind, a literal replaced by a token, a layout keyword replaced, a layout declaration added, and a reverse apply after the file was edited by hand. Each apply SHALL end verified or written but not observable, each undo SHALL restore every byte of the files the apply wrote, and a reverse apply SHALL put back only the references the apply changed and keep the hand edit. The check is `test/run_combined_browser.mjs` on a copy of 3d-storybook; its literal and layout checks SHALL be skipped when their environment variables are not set.

#### Scenario: A literal, a keyword and an added declaration on Storybook 11.0.5

- **WHEN** on Storybook 11.0.5 the literal `color: #2a2420` of `.lw-literal` is replaced by `--lw-sys-color-primary`, `justify-content: center` of `.lw-row` is replaced by `flex-end`, and `align-items: center` is added to `.lw-row`, each applied and undone on its own
- **THEN** each apply writes only its own line of the component stylesheet and ends verified, and each undo restores every byte of that stylesheet

#### Scenario: A reverse apply after a hand edit on Storybook 11.0.5

- **WHEN** on Storybook 11.0.5 a token re-bind is applied, a comment is then appended to the token file by hand, and the panel's undo is used
- **THEN** the undo is refused as `undo-conflict` with a reverse apply offered, and the reverse apply puts back only the re-bound reference, keeping the comment
