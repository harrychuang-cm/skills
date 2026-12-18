## Why

`add-code-layer-3d-inspection`（模板 1.6.0）讓 Code Layer 能在 Storybook 裡點選 3D 物件、看到它的色票與來源，但 3D 選取是唯讀的，AI 修改也刻意關掉。2026-12-18 使用者在 3d-storybook 問「為什麼不能使用 AI 的功能」，決定繼續做第 4 步：讓 AI 修改 3D 物件，結果和 CSS 的 AI 修改一樣可以還原。

難處在於 3D 的真正來源不是文字檔。3d-storybook 的顏色存在每個 `blender/source/<物件>.blend` 的材質裡（材質名 `clay-<色票>`），網頁載入的 `models/<物件>.glb`、`models/manifest.json` 與 `previews/<物件>.png` 都由 `blender/export.py` 從 `.blend` 產生；`blender/clay.py` 的 `PALETTE` 只在建立新物件時使用。Code Layer 啟動的 AI（Claude Code）只有檔案工具、沒有 shell，既不能開 Blender，也不該直接改二進位檔或產生的檔案。

## What Changes

- AI 對 3D 只能做兩種、可以驗證的修改：
  1. 改色票檔裡既有色票的色碼（只能改值，不能增刪、改名或動區塊外的文字）；
  2. 在結果檔裡宣告「把某物件（某部件）的某色票換成另一個既有色票」（`assign`）。
- 伺服器依序把關：先驗證 AI 的修改（閘門 A），再在複本裡用模板自帶的 Blender 腳本把修改套進受影響的 `.blend`（關閉 `.blend` 內嵌腳本），接著在複本裡執行專案自己的匯出指令，最後檢查複本只改了允許的檔案（閘門 B），整批當成一次可以還原的匯入寫回專案。
- 新的綁定鍵 `scene.write`：Blender 路徑、`.blend` 來源路徑樣板、匯出指令參數、匯出產物路徑樣板、一次最多影響幾個物件。推導會在偵測到 Blender 匯出流程時提出這個鍵，列為待確認。
- 只有 `scene` 的綁定（沒有 CSS token）在有 `scene.write` 時啟動一個專門的 3D 寫入引擎（日誌、備份、復原、還原、跳過），沿用既有的日誌格式與 lock；沒有 `scene.write` 時行為與 1.6.0 相同（唯讀）。
- AI 執行流程新增「building」狀態（套用與匯出，可以取消）；3D 請求的確認視窗、請求檔與結果檔有 3D 專用的說明與格式。
- 面板：3D 的 AI 已就緒時，選取 3D 物件即可打開 AI 對話框；完成後列出改了哪些檔案（二進位檔顯示大小）、材質的前後對照，並自動重新載入 story 讓新的模型出現；還原後同樣重新載入。只有 `scene` 的專案裡，DOM 元素不提供 AI。
- 同時有 CSS token 與 `scene` 的綁定，3D 仍是唯讀（這個 change 不處理兩種寫入並存）。
- 模板版本 1.6.0 → 1.7.0；SKILL.md、README、使用指南與清單同步更新。

## Non-Goals (optional)

範圍界線與被否決的作法寫在 design.md。

## Capabilities

### New Capabilities

- `code-layer-scene-edits`: AI 透過色票值與部件色票指定修改 3D 物件；Code Layer 以 Blender 在複本套用並執行專案的匯出，檢查後整批匯入，可以還原。

### Modified Capabilities

（無：既有的 `code-layer-agent-runs`、`code-layer-ai-dialog` 的行為對 DOM 選取不變；3D 的部分寫在新的 capability。）

## Impact

- 綁定：storybook-code-layer/template/code-layer/server/config.mjs（`scene.write`）。
- 伺服器：新增 server/scene-edits.mjs（閘門與受影響物件）、server/scene-build.mjs（執行 Blender）、server/scene-engine.mjs（3D 寫入引擎）、server/blender/apply_scene_edits.py；修改 server/write-routes.mjs、server/agent/runs.mjs、server/agent/request-file.mjs、server/agent/contract.mjs、server/agent/check-result.mjs、server/agent/routes.mjs。
- 推導與啟用：storybook-code-layer/scripts/derive_binding.mjs（提出 `scene.write`）。`enable_agent.mjs` 不變（已接受只有 `scene` 的綁定）。
- 共用：shared/protocol.ts（新事件 `reload`）、shared/reference.ts、兩個語言目錄。
- 畫布：runtime/index.ts（3D 選取提供 AI、收到 `reload` 重新載入）。
- 面板：manager/agent.ts、manager/store.ts、manager/Inspector.tsx、manager/components/AgentDialog.tsx、AgentRunReport.tsx、Notices.tsx、SceneSections.tsx。
- 測試：新增 storybook-code-layer/test/test_scene_edits.test.mjs；test/run_scene_browser.mjs 加上 AI 流程（假的 AI、真的 Blender）。
- 文件：storybook-code-layer/SKILL.md、README.md、docs/code-layer-guide.html；template/code-layer/package.json、TEMPLATE_MANIFEST.json、KNOWN_MANIFESTS.json。
