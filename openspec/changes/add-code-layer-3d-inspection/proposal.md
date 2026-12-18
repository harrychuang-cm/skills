## Why

Code Layer 只看得懂 DOM 與 CSS token：它要求三層 CSS token、`var(--…)` 樣式表與 `data-component` 標記。2026-12-18 在 3d-storybook（React Three Fiber + Blender 匯出的 GLB，Storybook 11.0.5）安裝時發現兩件事：

1. 綁定推導會把隔壁不相干專案的 token 當成這個專案的。`derive_binding.mjs` 掃描上一層資料夾的所有子資料夾，當專案自己沒有 token 時退回 `outside[0]`，結果在 `~/Public/works` 底下提出 13 個別的專案的 token 檔、預設選 80sJP；照草稿寫入的話，套用時會寫到別人的專案。
2. 3D 專案根本裝不了：沒有 CSS token 就沒有合法的綁定，畫在 WebGL canvas 裡的物件也點不到。但同一天的唯讀探針證明，不改專案程式碼就能抓到 three.js 場景（three 內建的 `__THREE_DEVTOOLS__` 掛鉤）、用 three 自己的 raycast 點到部件，而且 Blender 匯出的材質名稱 `clay-<色票>` 直接就是色票 token。

使用者於 2026-12-18 決定：先修安裝器（第一步），再做唯讀的 3D 檢視（第二步），然後裝進 3d-storybook 實測。色票預覽與寫回 `.blend` 是之後的 change。

## What Changes

- 綁定推導只採用跟這個 Storybook 有關的 token：專案內的入口、preview 實際載入的檔案，以及專案內入口在外面的同結構副本（mirror 的來源）。不再把不相干的兄弟資料夾列為候選或預設值。工作區就是專案本身時，狀態目錄預設為 `<上一層>/.code-layer/<projectId>`，兄弟專案不再共用同一個 lock 與 journal。
- 綁定可以沒有 `tokens`（此時 `components` 也可省略），改由新的 `scene` 鍵描述 3D：色票檔（`palette`）、從材質名稱取出 token 的規則（`materialToken`）、物件清單（`components`）、單位（`units`），全部選填。沒有 token 的綁定讓伺服器以唯讀方式運作，原因 `no-token-system`；不需要 postcss，不會啟動寫入引擎與 AI。
- 推導在專案依賴 `three` 時提出 3D 設定：色票檔候選、從 GLB 材質名稱推出的 `materialToken`、鍵名等於 GLB 檔名的 JSON 物件清單，都附證據並列為待確認。
- 3D 檢視（唯讀）：preview 啟動時接上 three 的 devtools 掛鉤收集場景；在 canvas 上指向、點選、雙擊或 Enter 進入、Shift+Enter 回上層（最外層回到 canvas 元素）、Tab 換同層、Cmd/Ctrl 點最深；選取框是部件包圍盒投影到畫面、裁切在 canvas 內、每幀跟著物件動。檢視器顯示物件與部件、材質的來源色票與畫面上的顏色（不同時說明）、粗糙度等材質參數、世界座標下的尺寸、三角面數、位置與旋轉；「複製物件參照」輸出 3D 版本。3D 選取不能編輯，也不開放 AI 修改。
- Storybook 版本檢查：11.x 改為「選取與檢視已驗證、寫入只在 10.x 驗證過」的警告。
- 模板版本 1.5.0 → 1.6.0；SKILL.md、README、使用指南與清單同步更新。

## Non-Goals (optional)

範圍界線與被否決的作法寫在 design.md。

## Capabilities

### New Capabilities

- `code-layer-scene-inspection`: 在 Storybook 裡選取 three.js 場景中的物件與部件，唯讀檢視其材質色票、尺寸與變換，並複製物件參照。

### Modified Capabilities

- `storybook-code-layer-installer`: 「Binding derivation」只採用與專案相關的 token 並能提出 3D 設定；「Platform prerequisites」接受沒有 token、只有 `scene` 的綁定，並區分 Storybook 11 的驗證範圍。

## Impact

- 綁定與伺服器：storybook-code-layer/template/code-layer/server/config.mjs、server/app.mjs、server/plugin.mjs、server/index-builder.mjs，新增 server/scene-index.mjs。
- 安裝器：storybook-code-layer/scripts/derive_binding.mjs、scripts/lib/plan.mjs。
- 畫布：新增 storybook-code-layer/template/code-layer/runtime/scene/（capture、pick、model、target），修改 runtime/index.ts、runtime/overlay.ts。
- 共用：shared/protocol.ts（`ElementTrace.scene`、`IndexJson.scene`）、shared/reference.ts、兩個語言目錄。
- 面板：manager/Inspector.tsx，新增 manager/components/SceneSections.tsx。
- 測試：新增 storybook-code-layer/test/test_scene.test.mjs、test/run_scene_browser.mjs；test/test_derive_binding.test.mjs 新增案例。
- 文件與版本：storybook-code-layer/SKILL.md、README.md、docs/code-layer-guide.html、template/code-layer/package.json、模板清單與 KNOWN_MANIFESTS.json。
- 寫入路徑、交易、AI 執行與既有 DOM 檢視的行為都不變。
