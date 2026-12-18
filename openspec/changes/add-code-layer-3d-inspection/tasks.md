## 1. 前置

- [x] 1.1 確認基準：main（bcf1f58）乾淨，在分支 `feat/code-layer-3d-inspection` 上工作；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` 為 210 通過、3 略過、1 失敗（`test_patcher` 的「real files」寫死試驗場有 7 個元件 CSS，現在是 35 個：環境漂移，與本 change 無關）。驗證：本 change 結束時同一指令的失敗仍只有這一個。

## 2. 安裝器（第一步）

- [x] 2.1 推導只採用相關的 token：依 design「推導只採用與這個 Storybook 相關的 token」修改 storybook-code-layer/scripts/derive_binding.mjs：計算 preview 載入的 CSS（JS import 加 CSS `@import` 遞移），入口只從專案內、preview 載入、專案內入口的同結構副本三種來源產生；候選清單同樣只列這三種。驗證：test/test_derive_binding.test.mjs 新增案例——專案沒有 token、上一層的兄弟資料夾有別的專案的入口：沒有 `three` 時以 `token-entry-not-found` 拒絕，提案與 `needsConfirmation` 都不含那個路徑；既有 v1 fixture 的斷言不變並通過。
- [x] 2.2 狀態目錄分開：工作區是專案本身時提出 `<上一層>/.code-layer/<projectId>`。驗證：既有「Token files only inside the project」的斷言補上 `stateDir` 等於 `../.code-layer/fixture-v1-storybook`。
- [x] 2.3 綁定接受只有 `scene`：依 design「綁定：`tokens` 選填、新增 `scene`」修改 server/config.mjs 與 scripts/lib/plan.mjs（`validateBinding` 檢查 `scene` 指到的檔案）。驗證：test/test_scene.test.mjs——只有 `scene` 的綁定通過、兩者皆無被拒、`materialToken` 不是正規表示式或沒有捕獲群組被拒、`scene` 有未知鍵被拒；安裝器 dry run 對只有 `scene` 的綁定沒有 binding 錯誤。
- [x] 2.4 推導提出 3D 設定：專案依賴 `three` 時找色票候選、從 GLB/glTF 材質名稱推 `materialToken`、找鍵名等於模型檔名的 JSON 清單；沒有 token 時改提只有 `scene` 的綁定。驗證：test/test_derive_binding.test.mjs 新增案例（暫存目錄裡的假 3D 專案，含一個最小 GLB）符合 spec Scenario「A 3D project without tokens gets a scene-only proposal」，且提案通過 `validateBinding`。
- [x] 2.5 Storybook 版本：11.x 改為「選取與檢視已驗證、寫入未驗證」的警告。驗證：test/test_installer.test.mjs 既有版本斷言仍通過；新增 11.0.0 的斷言。

## 3. 伺服器

- [x] 3.1 只有 `scene` 的伺服器：依 design 在 server/app.mjs 加上 `no-token-system`、不載入 postcss；新增 server/scene-index.mjs 讀色票（三種寫法、`block` 限定）與物件清單；server/index-builder.mjs 的索引帶 `scene`，指紋包含這些檔案；server/plugin.mjs 對只有 `no-token-system` 的情況印 info 而不是 warn。驗證：test/test_scene.test.mjs——Python 字典、JSON、CSS 三種色票都讀得出名稱、值與行號；以 `createApp` 啟動只有 `scene` 的綁定（不注入 postcss）：`GET /index` 的 `tokens.items` 與 `css.files` 為空、`scene.palette` 有內容，`GET /state` 唯讀原因為 `no-token-system`，`POST /apply` 回 `not-found`。

## 4. 3D 檢視（第二步）

- [x] 4.1 擷取與點選：新增 runtime/scene/capture.ts（devtools 掛鉤、包住 render、找出指標下的場景與相機）與 runtime/scene/pick.ts（three 自己的 raycast）。`bootRuntime` 一開始就安裝掛鉤。
- [x] 4.2 節點模型與描述子：新增 runtime/scene/model.ts（可選節點、元件根、標籤、`3d:` 描述子與解析、導覽）與 runtime/scene/target.ts（投影包圍盒、裁切、連線狀態）。
- [x] 4.3 接進 runtime 與 overlay：runtime/index.ts 的 hover、click、雙擊、鍵盤、highlight、還原在命中 3D 時走 3D 路徑；overlay.ts 接受 3D 目標。產生帶 `scene` 的 `ElementTrace`（shared/protocol.ts 新增型別）。
- [x] 4.4 檢視器：新增 manager/components/SceneSections.tsx，Inspector.tsx 遇到 `trace.scene` 時改畫它；meta 一行顯示物件與尺寸；3D 選取時 AI 按鈕停用並說明原因。shared/reference.ts 產生 3D 版物件參照。兩個語言目錄新增相同的 key。驗證：test_i18n 的 key 一致性通過；`tsc` 對模板無新錯誤（以模板的 tsconfig）。
- [x] 4.5 瀏覽器驗證：新增 test/run_scene_browser.mjs，對一個裝了 Code Layer 的 3D Storybook（以 `CODE_LAYER_SCENE_URL` 指定）檢查 spec 的各個 Scenario：點兔子耳朵選到 `Bunny`、Enter 進到部件、Shift+Enter 兩次回到 canvas；選取框在 canvas 內且隨動畫移動；檢視器的色票與色票檔一致；晴天松樹的 `snow` 部件顯示「執行中被改過」；點擊沒有觸發物件反應；story 的 DOM 前後一致；複製的物件參照含色票與行號；檢視器沒有可編輯的列、AI 按鈕停用。

## 5. 文件與發行

- [x] 5.1 模板版本升為 1.6.0，重建清單並在 KNOWN_MANIFESTS.json 記錄 1.6.0；更新 storybook-code-layer/SKILL.md（前提、綁定、3D 檢視、版本）、README.md（需求、3D 檢視的用法）、docs/code-layer-guide.html（常見問題「3D 物件可以用嗎」、`GUIDE_VERSION`、更新紀錄）。驗證：`build_template_manifest.mjs --check` 通過；`spectra validate add-code-layer-3d-inspection` 通過；guide 以 headless 瀏覽器開啟沒有 script 錯誤。
- [x] 5.2 裝進 3d-storybook：推導、確認綁定、dry run、安裝、`--check` 為 `complete`；在不干擾使用者自己 6007 上的 Storybook 的前提下啟動一個隔離的 Storybook 跑 4.5 的瀏覽器驗證。

## 實作紀錄

- 1.1：結束時全套 223 項：219 通過、3 略過、1 失敗（同一個 `test_patcher`「real files」）。
- 2.5 另修：`wireTsconfig` 把 `include` 裡的 `".storybook"` 當成副檔名是 `.storybook` 的檔案，於是判斷「不需要 exclude」；改成沒有萬用字元、也不是原始碼副檔名的項目一律是目錄。3d-storybook 因此正確回報 `tsconfig-manual`。照指示手動加上 exclude 後，`--check` 原本會誤報 `receipt-mismatch`（收據記的是 `manual`）；改為只有安裝器自己加的（`added`）才算進比對，`--update` 仍會把收據改記為 `present`。
- 3.1 另修：沒有寫入引擎時（只有 scene、綁定無效、狀態目錄被提供出去），`GET /state` 少了 `governance`、`postApply` 等欄位，Notices 讀 `governance.drift` 讓整個 Storybook manager 當掉。伺服器改為一律回完整形狀（空值），manager 也對缺欄位容錯；test_scene 新增兩項斷言。`POST /apply` 在真實 Storybook 先被請求守門擋下（403），單元測試確認沒有這條路由。
- 4.3 另修：Cmd 點擊與雙擊原本用「深層」命中測試，會先碰到蓋在畫布上、收不到滑鼠事件的圖層（世界 story 的拍照閃光 div）；改為先用一般命中測試判斷是不是場景，再在場景裡往下選。材質依外觀（名稱、類型、顏色、不透明度）合併，避免每個網格各一份副本造成重複列。只有 `no-token-system` 時唯讀提示改為資訊色。
- 4.5：晴天松樹 `snow` 的情境改為通用的「畫面上顏色與色票不同的網格」（實際選到 `House › roof`：berry #E8675A → 畫面 #7FB2E5）。「點擊沒有觸發物件反應」以「story 的 DOM 在所有點擊與按鍵後完全相同」驗證。選取框跟隨動畫：兔子的待機動畫讓兩次讀到的尺寸不同（0.53 → 0.54），證明每格重算；世界 story 測試期間相機沒有動，「跟著移動的相機」沒有實際跑到。
