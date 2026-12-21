## Why

產品第一次加某種做法（第一個到價提醒入口、第一個篩選、第一次的新手引導）時，`uiux-director` 只能憑自己的印象提一個位置，PM 也只能憑感覺同意或反對。已經上架的產品早就試過常見的幾種答案，Mobbin、Page Flows、Pinterest、Dribbble 這類平台把它們整理好了，但這個 skill 從來不去看。

公開版 `harrychuang/cursor-skills` 的 uiux-director 已經加了「找靈感」：在 `discover` 的研究與 `feature-change` 加入產品還沒有的做法時，到設計平台看別人怎麼做，歸納成兩三種做法，畫成一頁決策頁（`product-design/decisions/`）：結論先講，每個選項有用產品自己的字重畫的線框、對使用者與對程式的影響、依據的原則和在哪裡看過，讓 PM 看著選。這是 cm 版本沒有的功能，使用者要求依序拉回的第四項。

## What Changes

- 新增 `uiux-director/references/inspiration-research.md`：什麼時候去看（`discover` 研究時、`feature-change` 加入產品還沒有的做法時、有人要求時；做法已經有、只是改文案樣式、PM 已給參考時不看）、去哪裡看（各平台看什麼、要不要登入）、怎麼看（搜尋字、用使用者自己的瀏覽器時最多約 15 頁、不大量下載不存圖、遇到登入牆就停且從不替人登入或輸入密碼、沒有工具時給搜尋字與連結）、記什麼（每個例子一列、分已上架與概念稿、看到的東西一律不搬進專案或決策頁）、決策頁怎麼寫（一頁一個功能、一到三個決策、結論先講、每個選項的線框與使用者／開發／原則／在哪裡看過、怎麼選、來源與限制、先看過再交）、怎麼選與記錄（誰確認、選了之後更新哪些文件）、限制。例子用股票 app（到價提醒入口）。
- 新增 `uiux-director/assets/decision-board.template.html`：只用 CSS 畫的線框區塊、結論卡、選項卡（建議、已選）、怎麼選、來源表；不載入任何外部資源、不放任何圖片，範例連結一律是 `https://example.com/` 佔位。範例內容換成股票 app 的到價提醒（入口放個股頁標題列、自選股列左滑、或和買賣並排；設定用底部面板或整頁表單）。
- `SKILL.md`：文件表加 `decisions/<YYYY-MM-DD>-<topic>.html` 一列；Discover 第 3 步加「也到設計平台看」；Feature Change 的 Add 加「產品還沒有的做法先出決策頁，由人選」；Resource Map 加 `inspiration-research.md`。為了放得下，「Take references any time」改成指向 reference、assets 清單改成「這個 skill 寫的頁面」、Resource Map 兩行合併。
- `feature-change.md` 加「產品還沒有的做法」一段；`product-research.md` 加一段指向找靈感；`project-memory.md` 的 What To Read 加 `decisions/` 一列；`reading-list.md` 的 Every Mode 加「有人要求找靈感」一列、`discover` 清單加 `inspiration-research.md`（說明改成含設計平台）、`feature-change` 加「產品還沒有的做法」一列，上限依實測調高。
- `test_skill_consistency.test.mjs` 加決策頁範本的檢查：不含 `<img>`、`src=`、`<link>`、`<script>`、`url(` 等外部資源，含結論、建議、線框、怎麼選、需要工程確認、類型標籤、等你選，所有連結都是 `https://example.com/`；`inspiration-research.md` 含「不把看到的搬進專案或決策頁」與「不替人登入、不輸入密碼」兩句。
- `agents/openai.yaml` 的 short_description 加一句找靈感。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（claude.ai artifact 與 Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「Inspiration research and the decision board」：什麼時候到設計平台看、怎麼看與不能做的事、記錄例子的規則、決策頁的內容與交付、選了之後怎麼記錄。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（新增一個 Requirement）。
- 受影響的檔案：
  - `uiux-director/references/inspiration-research.md`、`uiux-director/assets/decision-board.template.html`（新增）
  - `uiux-director/SKILL.md`、`uiux-director/agents/openai.yaml`
  - `uiux-director/references/feature-change.md`、`uiux-director/references/product-research.md`、`uiux-director/references/project-memory.md`、`uiux-director/references/reading-list.md`
  - `uiux-director/scripts/test_skill_consistency.test.mjs`
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- 沒有新的腳本，不影響其他 skill 的內容；不安裝任何東西，也不需要瀏覽器工具（沒有時退回網路搜尋或請人貼連結）。
