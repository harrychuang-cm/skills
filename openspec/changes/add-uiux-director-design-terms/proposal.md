## Why

`DECISION_LOG.md` 的 Reason 欄現在照人說的白話記：設計師說「取消太搶眼了」，紀錄就寫「設計師覺得取消太搶眼」。半年後別人讀紀錄，看不出這是哪一類的設計判斷（視覺層級？主要操作？），也看不出設計師在過程中的專業眼光；換一個人說同一件事，紀錄的寫法又不一樣，很難歸納。

公開版 `harrychuang/cursor-skills` 的 uiux-director 已經加了「把白話記成設計術語」（`references/design-terms.md`）：Reason 用團隊都懂的設計術語寫出背後的設計概念，少見的術語附白話解釋，句尾附上原話。這個做法和 cm 版的規則相容，值得拉回來；cursor 同一個 commit 裡的「決策影片」不在這次範圍。

## What Changes

- 新增 `uiux-director/references/design-terms.md`：什麼時候讀、怎麼把白話寫成術語（說出背後的設計概念、一句最多兩個術語、少見的附白話解釋、不多說對方沒說的判斷、不改誰決定的與範圍、句尾附 30 字以內的「原話：…」、找不到不改意思的術語時直接寫原話）、用在哪裡，以及約二十組常用的白話與術語對照。範例改成 cm 文件一貫的股票 app 情境。
- `DECISION_LOG.md` 的 Reason：從某個人的白話寫出的理由，用設計術語寫並以原話結尾；AI 自己依原則或檢查寫的理由不需要原話。`references/project-memory.md` › Keeping The Log Small 加一條規則，並把範例那一列的 Reason 改成術語加原話；`assets/DECISION_LOG.template.md` 的填寫說明與 Reason 欄提示同步。
- `designer-check` 記錄答案時：確認頁的 Answer 欄保留設計師的原話，每個答案的 `DECISION_LOG.md` Reason 用術語並以原話結尾（`references/designer-check.md` › Record）。
- `story` 的 `why`：沿用紀錄裡的術語並保留白話解釋，紀錄有原話時留在句尾；舊的白話紀錄照原樣用，不替它改寫成術語（`references/story.md` › Writing The Story）。
- `SKILL.md`：Write when deciding 加上「用設計術語、附原話」；Resource Map 加 `design-terms.md` 一行。為了放得下，Designer Check 與 Handoff 兩段拿掉和 Stops 重複的「不改 UI 原始碼、只寫 `product-design/`」那一句（Stops 仍然列出這四個模式）。
- 讀取清單：Every Mode 的情況表加「Reason 從白話寫成、不確定術語」→ `design-terms.md`；`designer-check` 清單加入 `design-terms.md`。新增的文字讓幾份清單超過上限，依實測調高上限（`build` 從 90,000 調到 92,000，兩個測試與 README 的數字同步）並寫進 verification-notes.md。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（claude.ai artifact 與 Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「Log reasons in design terms」：從白話寫成的 Reason 用設計術語並以原話結尾，適用一般決策紀錄、設計師確認的答案，story 的 `why` 沿用術語。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（新增 Requirement「Log reasons in design terms」）。
- 受影響的檔案：
  - `uiux-director/references/design-terms.md`（新增）
  - `uiux-director/references/project-memory.md`
  - `uiux-director/references/designer-check.md`
  - `uiux-director/references/story.md`
  - `uiux-director/references/reading-list.md`
  - `uiux-director/assets/DECISION_LOG.template.md`
  - `uiux-director/SKILL.md`
  - `uiux-director/scripts/test_reading_list.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`（`build` 上限的數字）
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- 不影響其他 skill 的內容；不改任何 script 的行為；已經寫好的 `DECISION_LOG.md` 列不改寫（append only 不變）。
