## Context

`DECISION_LOG.md` 每一列有 Change 與 Reason 兩句（`references/project-memory.md` › Keeping The Log Small）。Reason 現在怎麼寫沒有規則，實際上多半照對方的白話記（「PM 要求沒有自選股時也要有畫面」），看不出背後是哪一類設計判斷。

公開版 `harrychuang/cursor-skills`（master `c2b986e`，commit `8dc8944`）已經加了 `references/design-terms.md` 與四處接線：`SKILL.md` Write when deciding、`DECISION_LOG.template.md` 的填寫說明與 Reason 欄、`designer-check.md` › Record 第 2 步、`project-memory.md` › Keeping The Log Small。同一個 commit 還有「決策影片」（`story.template.html`、`story.mjs` 一千多行、`said`／`saidBy` 欄位），cm 沒有這套影片架構。

限制（2026-12-21 量測）：

- `SKILL.md` 上限 230 行、44,500 字元，目前 230 行、44,494 字元（`test_skill_consistency.test.mjs` 的 `MAX_LINES`／`MAX_CHARACTERS`）。
- 讀取清單（`node uiux-director/scripts/reading-list.mjs --sizes`）：Every Mode 23,792／24,000、`build` 89,528／90,000、`fix` 69,835／70,000、`map` 31,475／31,500、`designer-check` 36,108／38,000、`story` 36,274／36,500。Keeping The Log Small 在 Every Mode 裡，所以每份清單都會一起變大。
- `build` 上限 90,000 也寫在 `test_reading_list.test.mjs` 與 `test_skill_consistency.test.mjs` 的斷言裡。
- `DECISION_LOG.md` 是 append only：已經寫好的列不能改寫。

## Goals / Non-Goals

**Goals:**

- 從某個人的白話寫成的 Reason，用團隊都看得懂的設計術語說出背後的設計概念，並以 30 字以內的原話結尾，讓紀錄看得出設計判斷、也能回頭對照對方說了什麼。
- 設計師確認的答案也這樣記，紀錄看得出設計師在過程中的專業眼光。
- 術語不艱澀、不多說：少見的附白話解釋、一句最多兩個、不加對方沒說的判斷、不改誰決定的。
- `story` 的 `why` 沿用紀錄裡的術語，不把它改回白話，也不替舊紀錄補術語。

**Non-Goals:**

- 不拉 cursor 的決策影片（`said`／`saidBy` 欄位、時間軸、打字效果、`--music`）；`story.mjs` 與 `story.template.html` 不改。
- 不改寫既有的 `DECISION_LOG.md` 列；舊的白話 Reason 照原樣留著。
- 不改 `designer-check` 確認頁的 Answer 欄與 `DESIGN_CONVENTIONS.md` 的寫法：它們照舊用對方的原話。
- 不加檢查 Reason 是否用了術語的 script 或測試；這是寫作規則，不是可機械驗證的格式。
- 不改其他 skill 的內容。

## Decisions

### 從 cursor 版搬過來，範例改成股票 app

`design-terms.md` 的結構（When To Read、Writing In Terms、The Terms）和規則句子照 cursor 版；範例從購物車、免運、特價改成 cm 文件一貫的股票 app 情境（送出委託、自選股、紅色代表上漲還是錯誤）。對照表裡和情境無關的列（太擠、找不到、字太小…）照搬。

理由：規則本身和產品類型無關；cm 的 README、`project-memory.md`、`build-rules.md` 的例子都是自選股，換回購物車會讓同一份 skill 裡出現兩種情境。

替代方案：保留購物車例子——cm 的讀者會在同一份 skill 讀到兩種產品，例子之間對不起來。

### 原話放在 Reason 句尾，不另開欄位

Reason 以「原話：…」結尾（30 字以內，在自然斷句處截斷並加 …），不在 `DECISION_LOG.md` 加新欄位。AI 自己依原則或檢查寫的理由不需要原話；找不到不改意思的術語時，Reason 直接寫原話。

理由：加欄位會改 `DECISION_LOG.template.md` 的表頭，`project-memory.mjs` 的計數與 rotate、舊專案的紀錄都要跟著處理；放在句尾不動結構，一筆仍然約 300 字。

替代方案：新增 Said 欄——要改 script 與舊紀錄的相容性，超出這次範圍。

### `story` 的 `why` 沿用術語、保留原話

`why` 從當天紀錄的 Reason 縮成一兩句，保留術語與它的白話解釋，紀錄有原話時留在句尾；舊的白話紀錄照原樣用，不替它改寫成術語。cursor 版把原話移到 `said` 欄由影片顯示，cm 沒有這個欄位，所以留在 `why`。

