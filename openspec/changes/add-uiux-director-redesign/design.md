## Context

uiux-director 把設計決策存在目標專案的 `product-design/`。規則是只增不刪：`DECISION_LOG.md` 超過 30 筆時，最舊的原文搬到 `log/<YYYY>.md`；慣例改了就退役，編號不重用；移除的功能標 `removed`。做 UI 前只讀五份核心文件，年度紀錄、舊報告、截圖歷史都是遇到才讀。

2026-12-10 檢查「大迭代前的紀錄會不會影響新設計」時發現：舊紀錄本身不會，但改版時有三個缺口。

1. 模式表只有在「沒有 brief」時才進 `discover`。已經有 brief 的產品要整個重新定位，只能走 `build` 的方向變更，一次改一條。
2. 已確認的條目在權威順序排第一。新方向沒碰到的舊慣例會繼續套在新畫面上；慣例只在和新請求衝突時才逐條處理。
3. `DESIGN_DIRECTION.md` 被改寫後，舊版只剩 git。改版後最新的二、三十筆紀錄幾乎都是舊版的決策，每次都會讀到。

限制：`SKILL.md` 不超過 230 行與 44,200 字元（目前 229 行、44,137 字元），description 1021／1024 字元，不改；新參考檔的每個 `##` 段落都要在 `references/reading-list.md` 有位置；不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`；一件事只放一個地方。

## Goals / Non-Goals

**Goals:**

- 已經有 brief 的產品，可以用一次改版重新定位，而不是一條一條改。
- 改版前的文件原樣留在專案裡，PM 和設計師不用 git 也看得到。
- 改版後讀進來的紀錄從改版開始；舊紀錄仍然查得到，`story` 也照樣找得到。
- 改版前的慣例在新方向下不會悄悄繼續生效：一次看完，或在看完之前讓給新方向。
- 跨 session 也記得還有幾條舊規則沒重看。

**Non-Goals:**

- 不新增第九個模式，不改 description。
- 不自動改既有畫面；改版只改文件。
- 不改 `story`：它本來就讀 `log/` 底下的年度檔。不在故事裡特別標出改版分界。
- 不整批重看 `EXPERIENCE_MAP.md` 的每一列；只列新方向會推翻的已確認條目。
- 不處理 `PERSONAS.md` 的重寫：改版時一起封存，下次選擇 persona 走查時照現有規則編輯。
- 不追蹤 `EXPERIENCE_MAP.md` 條目的重看進度；`status` 只數慣例。

## Decisions

### 改版走 discover，不新增第九個模式

改版要做的事（訪談、研究、方向比較、體驗地圖）就是 `discover` 的步驟，差別只在「brief 已經存在」與「先封存」。新增模式要在 `SKILL.md` 多一節、模式表多一列、reading list 多一份清單；`SKILL.md` 只剩 1 行、63 字元的空間（2026-12-10 量測）。做法是模式表加一列「改版 → `discover`, as a redesign」，規則全部放在新的 `references/redesign.md`。

不採用：新增 `redesign` 模式（篇幅放不下，而且步驟和 `discover` 重複）；沿用 `build` 的方向變更一條一條改（就是現在的缺口）。

### 先問要不要當成改版，門檻是概念、客群或三項決定

PM 明說要改版（改版、重新設計、大改、換方向），或一個請求會同時改到設計概念、目標客群或產品目的，或三項以上已確認的方向決定時，問一次：逐條改，還是當成一次改版。少於這個範圍的請求維持現在的方向變更，不問。

「三項」是我定的預設，沒有實測依據。理由是八項決策裡改一兩項通常是調整，改三項以上就接近換方向。演練時記下實際請求改到幾項，之後再調整。

不採用：一律自動當改版（PM 可能只想改兩項）；完全不偵測、只靠 PM 說出「改版」（PM 常常只說「客群換了」）。

### 範圍問題只重開被選的部分

改版先問一題、可複選：目標客群與產品目的／外觀方向／導覽與結構。只跑被選部分需要的 Discover 步驟，其他文件照舊。只選了客群而沒選外觀時，用一句話提醒「現在的方向是照舊客群畫的」，問要不要一起重開。

這讓只換外觀的改版不用重做訪談，只改導覽的改版不用重畫配色。

### 在第一份文件寫入前才封存，由腳本一次做完

封存不在改版一開始做，而是在 PM 確認第一個摘要或選定方向、第一份文件要被改寫之前。改版中途放棄的話，就不會留下一個沒有發生的分界。

封存、搬紀錄、寫分界行由 `project-memory.mjs redesign` 一次做完，驗證通過才寫入，和 `rotate` 的做法一樣。AI 不自己複製檔案、不自己搬紀錄。分界紀錄（哪一天開始改版、封存在哪、PM 的理由）由 AI 在腳本之後寫，因為理由要用文件語言寫 PM 說的話。

封存的檔案：四份核心文件（`DECISION_LOG.md` 除外，它的列會被搬到年度檔）、`PERSONAS.md`、`direction-comparison.html`、`color-system.html`，存在的才複製。資料夾是 `product-design/archive/<YYYY-MM-DD>/`，同一天第二次是 `-2`。`references/` 的截圖、`reviews/`、`history/` 不動，它們本來就按日期保留。

不採用：搬移而不是複製（核心文件改版後還要繼續用，未重開的部分甚至不會改）；只靠 git（PM 和設計師看不到，`story` 也不讀 git）。

### 分界之前的紀錄整批搬到年度檔

`redesign` 把分界日之前的紀錄與已回答的問題原文搬到 `log/<YYYY>.md`，Open Questions 留著。改版後 `DECISION_LOG.md` 從分界紀錄開始，讀進來的都是新版的決策；舊紀錄仍在年度檔，問「為什麼、什麼時候」的時候照現有規則去讀。

`DECISION_LOG.md` 開頭記一行 `Redesign: <日期> (archive/<資料夾>/)`，和 `Screen history: declined`、`Instruction block: declined` 同一種做法，AI 和腳本都不用讀紀錄就知道分界日。再次改版時換成新的日期。

### 舊規則分三組一次看完，需要決定的最多七條

新方向寫好後，同一個 session 內把舊規則一次列出來：改版日之前記下、還沒在這次改版重看過的慣例，加上新方向會推翻、但所在文件沒有被重寫的已確認條目。AI 先分三組：照舊、和新方向衝突（附替代寫法）、需要 PM 決定。PM 回「都可以」就處理前兩組，第三組要點名回答。

需要決定的一次最多七條，和設計師確認的上限一樣，太長的清單只會被略讀。七條以外的留到下一輪。分組讓 PM 不用一條一條讀：照舊的通常是大多數。

沿用現有「一次看完待確認項目」的格式（編號、一行一條、用編號回答），所以 PM 看到的是熟悉的形式。

設計師確認過的不在這一輪改，列出數量並開一個設計師負責的待確認問題，交給 `designer-check`。

### 還沒重看完時，舊慣例讓給新方向

PM 可以拒絕或延後這一輪。延後期間，改版前的慣例和新方向衝突時，`build`、`fix`、`feature-change` 照新方向做，在描述結果的那一句點出是哪一條慣例，但不在這一輪以外把它退役。

理由：PM 確認新方向的時間比舊慣例晚，較晚的確認應該優先；但退役仍要經過 PM。這直接回答了「舊決定會不會影響新產品」：在看完之前就不會。

### 狀態檢查用 Since 與 Source 數出還沒重看的慣例

慣例表本來就有 `Since` 與 `Source` 欄。重看後保留的慣例在 Source 加上 `kept in redesign <日期>`，被取代的會退役。所以 `status` 只要數：在使用中、Since 早於分界日或沒有寫、Source 沒有那段字、而且不是 `confirmed (designer)` 的慣例。大於 0 就列出待辦 `redesign-pass`，下一個 session 會提議重看。

沒有 Since 的慣例算進去：寧可多問一次，也不要讓舊規則漏掉。

### SKILL.md 只加入口，規則放在 redesign.md

`SKILL.md` 加：模式表一列、文件表的 `archive/` 一列、Discover 一句指向 `redesign.md`、Resource Map 一項。規則全部在 `references/redesign.md`，由 reading list 在需要時印出。為了放得下，縮短 `SKILL.md` 既有的文字，不調高上限。

## Implementation Contract

**`project-memory.mjs redesign`**（Node，無相依套件，不連網）

- `node project-memory.mjs redesign <專案根目錄> [--date <YYYY-MM-DD>] [--dry-run] [--json]`，`--date` 預設今天。
- 依序規劃：(1) 封存資料夾 `product-design/archive/<date>/`，已存在時用 `<date>-2`、`-3`；(2) 把 `PRODUCT_BRIEF.md`、`DESIGN_DIRECTION.md`、`DESIGN_CONVENTIONS.md`、`EXPERIENCE_MAP.md`、`PERSONAS.md`、`direction-comparison.html`、`color-system.html` 中存在的檔案原樣複製進去；(3) Entries 裡日期早於 `--date` 的列、Resolved Questions 裡回答日期早於 `--date` 的列，原文搬到 `log/<YYYY>.md`，用和 `rotate` 相同的格式與 `Earlier entries:`／`Earlier answers:` 指標行；Open Questions 不動；(4) 在 `DECISION_LOG.md` 的開頭幾行（`Document Language:`、`Designer:` 等之後、第一個註解或 `##` 標題之前）寫入 `Redesign: <date> (archive/<資料夾>/)`，已經有一行 `Redesign:` 時取代它。
- 寫入前驗證：每份複本和原檔逐位元組相同；保留的列加搬走的列等於原本的列數；每一行搬走的文字在年度檔裡原樣出現。任何一項失敗：什麼都不寫，結束碼 2。所有檔案先寫暫存檔再一起改名，和 `rotate` 相同。
- 結束碼 1、不寫入：沒有 `product-design/DECISION_LOG.md`；`PRODUCT_BRIEF.md` 和 `DESIGN_DIRECTION.md` 都不存在；`--date` 不是合法的 `YYYY-MM-DD`；不認得的參數。
- 文字輸出：封存資料夾、複製了哪些檔、搬了幾筆紀錄與幾筆回答到哪些年度檔、寫入的 `Redesign:` 行。`--dry-run` 開頭說明沒有寫入。`--json` 欄位：`folder`、`copied`（檔名陣列）、`moved`（`entries`、`resolved`）、`files`（每個年度檔的筆數）、`line`、`written`、`problems`。
- 檔頭註解與 `USAGE` 加上 `redesign`；寫入範圍的說明加上 `product-design/archive/`。

