# Verification Notes

## 讀取清單上限（task 2.3）

量測指令：`node uiux-director/scripts/reading-list.mjs --sizes`（2026-12-21，`add-uiux-director-design-terms` 之後）。

| 清單 | 改前字元 | 改後字元 | 原上限 | 新上限 |
| --- | --- | --- | --- | --- |
| route | 27,286 | 32,973 | 30,000 | 34,500 |

`route` 清單含 `skill-routing.md` 全文，The Route 與 Offering The Next Station 兩段約 5,000 字元。其他清單都在原上限內，各多了約 657 字元（Every Mode 的 `project-memory.md` › The Status Check 與情況表一列）：Every Mode 24,936／26,000、`build` 90,672／92,000、`direction` 131,924／132,000、`handoff` 30,922／31,000、`review` 77,495／78,000、`discover` 39,352／40,000。`direction` 與 `handoff` 只剩不到 100 字元，下一個 change 加進 Every Mode 的內容會讓它們超過，屆時依實測調高。

## 狀態檢查（task 1.1）

- 先寫的測試在實作前失敗：`SyntaxError: The requested module './project-memory.mjs' does not provide an export named 'readDeclinedOffers'`（0 pass、1 fail）。
- 實作後 `node --test uiux-director/scripts/test_project_memory.test.mjs` 86 pass、0 fail（原本 80 個，新增 6 個：`readRoute`、`readDeclinedOffers`、`walk`、狀態行、只有 story 檔也算 Storybook、`Skill offers declined:` 算標頭行）。
- 寫測試時發現：沒有 `AGENTS.md` 的測試專案本來就有 `write-block` 待辦，所以「路線不加待辦」改成和同一份紀錄、沒有畫面的專案比較 `due`。

## 在 cm-skills 自己的資料夾跑一次（task 4.1）

`walk` 掃到 1,798 個檔案（沒有到 30,000 上限）、5 個 `.storybook/`，耗時 45 ms；判斷為有畫面（54 個 UI 原始檔）、有設計系統、有 Storybook、有原型，下一站 `frontend-product-implementation`。cm-skills 是 skill 的倉庫，不是產品：範本與測試資料夾裡的檔案讓它看起來每一站都有，這是預期的；真正的產品專案才是這一行的對象。

## 檔案層級檢查（task 4.1，2026-12-21）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 276 pass、0 fail |
| `node --test scripts/test_install_agent_skills.mjs` | 58 pass、0 fail |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `spectra validate add-uiux-director-skill-route` | valid |
| `SKILL.md` | 沒有改 |
| 其他 skill 的 `git diff` | 0 行 |
| skill-routing.md 裡 cursor 版的名稱（`native-app-implementation` 等八個） | `grep` 沒有結果；一致性測試確認 The Route 裡每個 skill 名稱都是 cm-skills 的資料夾或列在 Not In cm-skills |

## 說明頁（task 3.1）

- 本機檔加三處：「定了方向之後，它什麼時候開口」表加一列、「該找哪個 skill」段落加 skill 路線圖表（`modes plain route`，第一欄 14%，手機版每格加標籤）與一段例子、CSS 一行。
- claude.ai artifact 以 `shared_live: "org"` 更新，版本 `1797822790-6479` → `1797823356-79a2`；套用前先在本機確認三處修改套到改前檔案後和本機檔完全相同。
- Vercel 重新部署後 `shasum` 與本機檔相同（`157e6e53…`）。
- 1280 與 390 寬度截圖看過，沒有橫向捲動；1280 第一版第一欄過寬、最後一欄擠窄，加了 `.modes.plain.route` 的寬度後修正。
- `scan_ai_tells.mjs`：L4（置中 10 處）與 S4（大圓角 12 處），和改前的檔案相同，不是這次新增。（上一個 change 的紀錄只寫了 S4，L4 也是原本就有的。）

## 沒驗證到的項目

- 沒有用全新 agent 在真實產品專案跑一次，確認提議真的只在時機表的時刻出現、一次回覆只有一個。
- 第 5、6 站做完與否不由檔案判斷，屬於設計上的限制。
