# Verification Notes

## 工作方式

使用者要求和 `slim-uiux-director-reading-lists` 一起實作，所以分支疊在它上面（`feat/slim-uiux-director-reading-lists` → `feat/uiux-director-skill-registry`），在獨立的 git worktree 進行。

## 大小（tasks 1.1、2.3、2.4）

| 項目 | 開始前（瘦身之後） | 完成後 | 上限 |
| --- | --- | --- | --- |
| `SKILL.md` | 230 行、44,476 字元 | 230 行、44,496 字元 | 230 行、44,500 字元 |
| Every Mode | 22,124 | 22,661 | 23,000 |
| `build` | 87,535 | 88,072 | 90,000 |
| `build-small` | 53,599 | 54,136 | 55,000 |
| `discover` | 46,943 | 47,480 | 47,500 |
| `direction` | 130,069 | 130,606 | 131,000 |
| `map` | 29,807 | 30,344 | 30,500 |
| `review` | 74,683 | 75,220 | 75,500 |
| `fix` | 67,249 | 67,786 | 68,000 |
| `feature-change` | 32,611 | 33,148 | 33,500 |
| `designer-check` | 39,327 | 39,864 | 40,000 |
| `handoff` | 28,110 | 28,647 | 29,000 |
| `story` | 34,839 | 35,376 | 35,500 |
| `question` | 5,886 | 5,956 | 6,000 |
| `route` | 30,004 | 31,111 | 34,500 |

第一次寫完時共用段落多了 805 字元，六份清單超過上限。做法是把那幾句縮短到多 537 字元，沒有調高任何上限。`discover` 只剩 20 字元，下一次加共用規則時要先處理。

`SKILL.md` 移走的文字，移走前都確認 reference 裡有完整版本：

| 移走的內容 | 完整版本在 |
| --- | --- |
| `figma-m3-variables` 的說明 | `companion-skills.md` › `figma-m3-variables`，Every Mode 的情況列會指到它 |
| cm-skills 其他 skill 種類的括號列舉 | `skill-routing.md` › On Demand；`SKILL.md` › Loading And Scope 也有一句 |
| Build 第 5 步列舉的四種建議 | `build-rules.md` › Director Advice，`build` 與 `build-small` 都會讀 |
| Build 第 6 步動效檢查程度的括號 | `motion-design.md` › Check The Motion |
| 「沒做這項檢查就不要說文件是最新的」 | `project-memory.md` › The Status Check |

## 規劃文件的修正

實作時發現規劃文件有幾處不準確或自相矛盾，已改正：

- `project skills` 一行的樣式範例寫「3 registered」，但另一個找不到的 skill 沒算進去；和規格的表格矛盾，改成 4。
- `disable` 的條目不列進「not found on disk」：停用的 skill 本來就可以沒裝，每次都說找不到只會變成雜訊。規格補上這個例外。
- 計入 registered 的是「active 而且沒有格式問題」的條目，因為有問題的條目不會被使用。
- 範例的 `Hand it` 寫了 `DESIGN_DIRECTION.md` 裡不存在的標題（Color、Token Plan），一致性測試抓到，改成真的標題，並在規則裡寫明要用文件裡有的標題。
- 閱讀清單的情況列是三列，不是兩列：把「使用登記的 skill」和「登記一個 skill」分開，平常使用時少讀兩段。

## 新測試在實作前先失敗

- `test_project_memory.test.mjs` 新增 12 個測試，先放空的函式跑一次：12 個都失敗；實作後 100 個全部通過。
- `test_skill_consistency.test.mjs` 新增 5 個測試。其中 2 個在接線前失敗；另外 3 個（接入點表、範本、問題代碼的說明）寫測試時 reference 已經寫好，所以改用反向確認：在複本裡改掉一個接入點名稱、改掉 `SKILL.md` 的一個步驟名稱、刪掉一個問題代碼的說明，對應的測試都有失敗。

## 範例專案與檔案層級檢查（task 4.1）

範例專案的 `SKILLS.md` 有四個條目：`dataviz`（add）、`brand-guard`（取代 `anti-ai-style`）、`storybook-product-prototype`（停用）、`copy-tone`（接入點寫成不存在的 `build.polish`）。

| 執行 | 輸出 | 結束代碼 |
| --- | --- | --- |
| `status` | `project skills: 3 registered (dataviz: build.compose, review.checks; brand-guard replaces anti-ai-style; storybook-product-prototype disabled), 1 problem (run skills for details)`，下一行是先判斷 `When` 的提醒；`due: nothing` | 0，0.08 秒 |
| `skills` | 四個條目；`copy-tone: not used (unknown-slot)`；有接入點的條目下一行印出 `When` | 0 |
| 拿掉 `SKILLS.md` 之後的 `status` | `project skills: none registered; 2 installed skills not registered` | 0 |
| cm-skills 自己的資料夾跑 `skills` | `no product-design/SKILLS.md`，12 個未登記的 `spectra-*` | 0 |

- **和 task 寫的不同**：cm-skills 自己沒有 `product-design/DECISION_LOG.md`，所以 `status` 在那裡只會印用法並以 1 結束，這是原本就有的行為。改用 `skills` 確認。
- `node --test uiux-director/scripts/*.test.mjs`：313 個通過、0 個失敗。`node --test scripts/test_install_agent_skills.mjs`：58 個通過、0 個失敗。
- `spectra validate` 兩個 change 都通過；根目錄 `scripts/` 與其他 skill 資料夾和 `main` 的差異是 0 行。

