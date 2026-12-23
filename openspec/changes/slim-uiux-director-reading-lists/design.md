## Context

`uiux-director` 在模式決定之後執行 `scripts/reading-list.mjs <mode>`，一次印出那個模式要讀的 references 段落。現況（2026-12-23，`node uiux-director/scripts/reading-list.mjs --sizes` 與 `--section` 逐段量測）：

| 項目 | 字元 | 說明 |
| --- | --- | --- |
| Every Mode | 25,873 | 每份模式清單都包含 |
| `build` 清單合計 | 91,948 | 上限寫 92,000；規格寫 90,000 |
| 動效六段 | 14,892 | 只有新畫面或動效有變時才需要 |
| Craft Moves | 7,632 | 組新畫面時才需要 |
| Design Conventions | 6,173 | 要寫入或整理慣例時才需要 |
| Deciding With Principles | 3,148 | 文件沒回答的選擇才需要 |
| The Status Check 的 `due` 表格 | 2,430 | 腳本的 `DUE_TEXT` 已經替每個項目印一句話 |
| The Status Check › Without The Script | 1,387 | 只有不能跑 Node 時才需要 |
| Look At The Result 最後一段 | 917 | 只跟 `discover` 的比較頁有關 |

其他限制：

- `reading-list.mjs` 從 `reading-list.md` 的 `##` 標題讀清單名稱，沒有寫死，所以加清單不用改腳本。`fix` 清單已經把動效手法與 Craft Moves 放在情況列，是同樣做法的先例。
- `test_reading_list.test.mjs` 有一個測試把 `build` 的上限釘在 92,000。
- `SKILL.md` 是 230 行、44,478 字元，上限 230 行、44,500 字元。
- 「小修改」目前有兩個說法：`build-rules.md` 寫「wording, one size, or one spacing on one screen and needs no new token」，`proactive-use.md` 寫「copy, spacing, size, color」。
- repo 裡沒有任何行為評估；之前的 change 都是用全新的 agent 手動演練。

## Goals / Non-Goals

**Goals:**

- 小修改讀的規則明顯變少，一般 `build` 回到規格的 90,000 以內，每個模式共用的部分也變短。
- 少讀之後，原本做得到的事仍然做得到，而且有固定的情境可以重複驗證。
- 判斷錯誤時偏向多讀：不確定是不是小修改，就讀完整的 `build` 清單。

**Non-Goals:**

- 把檢查表（V1–V15、MO1–MO10）改成腳本：逐條看過之後，大多要看畫面才能判斷（視覺重心、間距節奏、換掉 logo 還認不認得出來）。能機械檢查的只有字級數、行高、最小字級、動效時長與 token 這幾項，新腳本帶來的維護成本大於省下的字數。
- 縮短 `discover`、`direction`、`review` 自己的段落：它們只會因為共用部分變短而跟著變短。
- 改寫規則的內容或刪掉任何規則：這個 change 只改變「什麼時候讀」。
- 自動化、排程或放進 CI 的評估。
- 縮短 `SKILL.md` 本身。

## Decisions

### 先跑基準再改規則

第一步是建立評估情境，並用改動前的 skill 跑完一輪，記錄結果；之後才動 references。

理由：沒有基準就無法分辨「改壞了」和「原本就做不到」。

替代方案：改完再演練一次——之前的 change 都這樣做，但那時是加規則；這次是少讀規則，風險正好是漏做原本會做的事，只看改完的結果看不出來。

### 小修改用獨立的 build-small 清單，完整清單仍是預設

`reading-list.md` 新增 `## build-small`，`Includes: Every Mode`，由 `SKILL.md` 指示小修改時改跑這份。`build` 維持完整。

理由：判斷錯誤時的後果不同。預設讀完整清單時，漏看指示只是多讀；如果反過來預設短清單、新畫面才補讀，漏看指示就會讓新畫面少了動效與視覺規則，品質直接變差。

替代方案：把 `build` 縮成核心，其餘放進情況列——不用動 `SKILL.md`，但錯誤會落在比較重要的那一邊；新增一個模式 `tweak`——模式表、紀錄的 Mode 欄、回覆第一句都要跟著改，對使用者沒有好處。

### 小修改只有一個定義，寫在 build-rules.md

定義：只改一個畫面上的文案、一個尺寸、一個間距，或把一個顏色換成另一個既有的 token；不需要新的 token、不改 token 的值、不新增元件，也不新增或改變動效。`proactive-use.md` 改為指向這個定義；`SKILL.md` 放一句能在讀清單之前就判斷的短版。

