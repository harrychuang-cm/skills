## Why

Code Layer 面板上看不出自己是哪一版。Code Layer 一個月內從 1.3 更新到 1.8，裝在好幾個專案裡；Harry 要確認某個專案裝的是不是最新版時，只能去翻 `.storybook/code-layer/package.json` 或安裝收據。面板直接顯示版本，就能在 Storybook 裡一眼確認。

## What Changes

- 檢視器展開時，最底部固定一行淡色小字「Code Layer <版本>」，例如「Code Layer 1.9.0」，在變更列下方；收合時不顯示（Harry 2026-12-21 在三個位置中選了面板底部）。
- 版本取自 dev server 的 `GET /session` 已經回傳的 `version`（已安裝的 `code-layer/package.json`），不新增路由。
- 頁面開著時 dev server 換成新的管理端程式碼（例如跑了 `install --update`），這一行繼續顯示頁面載入時的版本，因為頁面跑的仍是舊程式；既有的「需要重新整理」提示照常出現，重新整理後才換成新版本。
- 還沒拿到 session 或拿不到時，這一行不出現，不放佔位文字。
- 滑鼠停在這一行時的提示依介面語言顯示；版本文字本身兩種語言相同。
- 版本升為 1.9.0：重新記錄模板清單，安裝更新測試改成 1.8.0 → 1.9.0。
- 文件：SKILL.md 安裝後驗證、README.md、docs/code-layer-guide.html（面板示意與 1.9.0 更新紀錄），並同步使用說明 artifact。

## Non-Goals

- 不檢查有沒有更新的版本，也不提示升級：面板只說「現在跑的是哪一版」。比對要靠 cm-skills 的版本。
- 不放在標題列：標題列只剩約 100px 給選取元素的名稱，加上版本會更早被截斷（Harry 選了底部）。
- 收合時不顯示版本。
- 不改 `GET /session` 的回應格式，也不新增路由。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `code-layer-panel`: 新增「面板底部顯示版本」需求：檢視器展開時在最底部顯示頁面正在執行的 Code Layer 版本。

## Impact

- 受影響的程式：storybook-code-layer/template/code-layer/manager/Inspector.tsx、storybook-code-layer/template/code-layer/manager/styles.ts、storybook-code-layer/template/code-layer/manager/api.ts、新檔 storybook-code-layer/template/code-layer/manager/session.ts、storybook-code-layer/template/code-layer/shared/messages.en.ts、storybook-code-layer/template/code-layer/shared/messages.zh-Hant.ts、storybook-code-layer/template/code-layer/package.json
- 模板清單：storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_session_version.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html，以及使用說明 artifact
- 不影響伺服器路由、綁定格式與寫入流程；已安裝的專案要跑 `install --update` 才會看到這一行。
