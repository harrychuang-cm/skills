## Context

Code Layer 1.11.0 的 token 綁定是「入口 + 三個 tier 檔」：`tokens.entry.source` 只能有 `@import`，依序匯入 `tokens.tiers[].source`；每個 tier 檔要只有一個頂層 `:root`。建索引（`buildTokenIndex`）逐個 tier 檔讀取，token 的層由它所在的檔決定；寫入（`resolveOperations` 的 `rebind-token`）用 `tier.source` 找檔、只在頂層 `:root` 找宣告；寫入集合、鏡像、AI 允許範圍都從 `tiers[]` 逐層列檔。

3d-storybook 的 `src/savings/tokens.css` 是一個檔放三層，由 `SavingsBowlPrototype.tsx` 匯入。它還宣告在 `.sv-theme`（R2）並有主題區塊（R3），這兩點不在本 change。

瀏覽器端（runtime）已經以入口的 `data-vite-dev-id` 找樣式，在其中找含該 token 的 `:root` 規則；`entry.blocks` 沒有被 runtime 使用。所以入口換成 token 檔本身時，runtime 不用改。

## Goals / Non-Goals

**Goals:**

- 綁定能描述「三層同一個檔」，建索引、寫入、預覽、驗證、還原、鏡像、AI 範圍都正確，ref 層仍然不能寫。
- 推導腳本能找出這種檔，包括由元件模組匯入的。

**Non-Goals:**

- `:root` 以外的選擇器、主題區塊、帶預設值的 `var()`（R2、R3、R5）。
- 混合寫法（兩層同檔、一層另一檔），或一個綁定多個 token 檔。

## Decisions

### 綁定寫法：tier 不寫 source 就代表在入口檔裡

不新增鍵。`tokens.tiers` 每一項都不寫 `source` 時，config 正規化成每一層的 `source` 都等於 `entry.source`、`mirror` 都等於 `entry.mirror`，並記 `config.tokens.layout = "single-file"`；每一項都寫則是 `"tier-files"`（原本的行為）。其他組合在 config 階段就拒絕。這樣寫入路徑（`tier.source`）不用改，`sourceFor` 以絕對路徑去重，同一批改兩層只解析、寫一次檔。

替代方案：新增 `tokens.file` 鍵。會讓兩種寫法的程式分岔更多，而且和 `entry` 意義重疊，不採用。

### 建索引：single-file 時用名稱前綴決定層

`buildTokenIndex` 在 single-file 時跳過入口的 `@import` 檢查，只解析這個檔一次；頂層規則的要求與 tier 檔相同（只有一個 `:root`、沒有 at-rule）。每個 `--<prefix>-(ref|sys|comp)-` 宣告的 `tier` 取自名稱、`writable` 取自那一層的設定、`tierNameOk` 恆為 true；沒有層前綴的 custom property 不放進 token 表，記診斷 `token-without-tier`（每個名稱一次）。`files` 只列這個檔一次（id `tokens:file`、role `tiers`、`tiers` 列出三層、`writable` 是任一層可寫），`entry.devId` 是這個檔的 realpath，`entry.blocks` 每層一項、`rootRuleIndex` 都是 0。鏡像比對以 source 去重。

### 逐層列檔的地方去重

`transaction.mjs` 的寫入集合與鏡像清單、跑綁定檢查前建立的候選樹（`buildCandidateTree` 逐一複製的 token 檔）、`syncMirror` 的配對、`scope-gate.mjs` 的 `tokenSources` 與 `mirrors`：都改成以路徑去重。`runs.mjs` 的 `knownStylesheets` 本來就是 Set，不用改。tier-files 寫法下這些清單本來就沒有重複，行為不變。

### AI 範圍關卡逐層比對宣告

`judgeWorkCopy` 對 role 為 `token-source` 的檔，在 single-file 時另外比對每個 custom property 的值：值改變的宣告，若它的層（依前綴）不可寫，記 `tier-not-writable` 違規。只在 single-file 套用，tier-files 的行為（不可寫的 tier 檔本來就不在允許範圍）不變。名稱集合改變仍是 `token-set-changed`。

### 推導：找三層同檔的 token 檔

`derive_binding.mjs` 多一個 `findSingleFiles`：專案內、沒有 `@import`、頂層 `:root` 規則裡宣告了同一前綴至少兩層 token 的 CSS 檔，而且不是某個多檔入口匯入的 tier 檔。排在多檔入口之後成為候選（多個候選時照舊要人確認）。草稿的 `tokens` 是 `entry.source` 加上不寫 `source` 的 tiers（comp 可寫）。證據列出匯入它的模組：專案原始碼裡 `import` 這個 CSS 路徑的檔（相對路徑解析後相同），以及 preview 有沒有載入它。

## Implementation Contract

- 行為：三層同檔的綁定通過驗證；`GET /index` 的 token 表依前綴分層；comp（以及打開時的 sys）可以在檢視器換 token、套用、驗證、還原；ref 與未打開的 sys 被拒絕 `tier-not-writable`；AI 結果改到不可寫層的宣告被拒絕 `tier-not-writable`；元件匯入的 token 檔在載入它的 story 裡可以編輯。
- 介面：綁定沒有新鍵；`config.tokens.layout` 是 `"single-file" | "tier-files"`（內部）；索引的 `tokens.files` 在 single-file 時是一項 `{ id: "tokens:file", role: "tiers", tiers, source, mirror, writable, diskHash, singleRoot, tokenCount }`；診斷 `token-without-tier`；AI 違規碼 `tier-not-writable`。
- 失敗：混合寫法與「tier 有 mirror 沒 source」是 `config-invalid`；檔案有第二個頂層規則時 token 編輯停用並列出問題，不寫任何檔。
- 驗收：新測試檔 `test_single_token_file.test.mjs` 涵蓋規格的四個 Example 表與兩層同批寫入、鏡像、還原；`test_agent_scope_gate` 加 single-file 的關卡案例；`test_derive_binding` 加由元件匯入的單檔專案；全套測試除了既有的 `test_patcher` real files 之外全過；3d-storybook 複本上 `run_combined_browser.mjs` 改用單檔 token 通過。
- 範圍：只動上面列的伺服器模組、推導腳本與文件；runtime 與 manager 不改。

## Risks / Trade-offs

- [推導把文件產生的 CSS（例如設計系統文件頁的樣式）誤認為單檔 token] → 只在沒有多檔入口時才會被選為提案，多個候選時照舊要人確認；證據寫出匯入它的模組，讓人判斷。
- [single-file 下 sys 打開後整個檔都在寫入集合] → 寫入仍經 `resolveOperations` 逐個 token 檢查層級；AI 關卡逐宣告比對，不可寫層的改動被拒絕。
- [3d-storybook 在本 change 之後仍不能編輯] → 預期中；R2、R3、R5 之後才能。瀏覽器實測用 `:root` 的最小單檔。
