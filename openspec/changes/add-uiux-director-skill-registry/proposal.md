## Why

`uiux-director` 能交棒的 skill 是寫死的：三個 companion 寫在 `SKILL.md`，其餘全部列在 `uiux-director/references/skill-routing.md`，而且規則明寫「no skill that file does not name」。開發者在專案裡裝了自己的 skill（例如畫圖表的 `dataviz`、公司自己的品牌規範或無障礙檢查 skill），director 不是看不到，就是被規則擋住不能用；就算看得到，它也只在使用者主動要求時查表，自己跑 `build`、`review` 的途中不會想到要叫它。

每個專案用的 skill 不一樣，所以要讓團隊在專案裡登記自己的 skill，並且用 director 看得懂的方式說清楚「流程走到哪一步、內容符合什麼條件」時要用它。

## What Changes

- 新增專案層的登記檔 `product-design/SKILLS.md`（範本 `uiux-director/assets/SKILLS.template.md`）。每個 skill 一個 `##` 段落，欄位固定：`Slots`（接入點）、`When`（條件）、`Hand it`、`Returns`、`Pick up`、`Relation`、`Status`、`Registered`。只做專案層，不做使用者層。
- 新增九個固定的接入點，每個對應 `SKILL.md` 裡的一個步驟：`discover.research`、`discover.direction`、`build.before`、`build.compose`、`build.check`、`review.checks`、`fix.recheck`、`feature-change.impact`、`on-request`。director 走到該步驟時，才判斷登記在那裡的 skill 的 `When` 是否成立，成立才讀那個 skill 的 `SKILL.md`。
- `Relation` 有三種：`add`（和內建的一起用）、`replace <skill>`（取代內建的 companion 或 On Demand skill，狀態檢查每次都會顯示）、`disable`（團隊不用某個內建 skill：不交棒、不提議、companion 檢查不補裝它）。
- 新增登記流程：「把 X 接進 uiux-director」→ 確認 X 已安裝 → 讀 X 的 `SKILL.md` 擬一份登記草稿 → 對方確認後寫入 `SKILLS.md`，並在 `DECISION_LOG.md` 記一筆。不屬於任何模式。
- 新增提議：這次回覆做的事是某個「已安裝但還沒登記」的 skill 的說明涵蓋的範圍時，結尾用一句話問要不要登記。這是 Offers 的第 10 列，優先序最低，每次對話最多一次。回答「這個專案不用」就寫進 `Skill offers declined:`。
- `uiux-director/scripts/project-memory.mjs`：`status` 多印一行 `project skills`（登記數、各自的接入點或取代關係、找不到的、格式有問題的、未登記的已安裝 skill 數量）；新增 `skills <project root>` 子命令，印出完整的檢查結果；`skill route` 那行遇到被取代的站會改印取代它的 skill，遇到被停用的站會標示為不提議。
- 新增 `uiux-director/references/skill-registry.md`：登記檔格式、接入點表、怎麼在接入點使用、取代與停用、登記流程、未登記提議、限制。
- `uiux-director/SKILL.md`：Product Design Documents 表加 `SKILLS.md`；Authority 第 4 項加上登記的 skill；Companion Skills 的「no skill that file does not name」改為也承認 `SKILLS.md`；Resource Map 連結新 reference。字數維持在 44,500 以內、行數維持在 230 以內，騰出空間的方法是把已經在 references 重複寫過的文字移走。
- 一併修改 `uiux-director/references/skill-routing.md`、`companion-skills.md`、`proactive-use.md`、`reading-list.md`、`project-memory.md`，以及 `assets/DECISION_LOG.template.md`。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（本機檔、claude.ai artifact、Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「Project skill registry」「Registering a project skill」「Using registered skills at their slots」「Offering to register an installed skill」；修改「Delegation to companion skills with fallback」（companion 可被登記的 skill 取代或停用）、「Companion presence check and repair」（被取代或停用的 companion 不算缺少）、「Routing to repository skills」（登記檔可以讓 Not Routed 的 skill 被使用，也可以停用或取代表裡的 skill）。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（新增四個 Requirement、修改三個）。
- 受影響的檔案：
  - `uiux-director/SKILL.md`
  - `uiux-director/references/skill-registry.md`（新增）
  - `uiux-director/references/skill-routing.md`
  - `uiux-director/references/companion-skills.md`
  - `uiux-director/references/proactive-use.md`
  - `uiux-director/references/reading-list.md`
  - `uiux-director/references/project-memory.md`
  - `uiux-director/assets/SKILLS.template.md`（新增）
  - `uiux-director/assets/DECISION_LOG.template.md`
  - `uiux-director/scripts/project-memory.mjs`
  - `uiux-director/scripts/test_project_memory.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- 不改其他 skill 的內容，不改 `scripts/install_agent_skills.mjs` 與 `scripts/skill-dependencies.json`。`status --json` 多一個 `projectSkills` 欄位，其他欄位不變。
- 沒有 `product-design/SKILLS.md` 的專案，行為和現在一樣（狀態檢查那行印 `none registered`）。
