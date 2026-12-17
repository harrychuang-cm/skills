## Why

uiux-director 靠專案根目錄指令檔裡的一段管理區塊，讓之後的 AI 不用被點名就先讀設計文件、照設計方向做畫面。現在這段區塊只寫進「已經存在」的 `AGENTS.md` 或 `CLAUDE.md`：兩個檔案都沒有時要先問使用者建哪一個，只有一個時不會補另一個。結果是：

- 只有 `CLAUDE.md` 的專案，Codex 與 Cursor 讀不到區塊（它們讀 `AGENTS.md`），在那兩個工具裡不會自動觸發這個 skill。
- 兩個檔案都沒有的專案，區塊要等使用者回答一個額外的問題才會寫；使用者回「先不用」之後就永遠不寫。
- 區塊由 AI 照參考文件手動貼上，沒有腳本，容易漏寫或寫錯位置。

使用者要的是：skill 一開始在某個專案使用，就自動把區塊寫進 Cursor、Claude Code、Codex 會讀的檔案，之後三個工具都能自動觸發。

## What Changes

- **不再先問，直接寫。** skill 在專案開始使用後（選了健檢或定方向、被點名執行任何模式、`product-design/` 文件已存在、或使用者要求啟用），兩個指令檔都要有效：缺的檔案直接建立，寫完用一句話告知寫了哪些檔案、不要的話怎麼移除。**BREAKING**：原本「兩個檔案都不存在時先問要建哪一個」與「做完畫面後再問要不要建」兩個問題移除。
- **兩個檔案各自的寫法。** `AGENTS.md`（Codex、Cursor 讀）一律放區塊。`CLAUDE.md`（Claude Code 讀）已存在時放區塊；不存在時建立成只有一行 `@AGENTS.md` 的檔案，讓 Claude Code 透過引用讀到同一份內容，不會因為多了一個 `CLAUDE.md` 而讀不到 `AGENTS.md` 原有的其他指示。`CLAUDE.md` 已經引用 `AGENTS.md` 而且沒有區塊時，不重複放。
- **新增腳本指令 `write-block`。** `uiux-director/scripts/project-memory.mjs` 新增 `write-block`，一次做完判斷與寫入：有設計文件寫完整區塊，沒有就寫設定區塊並保留已記錄的 `Status:`；可以重複執行，第二次不改任何東西。
- **狀態檢查會補寫。** `status` 發現某個指令檔缺檔或缺區塊時，把 `write-block` 列為該做的事；任何模式第一次執行時就補上。之前只裝了一邊的專案會在下一次使用時自動補齊。
- **保留拒絕的權利。** 使用者說不要或要求移除時，照舊在 `DECISION_LOG.md` 記 `Instruction block: declined`，之後不再寫入；已經有這一行的專案維持不寫。第一次碰到畫面工作時回答「這個專案不用」（`off`）或「這次先直接做」（`deferred`）仍然只寫進已存在的檔案，不建立新檔案。
- **文件同步。** `uiux-director/SKILL.md` 的主動使用段落、`uiux-director/references/proactive-use.md`、`uiux-director/references/project-memory.md`、`uiux-director/references/build-rules.md`、`uiux-director/assets/DECISION_LOG.template.md`、`uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md` 與說明頁改成新的行為。

## Non-Goals (optional)

（寫在 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`：指令檔區塊的寫入時機與方式。兩個指令檔缺檔時直接建立、不再先問；`CLAUDE.md` 缺檔時建立成引用 `AGENTS.md` 的一行；新增 `write-block` 腳本指令與對應的狀態檢查項目；移除「做畫面時詢問是否建立指令檔」這條需求。

## Impact

- Affected specs：`openspec/specs/uiux-director-skill/spec.md`（修改 Agent instruction pointer、First-touch offer、Project activation、Project memory status script；移除 Instruction file question while building；新增 write-block 的需求）
- Affected code：
  - Modified：
    - uiux-director/scripts/project-memory.mjs
    - uiux-director/scripts/test_project_memory.test.mjs
    - uiux-director/SKILL.md
    - uiux-director/references/proactive-use.md
    - uiux-director/references/project-memory.md
    - uiux-director/references/build-rules.md
    - uiux-director/assets/DECISION_LOG.template.md
    - uiux-director/README.md
    - docs/skills-usage.md
    - README.md
  - New：（無）
  - Removed：（無）
- 對已在使用的專案：下一次執行任何模式時，缺的指令檔會被自動建立或補上區塊，並用一句話告知；記了 `Instruction block: declined` 的專案不受影響。
- 不影響：`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`；完整區塊與設定區塊的文字不變，區塊版本號不變。
