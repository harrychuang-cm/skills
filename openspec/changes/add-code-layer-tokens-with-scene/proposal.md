## Why

3d-storybook 要在同一個 Storybook 裡，一邊用 Code Layer 換 3D 物件、調大小、請 AI 改 3D 顏色，一邊編輯存錢 App 原型的 CSS token（Harry 的需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R1，必要）。Code Layer 1.10.0 做不到：綁定有 `tokens` 時，設定驗證直接拒絕 `scene.write` 與 `scene.swap`（「is for a binding without tokens」），所以專案只能二選一。Harry 2026-12-21 決定完整做需求文件的 R1–R6，順序 R1 → R4 → R2 → R3 → R5 → R6；這是第一步。

## What Changes

- 同一份綁定可以同時有 `tokens`、`scene.write`、`scene.swap`（與 `agent`）。設定驗證不再拒絕這個組合；只有場景、只有 token 的綁定行為不變。
- 開發伺服器在這種綁定下同時啟動 token 寫入引擎與 3D 寫入引擎。兩者共用一個寫入佇列、一把 AI 鎖、一組唯讀原因，啟動時的鎖與中斷復原只做一次；`POST /undo`、`GET /applies/:id` 依紀錄裡檔案的角色交給寫入它的引擎；`GET /state` 的還原堆疊是一份，3D 紀錄照舊帶出 `source`、`swap`、`resize`。
- AI 請求依選取對象分流：選 DOM 元素是樣式表請求（token 的允許檔案、檢查與範圍閘門），選 3D 物件是 3D 請求（改色或換物件，3D 的允許檔案與閘門）。`GET /agent/status` 的 `scope` 多一個值 `both`，`kinds` 照實回報；這種綁定少了 Blender 時只停用 3D 改色，不影響元素與換物件的請求。
- 畫布與面板：選取標籤的 AI 按鈕，在 `both` 時對元素與已列出的 3D 物件都提供；3D 物件面板的顏色說明照可用的請求種類顯示；token 的套用不受 3D 設定影響。
- 啟動訊息多一種：`ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)` 之類，說出 token 寫入與 3D 寫入各自可用的部分。
- 推導腳本：有 token 系統的專案若也畫 three.js 場景，也會提出 `scene.write`、`scene.swap` 讓人確認（仍不放進綁定草稿）。
- CLI 的還原可以處理 3D 紀錄。
- 版本 1.11.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Non-Goals

- token 宣告在 `:root` 以外的選擇器（R2）、主題覆寫（R3）、三層寫在同一個檔（R4）、帶預設值的 `var()` 與別名（R5）、Storybook 11 的 token 寫入驗證（R6）：各自是後續的 change。所以 3d-storybook 的存錢 App 原型在這一步之後仍然建不出 token 索引；本 change 的瀏覽器實測用一個符合現有格式的最小 token 系統。
- 另開第二個 Storybook 設定資料夾的替代方案：Harry 決定不做。
- 不新增綁定鍵，不改變 token 或 3D 寫入本身的檢查。

## Capabilities

### New Capabilities

- `code-layer-combined-binding`: 一份綁定同時有 token 系統與 3D 寫入（`scene.write`、`scene.swap`）時，設定、寫入引擎、還原、AI 請求分流、畫布與面板、啟動訊息、推導腳本的行為。

### Modified Capabilities

（無。「有 tokens 的綁定不能有 scene.write／scene.swap」寫在還沒封存的 add-code-layer-scene-ai-edits 與 add-code-layer-scene-swap 的規格情境裡；本 change 的新規格取代這兩個情境，封存那兩個 change 時要拿掉它們。）

## Impact

- 設定：storybook-code-layer/template/code-layer/server/config.mjs（拿掉兩個拒絕）
- 寫入引擎：storybook-code-layer/template/code-layer/server/transaction.mjs 與 storybook-code-layer/template/code-layer/server/scene-engine.mjs（可傳入共用的佇列、AI 鎖與唯讀原因）、新檔 storybook-code-layer/template/code-layer/server/combined-engine.mjs、storybook-code-layer/template/code-layer/server/write-routes.mjs、storybook-code-layer/template/code-layer/server/cli.mjs、storybook-code-layer/template/code-layer/server/plugin.mjs
- AI 請求：storybook-code-layer/template/code-layer/server/agent/runs.mjs
- 畫布與面板：storybook-code-layer/template/code-layer/runtime/index.ts、storybook-code-layer/template/code-layer/shared/protocol.ts、storybook-code-layer/template/code-layer/manager/agent.ts、storybook-code-layer/template/code-layer/manager/store.ts、storybook-code-layer/template/code-layer/manager/Inspector.tsx、storybook-code-layer/template/code-layer/manager/components/SceneSections.tsx、兩份訊息目錄
- 推導：storybook-code-layer/scripts/derive_binding.mjs
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_combined_binding.test.mjs；storybook-code-layer/test/test_scene_edits.test.mjs 與 storybook-code-layer/test/test_scene_swap.test.mjs 裡斷言拒絕組合的兩個案例改成斷言接受；storybook-code-layer/test/test_derive_binding.test.mjs；storybook-code-layer/test/test_installer_update.test.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；既有綁定不用改。
