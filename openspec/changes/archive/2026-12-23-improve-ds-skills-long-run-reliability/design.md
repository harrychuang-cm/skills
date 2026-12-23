## Context

兩個 skill 會連續執行數小時，期間一定會遇到對話壓縮或輸出截斷。實測的限制（2026-12-23）：

| 環境 | 限制 | 量測方式 |
| --- | --- | --- |
| Claude Code 壓縮後 | 每個 skill 只留開頭 20,000 字元（含一行 `Base directory` 前言與約 100 字元的截斷說明） | 讀 2026-12-04 session 紀錄中壓縮後重新附上的 skill 內容 |
| Codex 單次工具輸出 | 約 40,000 字元，中段被截掉 | 讀 `~/.codex/sessions` 中讀取 SKILL.md 的輸出 |

目前 SKILL.md：`design-system-to-storybook` 77,957 字元，其中 Gates 從約第 60,000 字元開始；`design-system-extractor` 42,588 字元，Gates 從約第 36,000 字元開始。

`plan_component_batches.mjs --queue` 整份重寫 queue，只讀回固定幾個段落，其他一律丟掉。

## Goals / Non-Goals

**Goals:**

- 壓縮後仍看得到全部 Gates 與長跑協定，並知道要重讀檔案。
- 一次讀取就能讀完整份 SKILL.md，不被 Codex 截斷。
- 元件標成 `done` 前，可由腳本確認能機器判斷的 gate。
- 續跑時只讀下一個元件需要的資料。
- 重跑規劃腳本不遺失人工紀錄。

**Non-Goals:**

- 不改任何 gate 的要求內容，只改它們放在哪裡、怎麼檢查。移到 `references/` 的文字保留原意。
- 不改 `trace_sources.mjs` 的解析，也不改 `plan_component_batches.mjs` 的依賴推論規則或分批邏輯；人工確認的依賴會取代推論結果。批次編號仍會隨重新排序改變。
- 不改 extractor 三支 audit 腳本。
- 不處理內附範本的內容，由 `neutralize-storybook-template` 負責。
- 不自動重裝使用者機器上的 skill 副本。

## Decisions

### 必守規則集中在檔案開頭，並以標記劃界

SKILL.md 分成「常駐規則」與「步驟細節」兩段，以註解 `<!-- standing-rules-end -->` 分界。常駐規則包含：規則如何保持有效、First Actions、長跑協定（僅 to-storybook）、全部 Gates。分界前（不含 frontmatter）不得超過 19,000 字元，留約 1,000 字元給前言與截斷說明。

替代方案：把整份 SKILL.md 壓到 19,000 字元以內。壓縮後完全不會少，但步驟順序也得移到參考檔，AI 要多開一個檔才知道下一步，對短任務反而更差，因此不採用。

### 全檔上限 500 行、36,000 字元

500 行來自 Claude Code 官方建議；36,000 字元低於 Codex 的截斷點，留一成給工具自己加的標頭。超過時把細節移到 `references/`，不壓縮成難懂的短句。

### 寫明何時重讀，並給可自我判斷的條件

SKILL.md 開頭寫明：對話被壓縮或續跑後、或看不到檔案最後的 `Resource Map` 標題時，先從磁碟以每次不超過 250 行重讀，再動手修改。用「看不到最後一個標題」當條件，因為 AI 不一定知道自己被壓縮過。

### 可機器判斷的 gate 由腳本檢查

新增 `audit_storybook_gates.mjs`，輸出形式比照 extractor 的 audit 腳本：列出 Issues 與 Warnings，`--strict` 且有 Issue 時結束碼 1。只檢查檔案裡查得到的事實，不判斷設計好壞。

比對報告無法產生時，理由記在 implementation map 的 `## Design Parity` 表格 `Blocked reason` 欄，腳本視為已裁決。

替代方案：做成 git hook 或 Claude Code hook。只在單一工具生效，且 skill 要支援 Claude Code、Codex、Cursor，因此不採用。

### 續跑改讀單一元件摘要

新增 `next_component.mjs`，從 queue、source trace、implementation map 取出下一個元件的資料。只有摘要指出資料矛盾時才讀整份檔案。與 audit 腳本共用 `lib/queue_records.mjs` 的表格解析。

### 規劃腳本以「合併」取代「覆寫」

重寫 queue 時：Context 中人工填寫的值保留，只更新腳本自己擁有的三個路徑；State Coverage 與任何腳本不認得的段落，照原本的前後位置放回；不在計畫裡的元件列保留在表格最後。

### 互相依賴的元件照 queue 順序做，不互相等待

2026-12-23 review 發現：兩個元件互相依賴時，續跑腳本永遠選不到下一個。用真實專案的 queue 模擬從頭做到完，19 個專案中有 5 個會卡住（例如 cm-linepay 98 個元件只能做到 69 個）。改為：依賴的元件若也直接或間接依賴自己，且在 queue 中排在後面，就不等它。判斷只用 queue 內容，既有的 queue 不必重新產生。

替代方案：由規劃腳本把被打破的依賴寫成新欄位。舊 queue 要先重跑規劃才有效，且人工加的列沒有這個欄位，因此不採用。

### 人工更正的依賴另開一欄