**`project-memory.mjs status`**

- 讀 `DECISION_LOG.md` 的 `Redesign:` 行。有的話，文字輸出多一行 `redesign: <date> (archive/<資料夾>/), <n> earlier conventions waiting`，`--json` 多一個 `redesign` 物件（`date`、`folder`、`waiting`）。沒有這一行時不輸出這一行，`redesign` 為 `null`。
- `waiting` 的算法：`DESIGN_CONVENTIONS.md` 中不在 Retired 段落的列，Since 欄的日期早於分界日或沒有日期，Source 欄不含 `redesign <date>`，Confirmation 不是 `confirmed (designer)`。
- `waiting` 大於 0 時 due 加上 `redesign-pass`，說明文字為「earlier conventions wait for the redesign pass」。

**`references/redesign.md`**（新檔）

段落：When To Read、Is It A Redesign、The Scope Question、Keeping The Earlier Version、Going Through The Earlier Rules、Before The Pass Is Done、After A Redesign。內容對應規格的三項需求，回覆裡要說的句子附繁體中文範例。

**接線**

- `references/reading-list.md`：`discover` 清單加一個情況「brief 已經存在、請求是改版」→ `redesign.md` 全檔；Every Mode 加兩個情況：「請求可能是改版」→ `redesign.md › Is It A Redesign`；「`status` 列出 `redesign-pass`，或改版前的慣例和新方向衝突」→ `redesign.md › Going Through The Earlier Rules; redesign.md › Before The Pass Is Done`。
- `references/project-memory.md`：What To Read 表加 `archive/` 一列；The Status Check 的 due 表加 `redesign-pass` 一列；Deciding With Conventions 加一條指向 `redesign.md › Before The Pass Is Done`。
- `assets/DECISION_LOG.template.md`：註解說明 `Redesign:` 這一行。
- `SKILL.md`：見上面的決定；description 逐字不變。

