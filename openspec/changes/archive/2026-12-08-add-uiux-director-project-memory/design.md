## Context

`uiux-director` 把決定寫在目標專案的 `product-design/`，下一個 session 從文件接著做。現況有四份主要文件（brief、方向、體驗地圖、決策紀錄），加上 review 報告、設計師確認頁、persona 與兩個 HTML 頁面。

2026-12-04 的 build 演練（`watchlist-app`，4 個 build 請求）留下可量的現況：

| 項目 | 實測 |
| --- | --- |
| `DECISION_LOG.md` 大小 | 2,480 → 6,810 字元 |
| AI 寫的紀錄 | 6 筆，平均 667 字元，最長 1,002 |
| Open Questions | 12 列，平均 206 字元，沒有一列被解決 |
| 四份文件合計 | 17,136 字元（方向 7,693、紀錄 6,810、地圖 2,085、brief 548） |

紀錄裡寫的是每個畫面的細節（文案、尺寸、哪個元件），下一個畫面要用到同一個選擇時沒有地方查，只能重讀整份紀錄或重新選。`SKILL.md` 的讀取規則是「In every mode, read the existing documents first」，沒有上限也沒有分層。

限制：`SKILL.md` 不超過 230 行（現在剛好 230）、description 不超過 1024 字元（1021，這次不改）；不改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`；V1–V14、MO1–MO10、C1–C9 與八項決策的編號不變。

## Goals / Non-Goals

**Goals:**

- 做過的細部決定（排版、文字、顏色的用法、字的用法、元件、狀態）變成這個產品自己的規則，下一個畫面直接照做，不必重選也不必再被糾正。
- 規則從對話累積，PM 不需要另外花時間整理；每次記下新規則，回覆用一句話說出來，PM 看得到 AI 學了什麼。
- 每次改畫面要讀的文件有上限，不隨專案年紀變長；歷史一個字都不丟，只是搬到不必每次讀的地方。
- 上限與該做的整理由一支腳本算出來，不靠 AI 自己估。
- 已啟用專案的指示檔區塊會跟上 skill 的版本。

**Non-Goals:**

- 角色與交接（下一個 change）、其他 skill 的調度（第三個 change）。
- 自動把舊紀錄摘要成慣例。摘要會改寫 PM 說過的話，這裡不做；慣例只從新的對話或 `review` 的觀察來。
- 任何外部服務、資料庫或向量索引。

## Decisions

### 細部決定放在新的一份文件 DESIGN_CONVENTIONS.md，不放進方向文件

`DESIGN_DIRECTION.md` 是選定的方向（概念、原則、八項決策、token），很少變。細部規則會一直增加，放進去會讓方向文件變長、每次修改都像在改方向。所以另立 `product-design/DESIGN_CONVENTIONS.md`（設計慣例），兩者的分界：改了會讓整個產品看起來不同的是方向（走 Authority 的方向變更）；「這類東西在這個產品都這樣做」是慣例。

格式是六個固定的段落，各一張表，一列一條、一句話：

| 段落 | 編號前綴 | 放什麼 |
| --- | --- | --- |
| Layout | `LAY-` | 主要操作放哪、清單與表格怎麼排、留白與對齊的固定做法 |
| Wording | `WORD-` | 按鈕與標題的寫法、稱呼、數字與單位、錯誤與空狀態的語氣 |
| Color Use | `COL-` | 哪個顏色角色用在哪、什麼不用顏色表示 |
| Type Use | `TYPE-` | 哪個字級角色用在哪、粗細與數字的用法 |
| Components And Patterns | `COMP-` | 同一種需求固定用哪個元件或做法 |
| States And Feedback | `STATE-` | 空、載入、錯誤、成功各怎麼呈現 |

欄位：`ID`、`Convention`、`Example`（看得到它的畫面）、`Exceptions`（PM 要求不照做的畫面）、`Source`（誰說的或哪些畫面、哪一天）、`Confirmation`、`Since`。最後一個段落 `Retired` 放停用的列（`ID`、`Convention`、`Retired`、`Reason`）。編號在段落內遞增、不重用；前綴避開既有的 `V`、`MO`、`C`。

不採用的做法：把慣例寫進 `EXPERIENCE_MAP.md` 的各畫面條目（查不到跨畫面的規則）；用一份自由格式的筆記（不能數、不能設上限）。

### 慣例從五個時機寫入，確認狀態依來源

| 時機 | 寫成 | 回覆 |
| --- | --- | --- |
| PM 說出一條規則（「以後」「都」「一律」，或直接講「我們的按鈕用動詞開頭」） | `confirmed`，用 PM 的話 | 一句：記成哪一條，之後都照做 |
| PM 糾正一個畫面，而同樣的情況在別的畫面也會出現 | `unconfirmed` | 一句：之後的畫面也會這樣做，只限這一頁的話請說 |
| AI 在第二個畫面做了和先前畫面同一種選擇 | `unconfirmed`，Source 寫兩個畫面 | 不必說；先前畫面條目裡的那一項與它在 Open Questions 的那一段一起移除，慣例本身不開 Open Question |
| PM 明確接受畫面（既有的 Acceptance 規則） | 從這個畫面寫入、畫面上看得到的慣例變 `confirmed` | 沿用既有規則 |
| 設計師的答覆是一條規則；`fix` 在最低層修掉跨畫面的問題 | `confirmed (designer)`；`fix` 依 PM 選的 finding 記 `confirmed`，Source 寫 finding 編號 | 沿用各模式的摘要 |

只限一個畫面的糾正不是慣例，照舊記在那個畫面的條目。判斷「會不會再遇到」由 AI 做，判斷錯的代價很低：`unconfirmed` 的慣例隨時可以被 PM 一句話改掉或停用。

`review` 在專案還沒有 `DESIGN_CONVENTIONS.md` 時，把產品已經在兩個以上核心任務畫面一致在做的事記下來，最多八條，`unconfirmed`，Source 寫「observed in review」與畫面。這讓接手既有產品的第一天就有起點；上限八條是為了不把整個產品抄一遍。

### 決定的先後：這個畫面的已確認條目、慣例、設計原則

做畫面遇到文件沒回答的選擇時：先看這個畫面或元件自己的 `confirmed` 條目，再看慣例，再看設計原則（依順序），最後才回到受眾與證據。`confirmed` 的慣例是已確認條目（Authority 第 1 層）；`unconfirmed` 的慣例為了一致會照做，但和已確認條目或設計原則衝突時讓步，那一列停用並寫明讓給誰。

慣例那一句話不改寫成別的意思：規則變了就停用舊的一列（Reason 寫新列的編號）、用下一個編號寫新的一列，編號永遠代表寫下當時的意思；`Example`、`Exceptions`、`Source`、`Confirmation` 四欄則就地更新。記下或換掉一條慣例不會去改請求範圍以外的畫面；還照舊做法的畫面列進一列由 PM 負責的 Open Question，回覆的那一句話帶出數量。（演練 A 發現原本「改寫那一列」與 SKILL.md 的「不改寫慣例」互相矛盾，且沒有規定既有畫面怎麼處理，2026-12-08 補上。）

照慣例做的選擇不再記進該畫面的條目，也不再開 Open Question：這是紀錄不再線性增加的主要原因。

請求和 `confirmed` 的慣例不同時，照 `build` 的原則不擋：照做，用一句話（算在兩句建議的額度內）說它和哪一條不同，並問這是這一頁的例外還是要改規則。沒回答就當例外：那個畫面的條目記 `confirmed`、該慣例的 Exceptions 加上畫面名稱。同一條有三個例外時，問一次這條還算不算規則。`confirmed (designer)` 的慣例維持既有的較嚴格做法（先說、先問、記理由、開一列給設計師）。

不採用的做法：把違反慣例當成方向變更、先問再做。慣例的數量會很多，每次都擋會讓 `build` 變慢，違反「Let the PM explore」。

### 每類慣例最多 12 條，滿了先整理

六類各 12 條，全份最多 72 條、每條一句話，估計不超過 12,000 字元（未實測；狀態腳本會回報實際字元數）。某一類滿了要再加時，先做其中一件：合併兩條說同一件事的；把可以由 token、共用元件或方向決策承接的那一條移過去，該列停用並寫明移到哪裡；停用沒有畫面在用的。停用的列搬到 Retired，寫日期與原因，不刪除。

### 決策紀錄每筆兩句話，超過 30 列把最舊的原文搬走

- 每筆紀錄的 Change 寫改了哪份文件的哪個條目，Reason 寫為什麼，各一句。文案、尺寸、狀態這些內容在它所屬的文件，不在紀錄重複。
- Entries 超過 30 列時，把最舊的搬到 `product-design/log/<YYYY>.md`（依該筆的日期分年，沒有日期的進 `log/undated.md`），留最新的 20 列。Resolved Questions 超過 20 列時留最新的 10 列，搬到同一份年度檔的 Resolved Questions 段落。
- 搬移是逐行原文搬，不改寫、不摘要、不刪除。`DECISION_LOG.md` 的 Entries 標題下留一行 `Earlier entries: log/2025.md (12), log/2026.md (40)`（Resolved Questions 是 `Earlier answers: ...`），由腳本維護。
- 「append only」的意思維持不變：沒有任何一筆被改寫或刪除。
- 原本依每筆兩句話估計約 250 字元一列。演練 A 實測（2026-12-08，三筆）：690、286、187 字元，平均 388；舊規則下 AI 寫的六筆平均 667。大功能那一筆仍用分號把 token 數量、步數、沒動到的東西、依哪條原則都塞進兩句裡，所以規則補上「約 300 字元」與不該寫進紀錄的清單（文件已經寫的內容、token 名稱與數量、沒動到的東西、怎麼檢查的、哪條原則或慣例決定細節）。以 300 字元計，30 列約 9,000 字元，是這份文件 Entries 的上限。演練 B 實測（2026-12-08，補上規則之後、同樣是「把已規劃的功能做出來」的請求）：一筆 402 字元（演練 A 同類請求是 690），共用的待確認列 213 字元（演練 A 是 636）。402 仍高於 300：多出來的是每份文件後面那句「做了什麼」（改為 active、補上哪一列、哪幾項移到慣例），所以規則再補上「指到文件與標題就好，不寫在那裡做了什麼」；這一條補上之後沒有再量。

門檻 30／20 的理由：留 20 列足以涵蓋最近幾週的來龍去脈；30 才搬，讓搬移每十筆左右才發生一次，不是每次都搬。

不採用的做法：把舊紀錄摘要成一段（會改寫 PM 與設計師說過的話，之後無法對質）；依日期（例如 90 天）搬（活躍專案 90 天內就可能有上百筆）。

### Open Questions 靠三件事不再堆積

1. 還沒確認的慣例不開 Open Question：`Confirmation` 欄就是紀錄，由狀態腳本計數。只有真的有問題要問（還有畫面照舊做法、和原則衝突）才為慣例開一列。一個請求留下的未確認條目共用一列，而且只寫一行：畫面、幾項、在哪份文件的哪個標題，不重抄條目內容。（演練 A 實測：一個大功能請求開了 4 列，其中共用的那一列 636 字元，把七項內容與慣例都重抄了一遍；待確認從 12 列變 16 列，是這份文件變長的主因，2026-12-08 改成現在的規則。）
2. 等 PM 的數量＝由 PM 負責的列數＋還沒確認的慣例數；達到八時，在結果之後用一句話提議一次看完（算在既有的「每則回覆最多一個提議、每個 session 每種一次」之內，也是那則回覆唯一的問題；同時有別的提議到期時，它排在會增加工作的三種提議之前：設計師確認、第一次健檢、起草設計原則。演練 B 實測：等 PM 的事有 18 件，但那次 build 剛好做出第五個畫面，「建議健檢」依表格順序排在前面，一次看完沒被提出，做完變成 24 件，所以改了順序）。PM 同意後，一則訊息編號列出：先列還沒確認的慣例（每條就是它那一句話，回答一次就涵蓋所有照它做的畫面），再列每一列與 AI 目前的做法；PM 用編號回答（「都可以」「3 不要」）；回答到的列搬到 Resolved Questions，對應的慣例與條目改 `confirmed`。
3. 列出之前，先把條目已經不存在的列（畫面被移除、條目被改寫）搬到 Resolved Questions，Answer 寫 `no longer applies` 與原因。

### 每次改畫面只讀五份核心文件

| 一定讀 | 用到才讀 |
| --- | --- |
| `PRODUCT_BRIEF.md`、`DESIGN_DIRECTION.md`、`DESIGN_CONVENTIONS.md`、`EXPERIENCE_MAP.md`、`DECISION_LOG.md` | `log/`：有人問某個決定的原因或時間，或現在的條目和較早的決定看起來矛盾時；`reviews/` 最新一份：`review`、`fix`、`designer-check`；`designer-checks/` 最新一份：`designer-check`；`PERSONAS.md`：persona 走查；`direction-comparison.html`、`color-system.html`：方向或顏色要改時；`references/` 的截圖：做參考研究時 |

五份核心文件各有界限：brief 很少變；方向只在方向變更時變；慣例最多 72 列；紀錄由搬移限制；體驗地圖隨功能數量成長，這是產品本身的大小。核心文件合計超過 60,000 字元時，狀態腳本會說哪一份最大。

不採用的做法：小修改只讀其中兩三份。規則變複雜，省下的量有限，而且漏讀地圖的代價（把入口放錯）比多讀幾千字高。

### 上限與整理由 project-memory.mjs 算，每個 session 跑一次

新增 `uiux-director/scripts/project-memory.mjs`（Node 內建模組、不連網、不需安裝）。每個 session 第一次執行模式時跑 `status`，取代 AI 自己數列數，也取代 `SKILL.md` 裡手動下的兩個 git 指令。`rotate` 做搬移，`refresh-block` 換掉過期的指示檔區塊。沒有 Node 時照 `project-memory.md` › Without The Script 手動做（讀檔數列數、下兩個 git 指令、手動搬移並核對）。

腳本只寫三種檔案：`product-design/DECISION_LOG.md`、`product-design/log/*.md`（`rotate`）、目標專案根目錄已經有區塊的 `AGENTS.md`／`CLAUDE.md`（`refresh-block`）。它不建立指示檔、不改區塊以外的文字、不碰其他文件。

舊格式的紀錄（決策寫成條列而不是表格、標題是 Decisions 而不是 Entries）照樣能數能搬：一個最上層的條列項目連同它縮排的續行算一筆。

### 指示檔區塊帶版本號，比較舊的才換

`agent-pointer.snippet.md` 在開頭標記的下一行加 `<!-- uiux-director:block 2 -->`。專案裡的完整區塊沒有版本行或數字比較小就是過期，`refresh-block` 把兩個標記之間換成新的，回覆用一句話說。數字比較大表示專案是用更新的 skill 寫的：不動，並說安裝的 skill 比較舊。只比數字不比全文，避免兩個版本的 skill 互相覆蓋。

一致性測試記著目前版本號與區塊內容的雜湊：改了區塊卻沒加版本號，測試會失敗。

setup 區塊（還沒有 `product-design/` 時用的那一種）帶著 `Status:` 行，不在這個比較範圍內；它在文件建立時由既有規則換成完整區塊。

### 一致性檢查變成 repo 裡的測試

`uiux-director/scripts/test_skill_consistency.test.mjs` 以 `node --test` 執行，檢查：`SKILL.md` 行數不超過 230；description 不超過 1024 字元且含八個必要的詞與「without being named」；`SKILL.md`、`README.md`、`references/`、`assets/` 裡每個相對連結都指到存在的檔案；每個寫成「檔名 › 標題」並指向 skill 內 Markdown 檔的參照，標題存在；V1–V14 與 MO1–MO10 在各自的清單各出現一次；`SKILL.md` 的 Resource Map 列出 `references/` 的每一份檔案；指示檔區塊的版本號與雜湊。之前這些是每次手寫的臨時腳本，會隨 scratchpad 被清掉。

### SKILL.md 用搬移換空間，Document Language 的步驟移到參考檔

三段步驟搬到參考檔，`SKILL.md` 各保留標題與一段摘要（其他檔案以「SKILL.md › Document Language」「SKILL.md › The Designer」「SKILL.md › Build, step 5」引用，標題與步驟編號不能消失）：

- Document Language 的六個步驟搬到 `references/project-memory.md` › Document Language。
- The Designer 的四個步驟搬到 `references/designer-check.md` › The Designer Line。
- Build 步驟 5 的五種建議情況，觸發條件留在 `SKILL.md`，各自的建議內容搬到 `references/build-rules.md` › Director Advice。

後兩段原本打算留到下一個 change，但只搬 Document Language 時字元數會比原本多 1,738，所以提前做。文件表加一列慣例、`DECISION_LOG.md` 那一列補上搬移；規則改兩條（Read before UI work、Check that they are current 併入狀態檢查）、加一條（Learn the product）；Resource Map 加一行。完成後不超過 230 行，字元數不超過現在的 42,908（實作後實測 220 行、42,906 字元）。

## Implementation Contract

**行為（使用 skill 的人會看到的）**

- 專案的 `product-design/` 多一份 `DESIGN_CONVENTIONS.md`；PM 說了規則或糾正了會重複的做法，回覆會有一句話說記成哪一條。
- 之後的畫面照慣例做，回覆裡說明結果的那一句會提到慣例編號；照慣例做的選擇不再出現在 Open Questions。
- `DECISION_LOG.md` 的 Entries 不會超過 30 列；更早的在 `product-design/log/<YYYY>.md`，原文不變。
- 待確認累積到八列時，會被問一次要不要一次看完。
- `CLAUDE.md`／`AGENTS.md` 裡的舊區塊會被換成新版，並被告知。

**腳本介面**

```
node project-memory.mjs status <project-root> [--json]
node project-memory.mjs rotate <project-root> [--dry-run] [--json]
node project-memory.mjs refresh-block <project-root> [--dry-run] [--json]
```

- `<project-root>` 是含有 `product-design/` 的資料夾。
- `status --json` 的形狀：

```json
{
  "productDesign": "<absolute path>",
  "documents": [{ "file": "DESIGN_DIRECTION.md", "exists": true, "characters": 7693 }],
  "coreCharacters": 17136,
  "log": {
    "shape": "table",
    "entries": 8, "entryLimit": 30, "entryKeep": 20,
    "openQuestions": { "total": 12, "byOwner": { "pm": 10, "engineering": 2 } },
    "resolved": 0, "resolvedLimit": 20, "resolvedKeep": 10,
    "archives": [{ "file": "log/2026.md", "entries": 40, "resolved": 10 }]
  },
  "conventions": {
    "exists": true, "active": 14, "unconfirmed": 4, "retired": 1, "topicLimit": 12,
    "byTopic": { "Layout": 3, "Wording": 5, "Color Use": 2, "Type Use": 1, "Components And Patterns": 2, "States And Feedback": 1 }
  },
  "waitingForPm": { "total": 14, "openQuestions": 10, "conventions": 4, "limit": 8 },
  "freshness": { "checked": true, "commitsSince": 12, "lastChanged": "2026-11-21" },
  "instructionBlock": [{ "file": "CLAUDE.md", "state": "outdated", "version": 1, "current": 2 }],
  "due": ["confirm-open-questions", "refresh-block"]
}
```

- `log.shape` 是 `table`、`bullets` 或 `missing`。`freshness.checked` 為 `false` 時帶 `reason`。`instructionBlock[].state` 是 `no-file`、`no-block`、`setup`、`current`、`outdated`、`newer`、`broken`（兩個標記不成對，腳本不動它）其中之一。
- `due` 的值與條件：`rotate`（Entries 超過 30 或 Resolved Questions 超過 20）、`confirm-open-questions`（`waitingForPm.total` 達 8：owner 以 PM 開頭的列數加上還沒確認的慣例數）、`refresh-block`（任一檔案是 `outdated`）、`conventions-full:<topic>`（該類達 12）、`documents-behind`（`commitsSince` 達 10）、`core-size`（核心文件合計超過 60,000 字元）。
- `rotate`：搬移前後，留下的列數加搬走的列數等於原本的列數，搬走的每一行在年度檔裡逐字相同；不成立時不寫任何檔案並以 2 結束。沒有超過門檻時不寫檔，回報 `nothing to rotate`，以 0 結束。`--dry-run` 只回報會搬幾列到哪些檔案。
- 結束代碼：0 成功；1 用法錯誤或找不到 `product-design/DECISION_LOG.md`；2 搬移核對失敗。

**失敗時**：找不到 `DECISION_LOG.md`、參數不對、無法寫入時以非 0 結束並在 stderr 說明；不留下寫到一半的檔案（先寫年度檔的暫存檔與紀錄的暫存檔，核對後才改名）。

**驗收**

- `node --test uiux-director/scripts/test_project_memory.test.mjs` 通過，涵蓋規格 Project memory status script 的各個情境（表格與條列兩種格式、搬移的列數與逐字相同、跨年分檔、沒超過門檻不寫檔、核對失敗不寫檔、區塊的七種狀態、`refresh-block` 不改標記以外的文字）。
- `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 通過。
- 既有測試照舊通過：`node --test scripts/test_install_agent_skills.mjs`、`node --test uiux-director/scripts/test_color_check.test.mjs`、`node --test uiux-director/scripts/test_reference_measure.test.mjs`。
- 兩個全新的 agent 依序演練：第一個在有方向文件的測試專案做三個含糾正的 `build` 請求，檢查 `DESIGN_CONVENTIONS.md` 記到的慣例、確認狀態與回覆的那一句話，並量每筆紀錄的字元數；第二個在新的 session 做第四個畫面，沒有被提醒的情況下照前面的慣例做，且沒有為它們開新的 Open Question。

**範圍**

- 範圍內：`uiux-director/` 的 `SKILL.md`、`README.md`、新舊參考檔、模板、指示檔區塊、兩支腳本的新增與測試；repo 的 `README.md` 與 `docs/skills-usage.md` 的對應說明。
- 範圍外：description、角色與交接、skill 調度、其他 skill 的內容、既有專案舊紀錄的改寫、`docs/skills-guide.html`（三個 change 做完後一起更新）。

## Risks / Trade-offs

- [AI 把只適用一個畫面的糾正記成慣例] → 這種情況記 `unconfirmed`，回覆明說「只限這一頁的話請說」；慣例可以一句話停用，停用的列留在 Retired。
- [慣例和方向文件說同一件事，變成兩個來源] → 模板與參考檔寫明分界；慣例可以由 token、共用元件或方向決策承接時移過去，該列改成指向它。
- [搬移時弄壞紀錄] → 只由腳本做、逐字核對、核對失敗不寫檔；年度檔與紀錄都在 git 裡，看得到差異。沒有 Node 時的手動做法要求搬完核對列數。
- [每筆兩句話寫不清楚一個複雜的決定] → 兩句是 Change 與 Reason 各一句，內容在所屬文件；方向變更本來就會改 `DESIGN_DIRECTION.md` 的條目。
- [區塊被自動換新，團隊成員沒注意到] → 回覆會說；只換兩個標記之間；git 看得到差異；數字比較大時不動。
- [舊格式或手改過的紀錄，腳本讀不出來] → `log.shape` 回報 `bullets` 或 `missing`；讀不出表格時 `rotate` 不動並說明，交由 AI 依手動做法處理。
- [多一份每次必讀的文件] → 慣例最多 72 列；它取代的是紀錄裡平均 667 字元一筆的長段落與逐畫面的待確認列。
