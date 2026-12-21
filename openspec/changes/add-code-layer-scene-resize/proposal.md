## Why

Code Layer 1.8.0 可以把場景上的 3D 物件換成另一個，但不能只調大小：「換成…」的大小欄位一定要搭配換成**另一個**物件，換成同一個物件會被拒絕（`swap-target-invalid`）。Harry 在 3d-storybook 想把擺好的物件調大或調小時，只能請 AI 或自己改程式碼。物件在哪一行、大小數字在哪裡，換物件的定位器早就找得到，只差一個只改那個數字的操作（Harry 2026-12-21 在「直接調大小」與「直接改顏色」中選了前者）。

## What Changes

- 選取一個擺好的 3D 物件時，物件面板在「換成…」上方多一個「大小」區塊（預設收合）。展開後沿用換物件的定位器列出 story 程式碼裡擺放這個物件的位置；只有一處就預先選好，好幾處時，大小數字等於物件目前縮放的那一處會被預選並說明原因。數字欄預填那一處目前的大小，按「套用大小」只改那一個數字。
- 新路由 `POST /scene/resize`（`{ object, candidate, size }`）：與直接換物件相同的檢查（檔案雜湊、位置、允許的檔案、語法不變差），只改大小數字；寫入走 3D 寫入引擎，整檔備份，可以還原；復原紀錄的來源是 `resize`。
- 寫入或還原後，畫布的選取留在同一個物件上：熱更新沿用原物件時重新選它（面板顯示新的縮放），重建物件時選同一個畫布上離原位置最近的同名物件。
- 報告區顯示「已把 star 的大小從 0.85 改成 1.2」、檔案與行號、改前改後的那一行，以及「還原」。
- 只要綁定有 `scene.swap` 就能用，不新增綁定鍵；沒有寫成單一數字的位置（例如 `scale={[1, 2, 1]}`、變數、沒有寫大小）不能直接調，說明改用 AI 或直接改程式碼。
- 版本 1.10.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Capabilities

### New Capabilities

- `code-layer-scene-resize`: 直接調整場景上已擺放 3D 物件的大小：定位、只改大小數字、選取跟隨、報告與還原。

### Modified Capabilities

（無）

## Impact

- 伺服器：storybook-code-layer/template/code-layer/server/scene-swap.mjs（`planResize`，與 `planSwap` 共用定位檢查）、storybook-code-layer/template/code-layer/server/scene-engine.mjs（`applyResize`，復原堆疊帶出 `resize`）、storybook-code-layer/template/code-layer/server/write-routes.mjs（`POST /scene/resize`）
- 畫布：storybook-code-layer/template/code-layer/runtime/index.ts（同一個物件的選取跟隨）
- 管理端：storybook-code-layer/template/code-layer/manager/swap.ts、新檔 storybook-code-layer/template/code-layer/manager/components/ResizeSection.tsx、storybook-code-layer/template/code-layer/manager/components/SwapSection.tsx（報告）、storybook-code-layer/template/code-layer/manager/Inspector.tsx、storybook-code-layer/template/code-layer/manager/store.ts、storybook-code-layer/template/code-layer/shared/messages.en.ts、storybook-code-layer/template/code-layer/shared/messages.zh-Hant.ts
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_scene_resize.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 綁定格式與既有路由不變；已安裝的專案要跑 `install --update` 才有這個功能。