**驗收**

- `node --test uiux-director/scripts/*.test.mjs` 與 `node --test scripts/test_install_agent_skills.mjs` 全過；新測試涵蓋規格 Redesign script and status 的五個情境與範例表。
- `node uiux-director/scripts/reading-list.mjs --check` 通過，`--sizes` 每份清單都在上限內。
- `SKILL.md` 不超過 230 行與 44,200 字元，description 不變；V1–V14、MO1–MO10、C1–C9 編號不變；其他四個 skill `git diff` 為 0 行。
- 全新 agent 演練（見 tasks）。

**範圍外**：`story.mjs`、`screen-history.mjs`、其他 skill、目標專案的既有 UI。

## Risks / Trade-offs

- [AI 分組分錯，把應該改的放進「照舊」] → 三組都列給 PM 看，「都可以」是 PM 看過整張清單後的回答；保留的慣例在 Source 留下 `kept in redesign` 可以追溯。
- [「三項決定」的門檻太高或太低] → 預設值，沒有實測；PM 說「改版」時一律問，不受門檻限制。演練記錄實際數字。
- [改版當天、分界之前已經寫的紀錄不會被搬走] → 只差同一天的幾筆，留在現行紀錄裡不影響權威順序；不為此加時間欄位。
- [沒有 Since 的慣例全部被算成待重看，舊專案的數字偏大] → 寧可多問；重看一次之後就加上 `kept in redesign`。
- [`SKILL.md` 縮短既有文字時改變了規則] → 只縮短說法、不刪規則；一致性測試與演練確認。若縮到不改規則就放不下，停下來問使用者是否調高上限。
- [封存資料夾讓 git 多出檔案] → 都是文字檔，大小和核心文件相同。

## Open Questions

- 「三項決定」與「需要決定的最多七條」是預設值，等真實專案用過再調整。