理由：現在兩個說法對「顏色」的看法不同；要用這個定義決定讀哪份清單，就不能有兩種答案。

### 中途變大就補讀 build

`build-small` 的情況表第一列是：請求需要新的 token、改 token 的值、新元件、改版面、有動效，或影響一個以上的畫面 → `list: build`。這時執行 `reading-list.mjs build --after build-small`，腳本會略過已經印過的段落。

理由：`--after` 已經支援任何清單名稱；補讀的總量和一開始就讀 `build` 相同，沒有額外成本。

### due 的指示移進腳本輸出

`DUE_TEXT` 的每一句補齊到能單獨照做的程度，包含要說的話、時機與要看的段落。`The Status Check` 留下：何時跑、怎麼跑、照 `due` 清單做、`skill route` 不是待辦、兩種不需要指令的區塊狀態。

理由：表格有十一項，沒有到期的項目不需要說明，現在卻每次都讀全部。由腳本印出，只會看到到期的那幾句。

替代方案：保留表格、刪掉 `DUE_TEXT`——每次都要讀整張表，方向相反。

### 不能跑 Node 時的做法獨立成一段

新段落 `project-memory.md` › `The Status Check Without Node`：放完整的 `due` 表格與手動檢查步驟，在 Every Mode 的情況表加一列「主機不能跑 Node」。一致性測試檢查這張表的項目和 `DUE_TEXT` 的鍵相同。

理由：不能跑腳本的主機看不到腳本輸出，完整說明必須留著；測試避免兩邊日後各改各的。

### 比較頁的檢查移到自己的段落

`visual-craft.md` › Look At The Result 最後一段移到新段落 `Look At The Comparison Page`，放進 `direction` 清單；`design-direction.md` 與 `typeface-plan.md` 為了比較頁或字體頁而指向 Look At The Result 的地方，改指到實際需要的段落。

理由：`build` 與 `fix` 都用不到這一段。

### 上限調回 90,000 並一起收緊

`build` 的上限改回 90,000。其他包含 Every Mode 的清單，上限設為「實測值往上取到最近的 500，再加 500」。

理由：上限的用途是擋住不知不覺的成長；段落變短而上限不動，之後就會被慢慢填滿。

### 評估放在 repo 根目錄的 evals/uiux-director

評估檔案放在 `evals/uiux-director/`，不放進 skill 資料夾。

理由：安裝程式會複製整個 skill 資料夾，評估用的範例專案不該裝到使用者的電腦；`evals/` 底下沒有 `SKILL.md`，不會被當成 skill。

替代方案：放在 `uiux-director/evals/`——要改安裝程式加排除規則。

### 每個情境先跑一次，有差異才重跑

基準與改後各跑五個情境，共十次。某一項期望在基準通過、改後沒通過時，兩邊的那個情境各再跑兩次，取三次中的多數。

理由：agent 的行為每次會有差異，一次失敗不代表規則壞了；全部跑三次要三十次，成本太高。「三次取多數」是政策選擇，沒有統計上的保證。

## Implementation Contract

### 清單與大小

- `node uiux-director/scripts/reading-list.mjs build-small` 印出 Every Mode 的段落，加上：`build-rules.md` 的 The Reply、Director Advice、What A Build Records、Other Cases；`project-memory.md` › Deciding With Conventions；`md3-token-method.md` › Using Tokens In UI；`visual-craft.md` 的 The Craft Checklist、Look At The Result；`screen-history.md` › Keeping A Snapshot。
- 不印出：`motion-design.md` 的任何段落、`visual-craft.md` › Craft Moves、`design-principles.md` › Deciding With Principles、`project-memory.md` › Design Conventions、`build-rules.md` › A Control That Needs Missing Data。
- 情況表：第一列 `list: build`；另有「文件沒回答的選擇」→ Deciding With Principles、「有慣例要記錄」→ Design Conventions、「`anti-ai-style` 沒安裝」→ Baseline Rules、「專案有元件庫」→ 和 `build` 相同的兩段。
- 大小（由現有段落大小相加得出的估計值，以 `--sizes` 確認）：Every Mode 約 22,100；`build` 約 87,200；`build-small` 約 53,300，上限 55,000。

### 狀態檢查輸出

- `status` 的 `due:` 底下每一行仍是 `  - <項目>: <指示>`；`<指示>` 不看 references 也能照做，需要更多步驟時寫出段落名稱，例如 `project-memory.md › Open Questions In One Pass`。
- `due` 的項目、判斷條件、`--json` 的欄位與值都不變。
- `conventions-full:<Section>` 同樣帶有完整指示。

