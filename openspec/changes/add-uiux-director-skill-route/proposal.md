## Why

cm-skills 有一條大多數產品都會走的 skill 順序：`uiux-director` 定方向 → `design-system-extractor` 整理設計系統 → `design-system-to-storybook` 做元件庫 → `storybook-product-prototype` 做原型 → `frontend-product-implementation`／`native-product-implementation` 正式實作 → `production-data-integration` 接真實資料。現在 `uiux-director` 只有在 `discover`、`review` 結束時「命名下一步」，平常做畫面時不會發現「畫面已經有六個，但還沒有寫下來的設計系統」這種時機，團隊常常不知道下一個該用哪個 skill。

公開版 `harrychuang/cursor-skills` 的 uiux-director 已經加了「skill 路線圖」：狀態檢查看專案裡留下的東西，判斷走到哪一站，在用得上的時候用一句話提議下一站。這個做法和 cm 的提議規則（一次回覆最多一個、同一種一次對話一次、小修改不提）相容，值得拉回來。

## What Changes

- `uiux-director/references/skill-routing.md` 新增 `## The Route`：六站（方向、設計系統、元件庫、原型、正式實作、真實資料），每站的 skill、留在專案裡的東西、對方會得到什麼；狀態檢查怎麼判斷下一站（三個以上畫面原始檔且沒有設計系統 → 第 2 站；有設計系統沒有 Storybook → 第 3 站；有 Storybook 沒有原型交接 → 第 4 站；有原型交接 → 第 5 站；第 6 站不由檔案判斷）；已經有 Storybook 的專案不會被要求回頭做第 2 站；路線旁邊的 skill。新增 `### Offering The Next Station`：每個下一站什麼時候值得提（時機表）、依讀者說法、說好才用、說不要的處理（`先不用` 只限這次對話，`這個專案不用` 寫進 `DECISION_LOG.md` 的 `Skill offers declined:` 行）。skill 名稱用 cm 的實際名稱。
- `uiux-director/scripts/project-memory.mjs status` 印出 `skill route` 一行：有沒有畫面（UI 原始檔數）、設計系統、Storybook、原型，以及下一站的 skill 與理由；在 `Skill offers declined:` 行上的 skill 標成不提議。這一行只是提議的候選，永遠不進 `due`。新增匯出函式 `readRoute`、`readDeclinedOffers`，以及掃描專案檔案的 `walk`（略過 `node_modules`、建置輸出、隱藏資料夾與 `product-design/`，上限 30,000 個檔案）。
- `uiux-director/references/proactive-use.md` › Offers 在第 3 列之後插入第 4 列「Next station on the skill route」，原本第 4 到 8 列改為第 5 到 9 列，例外規則與「小修改不提」的列號同步；`uiux-director/references/redesign.md` 指向 Offers 第 8 列的地方改為第 9 列。
- `uiux-director/references/project-memory.md` › The Status Check 說明新的一行，以及沒有 Node 時怎麼判斷；`uiux-director/assets/DECISION_LOG.template.md` 說明 `Skill offers declined:` 行。
- `uiux-director/references/reading-list.md` 的 Every Mode 情況表加一列：狀態檢查的 `skill route` 指出沒被拒絕的下一站，且這次回覆做了 `build`、`review`、`fix` 或 `feature-change` → `skill-routing.md › The Route`。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（claude.ai artifact 與 Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「Next station on the skill route」（狀態檢查判斷路線上的下一站、提議的時機與拒絕紀錄）；修改「Proactive offers」的提議順序，把下一站排在「設計師確認待做」之後、「沒有健檢的畫面」之前。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（新增 Requirement「Next station on the skill route」；修改「Proactive offers」）。
- 受影響的檔案：
  - `uiux-director/references/skill-routing.md`
  - `uiux-director/references/proactive-use.md`
  - `uiux-director/references/redesign.md`
  - `uiux-director/references/project-memory.md`
  - `uiux-director/references/reading-list.md`
  - `uiux-director/assets/DECISION_LOG.template.md`
  - `uiux-director/scripts/project-memory.mjs`
  - `uiux-director/scripts/test_project_memory.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- `SKILL.md` 不改。不影響其他 skill 的內容；`status` 的 JSON 多一個 `route` 欄位，其他欄位不變。
