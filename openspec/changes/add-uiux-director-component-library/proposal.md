## Why

專案有 Storybook 元件庫時，`uiux-director` 做畫面卻不認得它：AI 常在頁面上用 `div` 仿一個按鈕、把現成元件就地改樣式，或同一種「自選股列」在兩個畫面組得不一樣。每次對話都從頭猜元件該怎麼用，上次 PM 糾正過的組法也沒有地方記。

公開版 `harrychuang/cursor-skills` 的 uiux-director 已經加了「認識元件庫」：掃描專案的 Storybook、元件目錄與規格文件，把每個元件在這個產品裡的用途與「組法」（recipe）記在 `product-design/COMPONENT_GUIDE.md`，做畫面時照組法用元件組，健檢多三項 CL1–CL3。這個做法和 cm 的 `ds-governance`（決定能不能新增共用元件）分工清楚，值得拉回來。

## What Changes

- 新增 `uiux-director/scripts/component-library.mjs`：`scan <project-root>` 找出 Storybook 設定與版本、每個 story 檔（title、component、story 名稱）、MDX、元件目錄 `componentCatalog.ts`（`storybook-tools-install` 寫的）、元件規格 `design-system/components/*.md`、沒有 story 的元件原始檔，以及一個在 story、目錄或規格改變時就會變的指紋；`usages <project-root> <Name>` 列出用到某個元件的檔案與次數。只用 Node 內建模組，不寫任何檔案。附測試 `test_component_library.test.mjs`。
- 新增 `uiux-director/references/component-library.md`：找到元件庫、讀懂元件（目錄 → 規格 → story → 原始碼 → 用在哪，懂了就停）、五個層級（元件／組件／模組／介面／功能）、組法（REC- 編號，規則同設計慣例）、用元件庫組畫面（有組法照組法、不在頁面仿做或就地改樣式、缺的變體或元件記成 Gap 並交給 `ds-governance` 的 Composition Gate）、保持最新（指紋不同就更新）、健檢的 CL1–CL3。例子用股票 app。
- 新增 `uiux-director/assets/COMPONENT_GUIDE.template.md`：開頭三行（Library、Library fingerprint、Scanned）與 Components、Recipes、Gaps、Removed、Retired Recipes 五個表。
- `project-memory.mjs status`：多一行 `component library`，比對 `COMPONENT_GUIDE.md` 記的指紋與重新掃描的結果；有元件庫沒有指南時 `due` 列 `component-guide`，指紋不同時列 `component-guide-behind`。上一個 change 暫放在 `project-memory.mjs` 的 `walk` 移到 `component-library.mjs`，狀態檢查改用同一次掃描判斷 Storybook 與 skill 路線。
- `SKILL.md`：文件表加 `COMPONENT_GUIDE.md`；Build 第 2 步改成「Tokens and components」，先照 `COMPONENT_GUIDE.md` 與組法用元件組、不在頁面仿做元件；Review 第 5 步在有元件庫時跑 CL1–CL3；Resource Map 加 `component-library.md` 與 `component-library.mjs`；assets 清單加 `COMPONENT_GUIDE.md`。為了放得下，Designer Check、Handoff、Story 三段改成只說要點並指向各自的 reference（細節原本就在 `designer-check.md`、`roles.md` › Handoff、`story.md`），兩行 Resource Map 合併成一行。
- `build-rules.md` 加「組法和慣例一樣記」；`project-memory.md` 的 What To Read、The Status Check 加 `COMPONENT_GUIDE.md` 與兩個 `due`；`reading-list.md` 在 Every Mode、`build`、`review`、`fix`、`feature-change` 加對應的情況列；`skill-routing.md` 的時機表補上 CL1／CL3 的觸發，並說明有 Storybook 的專案用 `COMPONENT_GUIDE.md` 記用法。
- `agents/openai.yaml` 的 short_description 加一句元件庫。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（claude.ai artifact 與 Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「Composing from the component library」（掃描與學習元件庫、`COMPONENT_GUIDE.md`、組法、狀態檢查的兩個 `due`）與「Component library checks in review」（CL1–CL3）。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（新增兩個 Requirement）。
- 受影響的檔案：
  - `uiux-director/scripts/component-library.mjs`、`uiux-director/scripts/test_component_library.test.mjs`（新增）
  - `uiux-director/references/component-library.md`、`uiux-director/assets/COMPONENT_GUIDE.template.md`（新增）
  - `uiux-director/scripts/project-memory.mjs`、`uiux-director/scripts/test_project_memory.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`
  - `uiux-director/SKILL.md`、`uiux-director/agents/openai.yaml`
  - `uiux-director/references/build-rules.md`、`uiux-director/references/project-memory.md`、`uiux-director/references/reading-list.md`、`uiux-director/references/skill-routing.md`
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- 不影響其他 skill 的內容；`status --json` 多一個 `library` 物件；`walk` 的匯出位置從 `project-memory.mjs` 改到 `component-library.mjs`（只有 uiux-director 自己的測試用到）。