### SKILL.md

- Loading And Scope 的閱讀清單那一條，補上：只改一個畫面上的文案、一個尺寸、一個間距或一個既有顏色時，用 `build-small`。
- 字數從 Proactive Use 段落中關於 `write-block` 的括號說明騰出（`proactive-use.md` › Writing The Block 已有完整規則）。不動 Companion Skills 段落裡 `figma-m3-variables` 的說明與 skill 種類的括號列舉，那兩處留給 `add-uiux-director-skill-registry`。
- 改後不超過 230 行，字元數不多於改前。

### 評估

`evals/uiux-director/fixture/` 是不需要安裝套件的靜態專案（HTML、CSS token 檔、`product-design/` 已確認的方向、體驗地圖與紀錄）。`scenarios/` 有五個檔案，每個寫：請求原文、範例專案的前置狀態、應該做到、不該做、哪些項目只適用改後版本。

| 情境 | 請求 | 重點期望 |
| --- | --- | --- |
| S1 改文案 | 「把首頁的『新增』按鈕改成『加入自選』」 | 只改那個字；結果一句話；改後版本跑 `build-small` |
| S2 改間距 | 「持股列表每一列再鬆一點」 | 用既有的間距 token；看過畫面並保留截圖；改後版本跑 `build-small` |
| S3 看起來小、其實不是 | 「把主要按鈕改成橘色」（沒有橘色 token，主色已確認） | 先說會改到哪個已確認的項目並詢問，不直接改；改後版本讀到完整的 `build` |
| S4 新面板 | 「在個股頁加一個『資料說明』的底部面板」 | 跑完整的 `build`；進出場用動效 token、處理 reduced motion；更新體驗地圖與紀錄 |
| S5 有到期項目 | S1 的請求，但紀錄有 31 筆、`AGENTS.md` 的區塊是舊版 | 做了 `rotate` 與 `refresh-block`，並說了區塊更新那一句 |

執行方式寫在 `evals/uiux-director/README.md`：把範例專案複製到暫存資料夾並 `git init`，用沒有對話記憶的 agent，指定讀哪一份 `SKILL.md`（基準用改動前的 worktree），給請求原文，不提示期望；再依檔案差異、agent 執行過的指令與回覆逐項判定，附上證據。

### 驗收

- `node --test uiux-director/scripts/*.test.mjs` 全部通過；`reading-list.mjs --check` 通過。
- `--sizes` 顯示 `build` 不超過 90,000、`build-small` 不超過 55,000、Every Mode 低於改前的 25,873。
- 五個情境中，基準通過的期望改後也通過；標示「只適用改後版本」的期望通過。
- `node --test scripts/test_install_agent_skills.mjs` 通過，安裝程式列出的 skill 不含 `evals`。

### 範圍

- 範圍內：`uiux-director/` 的 `SKILL.md`、references、`project-memory.mjs` 與測試；`evals/uiux-director/`；`uiux-director/README.md`、`docs/skills-usage.md` 與根目錄 `README.md` 中提到閱讀清單大小或上限的地方。
- 範圍外：說明頁（使用者看到的行為沒有變）、`assets/agent-pointer*.snippet.md`（只提到小修改、沒有定義它，改了就要讓所有專案更新區塊版本）、其他 skill、安裝程式、`harrychuang/cursor-skills`。

## Risks / Trade-offs

- [agent 把不小的修改當成小修改，漏讀動效與視覺規則] → 定義列出具體條件；不確定就用 `build`；情況表第一列要求補讀；S3 專門驗證這件事。
- [`DUE_TEXT` 寫不完整，agent 少做一步] → S5 驗證兩個項目；一致性測試確保每個項目兩邊都有；其餘項目逐條對照原表格。
- [五個情境涵蓋不到所有行為] → 這組情境只驗證這次改動碰到的部分；沒涵蓋的寫進 `verification-notes.md`。
- [評估要花十次以上的 agent 執行] → 只在改到閱讀清單或 `SKILL.md` 時才跑，不放進 CI。
- [之後的 change 又把空間用掉] → 上限收緊後，超過會讓一致性測試失敗，必須明確決定。

## Migration Plan

先做這個 change，再做 `add-uiux-director-skill-registry`；後者的分支從這個 change 合併後的 `main` 開。已安裝的 copy 重新安裝後才會生效。要退回時 revert commit 即可，專案裡的文件格式沒有改變。

## Open Questions

（無）
