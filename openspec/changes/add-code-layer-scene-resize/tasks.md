## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-scene-resize` 從 main（`cbfd0c2`，模板 1.9.0）開出；Code Layer 全部測試的基準是 260 項、256 通過、3 略過、1 失敗（既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 伺服器

- [x] 2.1 Direct resize writes one number，planResize 與 planSwap 共用定位檢查：`server/scene-swap.mjs` 抽出讀檔、比對雜湊、在相同位置找到候選的共用函式，新增 `planResize`，契約見 design 的 Implementation Contract；`planSwap` 的行為不變。驗證：新測試 `storybook-code-layer/test/test_scene_resize.test.mjs` 先失敗（`planResize` 不存在）再通過，涵蓋規格 Example 表的六列與每一種拒絕；`test_scene_swap` 全部仍通過。
- [x] 2.2 [after: 2.1] applyResize 與 applySwap 共用寫入，並沿用 scene.swap，不新增綁定鍵：`server/scene-engine.mjs` 新增 `applyResize`（紀錄 `source: "resize"`、`resize: { object, from, to }`，`state().undoStack` 帶出 `resize`），`server/write-routes.mjs` 在有 `scene.swap` 時註冊 `POST /scene/resize`。驗證：`test_scene_resize` 的引擎案例（一筆可以還原的紀錄、逐位元組還原、重啟後仍認得、改過的檔被拒、允許範圍外的檔被拒）與路由案例（註冊、寫入、`POST /undo` 還原）通過。

## 3. 畫布與面板

- [x] 3.1 [after: 2.2] The selection stays on the resized object（選取跟隨：同名時也接受原本的物件）：`runtime/index.ts` 的 `swapEvent`／`followSwap` 在 `object === to` 時記下原物件與縮放，寫入後最多 10 秒內選取重建的同名物件或縮放已改變的原物件，逾時原物件還在就重新選它。驗證：第 5 節的瀏覽器檢查（調大小與還原後選取仍是 star，面板的縮放列換成新值）；換物件的既有行為由原本的退路不變。
- [x] 3.2 [after: 2.2] Size section for a placed object 與 Resize report and undo（報告沿用 lastSwap）：`manager/swap.ts` 新增 `resizeObject`，`lastSwap` 加 `kind`、`sizeFrom`、`sizeTo`，還原沿用 `undoSwap`；新元件 `manager/components/ResizeSection.tsx` 放在「換成…」上方；`SwapReport` 依 `kind` 顯示調大小的文字；兩份訊息目錄新增 `resize.*` 文字。驗證：`test_i18n` 通過；第 5 節的瀏覽器檢查讀到區塊、預選、預填、停用理由與報告。

## 4. 版本 1.10.0

- [x] 4.1 [after: 3.1, 3.2] `template/code-layer/package.json` 升為 1.10.0，跑 `node storybook-code-layer/scripts/build_template_manifest.mjs --record-release`；`test_installer_update` 的升級案例改成 1.9.0 → 1.10.0（CHANGED 列出這次改到的檔，ADDED 是 `manager/components/ResizeSection.tsx`）。驗證：`--check` 回報 current；全部 Code Layer 測試只剩基準那一個失敗。

## 5. 實際畫面確認

- [x] 5.1 [after: 4.1] 在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）`install --update` 到 1.10.0，自己開另一個 port 的 Storybook，用 `storybook-code-layer/test/cdp.mjs` 開無頭 Chrome：在 `library-website--page` 選取 star，展開大小區塊，確認預選與預填，改成另一個數字並套用，確認檔案只改了那個數字、選取仍是 star、縮放列變了、報告文字正確；按還原，確認檔案逐位元組回復、選取仍是 star。結束後停掉自己的 Storybook、刪除複本。驗證：讀值與截圖記在 `verification-notes.md`。

## 6. 文件

- [x] 6.1 [after: 4.1] 文件說明調大小：`storybook-code-layer/SKILL.md`（功能清單、安裝後驗證）、`storybook-code-layer/README.md`（〈換成別的物件〉旁的調大小說明、已知限制）、`docs/code-layer-guide.html`（常見問題「可以調整物件大小嗎？」、1.10.0 更新紀錄、`GUIDE_VERSION`／`GUIDE_UPDATED`、模擬器文字 `L.zh`／`L.en` 有用到時同步）；使用說明 artifact 換成新的擷取。驗證：三份文件都有調大小與 1.10.0；artifact 的 `GUIDE_VERSION` 是 1.10.0。