規劃腳本每次重寫 `Depends on`，直接改那一欄會被蓋掉。新增 `Depends on (confirmed)`：有值就取代推論，寫 `none` 代表確認沒有依賴。舊 queue 在 `Depends on` 寫 `none（原因）` 的，重寫時移到新欄位，因為腳本自己不會寫出 `none`。

### 讀表格時不默默漏列

表格中間有空行或說明文字時，後面欄位相同的列仍屬於同一張表；欄位不同的表格不猜，但會印出沒讀到的列數。

### 寫檔時標準輸出只印摘要

`--write` 時印出檔案路徑、總數、待處理問題與下一步，`--full` 印全文。沒有 `--write` 時輸出就是唯一的結果，因此維持全文。

## Implementation Contract

**版面（兩個 SKILL.md）**

- `<!-- standing-rules-end -->` 恰好出現一次；其前（frontmatter 之後）不超過 19,000 字元，並包含 `## Gates` 與所有以 `Gate` 結尾的標題。
- 全檔不超過 500 行、36,000 字元；最後一個二級標題是 `## Resource Map`。
- SKILL.md 提到的 `references/`、`scripts/`、`assets/` 路徑都存在；`references/` 內每個檔案都被 SKILL.md 提到。
- 現有 gate 與流程名稱不變（其他 skill 與文件以名稱引用），包括 `Review Decision Apply Pass`、`Component Expansion Pass`、`Late-Arriving Authoritative Source Pass`、`Collaboration Review And Integration Pass`、`Native UI Capture Pass`、`Design Parity Gate`。

**`audit_storybook_gates.mjs <design-system-package-root> [--product-root <dir>] [--component <name>]... [--strict] [--json]`**

- 預設檢查 queue 中狀態為 `done` 的列；`--component` 改為只檢查指定元件，不論狀態。
- Issue 代碼：`state-coverage-missing`、`state-coverage-unconfirmed`、`parity-report-missing`、`parity-report-unreadable`、`parity-strict-open`、`dependency-unfinished`、`component-doc-missing`、`story-missing`、`autodocs-missing`、`map-entry-missing`。
- Warning 代碼：`state-coverage-layout`（表格不是標準欄位）、`source-url-missing`（queue 有來源網址但 story 沒帶）、`docs-convention`（implementation map 以 `- Component docs convention:` 記錄了腳本無法檢查的文件頁做法）。
- `autodocs-missing` 的例外：同資料夾有同名 `.mdx`，或有匯入該 story 的 `.mdx`。
- 找不到 `Story target` 時，只接受資料夾名或檔名與元件（或其產品檔案）相同的 story。
- 有 Figma 或圖片證據才要求比對報告：看 queue 的 `Design sources` 欄是否有 Figma 網址、`figma:`、圖片副檔名，或在 source trace 中類型為 figma／image 的來源編號（如 `S04`）；欄位為空或 `-` 時改看 source trace 登記給該元件的來源。
- 比對報告位置：`<product root 或 package root>/reports/design-pixel-align/<component>/findings.json`，或 `Design Parity` 表 `Report` 欄指定的路徑。`parityClass` 為 `strict` 且 `status` 為 `open` 或缺少 `status` 的項目算未處理。
- 結束碼：沒有 Issue 或非 strict 為 0；strict 有 Issue 為 1；找不到 queue 或指定的元件為 2，並說明原因。

**`next_component.mjs <design-system-package-root> [--component <name>] [--json]`**

- 選取順序：狀態為 `in-progress` 的列；否則表格中第一個 `queued` 且依賴皆為 `done`、`reused`，或 `blocked`、`deferred`、`out-of-scope` 且 `Decision` 有內容，或互相依賴且排在後面的列；完成檢查對依賴用同一個判斷。
- 輸出：進度統計、該列非空欄位、每個依賴的狀態、狀態清單列、比對報告紀錄、來源列（最多 10 筆）、implementation map 提到它的行（最多 5 筆，每行最多 300 字元）、接著要讀的規格檔。
- 沒有可做的元件時說明原因並列出卡住的元件，結束碼 0；找不到 queue 時結束碼 2。

**`plan_component_batches.mjs --write --queue`**

- 對同一份 queue 重跑後：State Coverage 內容、Context 人工值、自訂段落、計畫外元件列與其狀態都還在；重跑第二次的結果與第一次相同。

**驗收**：`node --test` 跑兩個 skill 的測試檔全過；在 80sJP-Fable 的暫存副本上重跑規劃腳本，狀態清單段落與 41 列都在，audit 列出 cassette-deck 與 poster-sheet 缺比對報告。

**範圍內**：兩個 skill 的 SKILL.md、references、上述腳本與測試。**範圍外**：Non-Goals 所列項目。

## Risks / Trade-offs

- [移動文字時漏掉規則] → 以腳本逐句比對舊版 SKILL.md 與新版 SKILL.md 加 references，找不到的句子逐條確認是刻意改寫。
- [保留長度的限制日後可能改變] → 數字集中寫在測試檔開頭的常數，改一處即可。
- [舊專案的 `done` 元件會一次冒出許多 Issue] → 預設不擋，只有 `--strict` 會失敗；SKILL.md 寫明舊項目要問使用者補做或接受，不得自行補填確認紀錄。
- [`Design sources` 填得不標準時會誤判有無證據] → 只認上述幾種寫法，其餘視為沒有。
