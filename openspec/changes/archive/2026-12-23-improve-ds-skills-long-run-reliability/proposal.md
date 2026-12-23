## Why

`design-system-to-storybook` 與 `design-system-extractor` 跑到一半時，規則會從 AI 的視野裡消失，而 AI 不會發現。實測（2026-12-23）：

- Claude Code 壓縮對話後，每個 skill 只留開頭 20,000 字元。`design-system-to-storybook/SKILL.md` 有 77,957 字元，18 條 Gates 與長跑協定全部排在後面，所以壓縮後一條都不剩；`design-system-extractor/SKILL.md` 有 42,588 字元，Gates 也全部消失。使用者 2026-12-04 的 session 壓縮兩次，之後沒有重讀過 SKILL.md。
- Codex 單次工具輸出約 40,000 字元就截斷中段，`design-system-to-storybook/SKILL.md` 一次讀不完。
- `plan_component_batches.mjs --write --queue` 重寫 queue 時會刪掉紀錄。在 80sJP-Fable 的副本上重跑一次：State Coverage 段落整段消失、Context 已填的欄位被清空、queue 從 41 列變 35 列。而 skill 規定每完成 3 個元件就要重跑它。
- Design Parity Gate 與 State Coverage Gate 只靠 AI 記得。80sJP-Fable 的 cassette-deck 與 poster-sheet 有圖片來源、標成 `done`，卻沒有比對報告，也沒有記錄原因。

## What Changes

- `design-system-to-storybook/SKILL.md` 重排：開頭放「規則保持有效的方法」、First Actions、逐一元件的長跑協定、全部 Gates；工具安裝、範本安裝、implementation map 欄位、驗證與收尾清單等細節移到 `references/`。
- `design-system-extractor/SKILL.md` 同樣把 Gates 移到開頭，post-checkpoint 各流程的細節移到 `references/`。
- 兩份 SKILL.md 都寫明：對話壓縮、續跑、或看不到檔案結尾時，先從磁碟分段重讀再動手。
- 新增 gate 檢查腳本：標成 `done` 的元件缺狀態清單、缺比對報告、比對報告還有未處理的 strict 差異、依賴未完成、缺元件文件或缺 story 時會列出來，`--strict` 時以非零結束碼失敗。
- 新增續跑腳本：只印下一個元件需要的資料，取代每次續跑重讀整份 plan、queue、implementation map。
- 修正規劃腳本：重寫 queue 時保留 State Coverage、Context 已填的值、計畫外的元件列，以及任何自訂段落；人工更正過的依賴（`Depends on (confirmed)` 欄）優先於腳本的推論。
- `trace_sources.mjs` 與 `plan_component_batches.mjs` 加 `--write` 時改印摘要，完整內容在寫出的檔案裡；`--full` 可印全文。不加 `--write` 與 `--json` 的輸出不變。
- 為兩個 skill 加一致性測試，之後改 SKILL.md 若讓 Gates 超出保留範圍、檔案過長、或指到不存在的檔案，測試會失敗。

## Capabilities

### New Capabilities

- `skill-instruction-durability`: 兩個設計系統 skill 的 SKILL.md 版面規則，確保對話壓縮與輸出截斷後，必守的規則仍看得到或會被重讀。
- `storybook-build-gates`: `design-system-to-storybook` 的元件完成檢查、續跑摘要、queue 紀錄保留與腳本輸出摘要。

### Modified Capabilities

(none)

## Impact

- Affected specs: `skill-instruction-durability`、`storybook-build-gates`（皆為新增）
- Affected code:
  - New:
    - `design-system-to-storybook/scripts/audit_storybook_gates.mjs`
    - `design-system-to-storybook/scripts/next_component.mjs`
    - `design-system-to-storybook/scripts/lib/queue_records.mjs`
    - `design-system-to-storybook/scripts/lib/build_records.mjs`
    - `design-system-to-storybook/scripts/test_storybook_gates.test.mjs`
    - `design-system-to-storybook/scripts/test_planner_queue.test.mjs`
    - `design-system-to-storybook/scripts/test_skill_layout.test.mjs`
    - `design-system-to-storybook/references/figma-tooling.md`
    - `design-system-to-storybook/references/storybook-template.md`
    - `design-system-to-storybook/references/implementation-map.md`
    - `design-system-to-storybook/references/component-queue.md`
    - `design-system-to-storybook/references/foundations-and-lockups.md`
    - `design-system-to-storybook/references/component-stories.md`
    - `design-system-to-storybook/references/verification-and-closeout.md`
    - `design-system-extractor/references/post-checkpoint-passes.md`
    - `design-system-extractor/scripts/test_skill_layout.test.mjs`
  - Modified:
    - `design-system-to-storybook/SKILL.md`
    - `design-system-to-storybook/scripts/plan_component_batches.mjs`
    - `design-system-to-storybook/scripts/trace_sources.mjs`
    - `design-system-to-storybook/references/documentation-sync.md`
    - `design-system-to-storybook/references/framework-adaptation.md`
    - `design-system-extractor/SKILL.md`
    - `design-system-extractor/references/native-mobile-projects.md`
    - `README.md`
    - `docs/skills-usage.md`
    - `design-system-extractor/README.md`
  - Removed: (none)
- 內附範本裡的籌碼 K 線內容由另一個 change `neutralize-storybook-template` 處理。