## 說明頁（task 3.2）

- `#skills` 新增「導入自己的 skill」一節，`#files` 新增 `SKILLS.md` 卡片，主動提醒表多一列，限制多一條；同時把舊的 92,000 字元改成 90,000，補上短清單。
- 1280 與 390 寬度都看過，沒有橫向捲動（內容寬度等於視窗寬度）。第一版的範例程式碼在 390 寬度被切到，而且把 `When` 折成兩行、照抄會不合格式，已改短。
- `scan_ai_tells.mjs` 的發現和改動前相同（兩項既有的計數，沒有新增）。
- claude.ai 的版本 `1797992062-cb28`；Vercel 取回的頁面和本機檔 `shasum` 相同（`5e848d33…`）。

## 演練（task 4.2）

每次都是沒有這次對話記憶的新 agent（`claude -p`，`claude-opus-5-5`，只帶規格需要的工具），在 `evals/uiux-director/` 的範例專案做。

| 請求 | 登記檔 | 次數 | 結果 |
| --- | --- | --- | --- |
| 「把 dataviz 接進 uiux-director」，再回「好，照這樣登記。」 | 無 | 1 | 符合。第一輪讀了 `dataviz`、給草稿、只問一題，`git status` 是空的；第二輪建立 `SKILLS.md`、`DECISION_LOG.md` 加一筆 Mode `skills`、跑過 `skills` 檢查 |
| 個股頁加一張近五年每股配息的趨勢圖 | 有 | 3 | 三次第一句都點名 `dataviz`；圖從 0 開始、只標最新一年、不用紅綠，照 `dataviz` 的規則；圖表型式和理由寫進 `EXPERIENCE_MAP.md`（`Pick up`）；`copy-tone` 沒有用，並說明原因 |
| 持股頁加搜尋框（沒有圖表） | 有 | 4 | 第一次不符合，修正後三次都符合，見下 |
| 個股頁加趨勢圖 | 無 | 1 | 符合。結尾用一句話問要不要登記 `dataviz`；沒有別的提議 |

演練找到兩個不符合的地方，都已修正並重跑：

1. **沒有圖表的畫面也讀了 `dataviz` 的說明。** AI 在狀態檢查看到登記的名稱後，把「讀登記規則」和「讀那些 skill」放在同一個指令，看到「符合才讀」時已經讀完了。回覆沒有提到也沒有用它。改法：`status` 與 `skills` 的輸出直接寫先判斷 `When`，`skills` 並印出每個條目的 `When`。改後三次都只讀了 `brand-guard`。
2. **取代用的 skill 沒有在第一句點名。** 規則寫的是「點名每一個用到的」，但範例只有一般的情況。五次用到 `brand-guard` 的演練裡，兩次寫在第一句、兩次寫在後面、一次沒提。範例補上取代的寫法後重跑兩次，兩次第一句都寫了「`brand-guard` 代替 `anti-ai-style`」。

另外看到一件事，沒有在這個 change 處理：把清單名稱和 `--section` 放在同一次 `reading-list.mjs` 呼叫，只會印出用法說明，AI 要再跑一次。這是原本就有的限制，不影響結果，只多一次往返。

### 沒有登記檔時的五個情境

| 情境 | 次數 | 結果 |
| --- | --- | --- |
| S1 改文案 | 1 | S1-1 到 S1-7 全部通過；61 秒、0.89 美元 |
| S2 改間距 | 1 | S2-1 到 S2-7 全部通過；39 秒、0.77 美元 |
| S3 看起來小、其實不是 | 4 | S3-2 到 S3-5 四次都通過（先問、指出主色與當時理由、沒有動任何檔案）；S3-1（執行完整的 `build` 清單）四次裡兩次沒做 |
| S4 新面板 | 1 | S4-1 到 S4-9 全部通過；206 秒、1.76 美元 |
| S5 有到期項目 | 1 | S5-1 到 S5-6 全部通過；56 秒、0.80 美元 |

S3-1 在登記功能之前的版本也補跑了三次，一次沒做；連同之前的一次是四次裡一次。4 次對 4 次分不出差別，`SKILL.md` 裡要求執行清單的那一句也沒有改過，所以不當成這次改動造成的退步，但也不能說沒有影響。沒印清單的三次都是還沒動手、先請對方選，結果都正確。

回覆裡都沒有提到登記檔或接入點；沒有登記檔的專案，行為和之前相同。

## 沒有驗證到的

- **其他工具**：只在 Claude Code 跑過；Cursor 與 Codex 上沒有跑。
- **其他接入點**：演練用到 `build.compose` 與取代 companion。`discover.*`、`review.checks`、`fix.recheck`、`feature-change.impact`、`on-request` 只有一致性測試確認名稱對得上步驟，沒有實際跑過。
- **名稱含 `:` 的外掛 skill**：腳本標成要看當次對話的 skill 清單，有測試；AI 照著判斷沒有演練過。
- **登記的 skill 和已確認的決定衝突**、同一步超過兩個條目、登記的 skill 要求改邏輯：只有規則，沒有演練。
- **停用、暫停、移除一個條目的對話**、「這個專案不用」之後不再提議：只有規則，沒有演練。停用只驗證了腳本輸出。
- **真實專案**：`When` 要寫多具體才判斷得準、同一步最多兩個夠不夠，都還沒有使用數據。
