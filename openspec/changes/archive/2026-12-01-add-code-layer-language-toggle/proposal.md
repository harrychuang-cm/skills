## Why

Code Layer 的介面、物件外框標籤與 AI 確認對話框都有繁體中文與英文兩份文字，但使用者沒辦法自己切換：語言只由專案綁定的 `locale` 決定，沒設定時跟隨瀏覽器語言。瀏覽器設成英文的中文使用者（例如 80sJP-Fable 試驗場的使用者）只能看英文，要改語言就得修改專案共用的綁定檔並重啟 Storybook，這也會改到同專案所有人的語言。試驗場目前以在綁定設定 `"locale": "zh-Hant"` 暫時解決。使用者於 2026-11-26 決定：在面板上加一個切換按鈕，記住每個人自己的選擇，專案綁定的 `locale` 當作預設值。

## What Changes

- 檢視器標題列新增語言切換按鈕，顯示目前的語言（「中」或「EN」），按一下切換成另一種。
- 語言決定順序改為：這個人自己的選擇 → 專案綁定的 `locale` → 瀏覽器語言 → 英文。
- 選擇存在瀏覽器的 localStorage，重新整理和重啟 Storybook 之後仍然有效；localStorage 不可用時，只在這次分頁有效。
- 切換時，檢視器、工具列、畫布上的外框標籤與按鈕、報告、AI 對話框立即改成新語言，不需要重新整理；之後送出的 AI 請求，瀏覽器外的確認對話框也使用新語言。
- Code Layer 範本版本由 1.4.0 升為 1.5.0（1.4.0 的專案以 `--update` 直接升級），SKILL.md、README 與使用指南說明切換方式。

## Non-Goals (optional)

範圍界線與被否決的作法寫在 design.md。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `code-layer-panel`: 「Interface language」的語言決定順序加入使用者自己的選擇，並新增切換按鈕的行為。

## Impact

- 語言模組：storybook-code-layer/template/code-layer/shared/i18n.ts（決定順序、使用者選擇的讀寫）、storybook-code-layer/template/code-layer/shared/protocol.ts（manager 到 preview 的語言事件）。
- 面板：storybook-code-layer/template/code-layer/manager/Inspector.tsx（標題列按鈕）、storybook-code-layer/template/code-layer/manager/persist.ts、storybook-code-layer/template/code-layer/manager/api.ts、storybook-code-layer/template/code-layer/manager/actions.ts（切換與通知 preview）、storybook-code-layer/template/code-layer/manager/styles.ts（文字按鈕）、storybook-code-layer/template/code-layer/manager.tsx（preview `ready` 時送出語言事件），以及兩個語言目錄 storybook-code-layer/template/code-layer/shared/messages.zh-Hant.ts 與 storybook-code-layer/template/code-layer/shared/messages.en.ts 的新字串。
- 畫布：storybook-code-layer/template/code-layer/runtime/index.ts（接收語言事件並重新標示外框）。
- 測試：storybook-code-layer/test/test_i18n.test.mjs、storybook-code-layer/test/run_core_loop_browser.mjs、storybook-code-layer/test/run_agent_browser.mjs、storybook-code-layer/test/test_agent_confirm.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs（升級來源改為 1.4.0）。
- 文件與版本：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/skills-usage.md、docs/code-layer-guide.html、storybook-code-layer/template/code-layer/package.json 與模板清單。
- 伺服器、綁定格式與安裝程式都不變。