理由：story 的規則是「什麼都不編」；把術語改回白話等於改寫紀錄，替白話紀錄補術語等於加了紀錄沒有的判斷。

### 用 Stops 已經有的句子換出 `SKILL.md` 的空間

Designer Check 與 Handoff 兩段開頭「不改 UI 原始碼、只寫 `product-design/`」和 Stops 第一條重複（Stops 列出 `review`、`designer-check`、`handoff`、`story` 四個模式），拿掉這兩句，換出約 160 字元給 Write when deciding 的「in design terms with the person's own words」與 Resource Map 的 `design-terms.md` 連結。Resource Map 的連結接在 designer-check 那一行，不增加行數。

理由：`SKILL.md` 只剩 6 字元；這兩句是唯一不損失資訊的重複。cursor 版也拿掉了它們。

替代方案：調高 `SKILL.md` 上限——上限是維護者自己的約束，要問過使用者；把 Write when deciding 的補充只放在 reference——每次決策都會用到，應該留在每次都讀的 `SKILL.md`。

### 依實測調高讀取清單上限

新文字放好後跑 `--sizes`，超過上限的清單調高到「實測值加約 1,500 字元」並取整數千或五百；`build` 依 PR #9（cursor-skills）已經做過的決定調到 92,000，兩個測試與 README 的數字同步。前後數字寫進 verification-notes.md。

理由：上限是防止清單無限長的護欄，不是精確預算；新規則屬於每次寫紀錄都要用的內容，放進 Every Mode 是對的位置。

## Implementation Contract

**行為**

- 任何模式寫 `DECISION_LOG.md` 時，Reason 若是從某個人的白話寫成，寫出背後的設計概念（術語），少見術語附白話解釋，一句最多兩個術語，以「原話：<最多 30 字>」結尾；AI 自己的理由不加原話。
- `designer-check` 記錄答案時，確認頁 Answer 欄是設計師的原話，`DECISION_LOG.md` 那一列的 Reason 是術語加原話。
- `story` 的 `why` 保留紀錄的術語與白話解釋；舊的白話紀錄不改寫。
- `node uiux-director/scripts/reading-list.mjs designer-check` 的輸出含 `design-terms.md` 全文；任一模式的輸出含 Keeping The Log Small 的新規則；Every Mode 情況表有一列指向 `design-terms.md`。

**介面與檔案形狀**

- 新檔 `uiux-director/references/design-terms.md`：`# Design Terms`、`## When To Read`、`## Writing In Terms`、`## The Terms` 四個標題。
- `DECISION_LOG.template.md` 的 Entries 表頭不變；Reason 欄提示改成術語與原話的說明。
- `SKILL.md` 行數不增加，字元數 ≤ 44,500。

**驗收**

- `node --test uiux-director/scripts/*.test.mjs` 全過（含連結與 `file › Heading` 檢查）。
- `node uiux-director/scripts/reading-list.mjs --check` 通過，`--sizes` 每份清單在上限內。
- `node --test scripts/test_install_agent_skills.mjs` 通過。
- `grep -n "原話" uiux-director/references/project-memory.md uiux-director/assets/DECISION_LOG.template.md uiux-director/references/designer-check.md uiux-director/references/story.md` 每個檔案都有結果。
- `spectra validate add-uiux-director-design-terms` 通過。

**範圍**

- 範圍內：上面列的 reference、範本、`SKILL.md`、讀取清單、兩個測試的上限數字、三份文件與說明頁。
- 範圍外：`story.mjs`、`story.template.html`、`project-memory.mjs` 與任何 script 的行為；其他 skill；既有專案的紀錄。

## Risks / Trade-offs

- [術語寫得太艱澀或過度詮釋] → 規則限制一句兩個術語、少見的附白話、不加對方沒說的判斷；並保留原話讓讀者自己對照。
- [Reason 變長，超過約 300 字的單列目標] → 原話上限 30 字，術語最多兩個；Keeping The Log Small 的長度規則不變，status 檢查照舊回報超過 400 字的列。
- [讀取清單上限一再調高] → 這次只調到實測值加約 1,500；後面三個 change（skill 路線圖、元件庫、找靈感）各自量測與說明。
- [拿掉 Designer Check／Handoff 段落的重複句後，讀者只讀那一段會漏掉限制] → Stops 是每次都讀的 `SKILL.md` 的一部分，且 `designer-check.md`、`roles.md` › Handoff 本身也寫了不改 UI 原始碼。
