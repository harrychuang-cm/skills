## Why

`uiux-director` 目前幾乎是被動的：要 PM 講到「設計方向」「UX 健檢」這類詞，或專案裡已經有它寫的指示區塊，AI 才會照設計方向做事。PM 平常只會說「幫我加一個頁面」「改一下這個畫面」，這時候很容易沒用到這個 skill，畫面就在沒有方向、沒有檢查導覽深度的情況下做出去。

另外，用 Spectra（或 OpenSpec）管理變更的專案，功能為什麼加、加在哪裡、做完有沒有更新體驗地圖，分散在 `product-design/` 與規格資料夾兩邊，沒有互相提到，知識沒有累積起來。

## What Changes

**主動使用**

- description 改成：只要請求會新增或更動產品的畫面、頁面、流程、導覽或功能入口，不必點名就適用；加入日常說法的觸發詞（做畫面、加頁面、改 UI），維持在 1024 字元內。
- 專案裡還沒有 `product-design/`、PM 也沒點名 skill 時，第一次遇到畫面相關的請求，先問一次：先定方向、先健檢現有畫面、這次先直接做、或這個專案不用。答案寫進專案根目錄指示檔（`AGENTS.md`、`CLAUDE.md`）的區塊，同一個專案不會每次都問。
- 新增「啟用」動作：PM 或主管說「在這個專案啟用 uiux-director」時，只寫入一個尚未開始的指示區塊，不做訪談。把這個檔案 commit 之後，團隊每個人的 AI 第一次碰到畫面工作都會主動提出。
- 已有設計文件的專案，指示區塊加強為：凡是新增或更動畫面、導覽、功能入口，不必 PM 要求就用對應的模式；並列出主動的時機（做完畫面看一遍、加功能前先講影響、畫面累積到五個以上還沒健檢或 PM 提到上線、demo、交接時提議健檢）。
- 主動的提醒有上限：一次回覆最多一個提議、同一個提議一個 session 只提一次、PM 說不用就停。後端、資料、腳本、測試這類沒有畫面的工作完全不觸發。護欄只建議、不阻擋的原則不變。

**與 Spectra／OpenSpec 的變更流程連結**

- 偵測專案有沒有規格資料夾（讀 `.spectra.yaml` 的 `spec_dir`，沒有就看 `openspec/`）。沒有就什麼都不做，這個連結是選用的，不是相依。
- 有的話問一次要不要在規格資料夾的 `config.yaml` 加規則：之後的變更提案只要動到畫面、導覽或功能入口，就要寫出體驗影響（層級、入口位置、前後步數、有沒有超過深度或導覽上限），任務清單最後要有更新體驗地圖、渲染後檢查、寫決策紀錄這三項。規則放在標記之間，重跑只換這一段，不動團隊自己的規則。答案記在 `DECISION_LOG.md`，拒絕後不再問。
- `feature-change` 做完影響檢查後，專案有規格資料夾時提議走變更提案，並整理一份交接內容（做什麼、為什麼、完成條件、層級、入口、前後步數、PM 選的方案、要連結的設計方向條目）給 `/spectra-propose`；PM 也可以選直接做。走提案時功能登記表先記為 `planned` 並寫上變更名稱。
- 變更驗證或封存前的收尾檢查：重數核心任務步數、對有變動的畫面跑工藝清單、更新體驗地圖的目前步數與功能登記表、在 `DECISION_LOG.md` 寫一筆並寫上變更名稱。
- 兩邊各管各的：`product-design/` 放使用者、設計方向、導覽與設計決定，規格資料夾放功能行為與變更的理由和任務，用變更名稱互相指到，不複製內容。改文案、調間距這類小修改不需要開變更。

## Non-Goals (optional)

（寫在 design.md 的 Goals / Non-Goals）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: description 的適用範圍與觸發詞、沒點名時的模式判斷、專案指示區塊的內容與狀態；新增主動提議的規則、專案啟用、與規格變更流程的連結（config 規則、feature-change 交接、收尾檢查）

## Impact

- Affected specs: `uiux-director-skill`（修改 Installable skill identity、Mode resolution、Agent instruction pointer；新增主動使用與規格變更連結的需求）
- Affected code:
  - Modified: uiux-director/SKILL.md
  - Modified: uiux-director/assets/agent-pointer.snippet.md
  - Modified: uiux-director/assets/DECISION_LOG.template.md
  - Modified: uiux-director/assets/EXPERIENCE_MAP.template.md
  - Modified: uiux-director/references/feature-change.md
  - Modified: uiux-director/README.md
  - Modified: uiux-director/agents/openai.yaml
  - Modified: README.md
  - New: uiux-director/references/proactive-use.md
  - New: uiux-director/references/spec-changes.md
  - New: uiux-director/assets/agent-pointer.setup.snippet.md
  - New: uiux-director/assets/spec-rules.snippet.yaml
  - Removed: (none)
- 不修改 scripts/install_agent_skills.mjs、`anti-ai-style`、`ds-governance`，也不修改任何 `/spectra-*` skill；不新增相依。
