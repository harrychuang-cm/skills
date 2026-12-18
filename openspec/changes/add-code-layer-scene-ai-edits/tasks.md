## 1. 前置

- [x] 1.1 基準：在分支 `feat/code-layer-3d-inspection` 上接著做（`add-code-layer-3d-inspection` 尚未提交）；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` 為 224 個、220 通過、3 略過、1 失敗（既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 綁定與閘門

- [x] 2.1 `scene.write`：依 design「Code Layer 自帶的 Blender 腳本套用修改」與 spec「Scene write binding」修改 server/config.mjs（驗證、預設值、從 `materialToken` 反推前後綴）。驗證：test/test_scene_edits.test.mjs——完整設定通過且 `pink` 的材質名是 `clay-pink`；缺 `--disable-autoexec`、缺 `{objects}`、沒有 `.glb` 輸出、`materialToken` 不能反推、缺 `palette` 各自被拒。
- [x] 2.2 閘門 A 與受影響物件：新增 server/scene-edits.mjs（色票逐行檢查、GLB 材質讀取、指定驗證、受影響物件、上限）。驗證：單元測試涵蓋 spec「Scene edit gate」的三個 Scenario，以及改色碼、改名、改註解、改區塊外文字、八位色碼、部件不存在、`from` 不符、目標色票不存在。
- [x] 2.3 閘門 B：同檔加上產物檢查（略過 `__pycache__`）。驗證：單元測試涵蓋 spec「Scene output gate」與新增檔案、刪除檔案、manifest 鍵改變、GLB 沒變。

## 3. Blender 與寫入引擎

- [x] 3.1 Blender 腳本與執行：新增 server/blender/apply_scene_edits.py 與 server/scene-build.mjs（行程群組、逾時、取消、輸出尾段）。驗證：以真的 Blender 對 3d-storybook 的 bunny 複本執行：改 `pink` 色碼與把 `nose` 指定為 `crystal` 後，重新匯出的 GLB 材質與 manifest 顏色符合，沒有 `.blend1`。
- [x] 3.2 3D 寫入引擎：新增 server/scene-engine.mjs；修改 server/write-routes.mjs。驗證：單元測試——匯入四種檔案後還原逐位元組相同；快照不符時 `stale-base`；可寫集合外的檔案被拒；`GET /state` 形狀與 token 引擎相同；中途當掉後重啟會復原。

## 4. AI 流程

- [x] 4.1 請求與結果：修改 server/agent/request-file.mjs（3D 請求檔、`assign`）、contract.mjs 與 check-result.mjs（`--scene`）、confirm.mjs 與 messages.confirm.mjs（3D 的允許範圍與說明）。驗證：單元測試——spec「Scene request and result」的 Scenario；確認文字兩種語言鍵相同。
- [x] 4.2 流程分支：修改 server/agent/runs.mjs 與 routes.mjs（`scope`、Blender 就緒檢查、building 狀態與取消、閘門、二進位變更摘要）。驗證：以假的 launcher 與假的 Blender 跑完整流程：成功匯入、閘門 A 拒絕不啟動 Blender、building 中取消、匯出失敗、閘門 B 拒絕。

## 5. 面板與畫布

- [x] 5.1 依 spec「Scene AI in the panel」修改 manager/agent.ts、store.ts、Inspector.tsx、components/AgentDialog.tsx、AgentRunReport.tsx、Notices.tsx、SceneSections.tsx，runtime/index.ts，shared/protocol.ts、reference.ts 與兩個語言目錄。驗證：test_i18n 通過；型別檢查沒有新錯誤；瀏覽器測試（5.2）。
- [x] 5.2 瀏覽器測試：test/run_scene_browser.mjs 加上 AI 流程（隔離的 3d-storybook 複本、假的 AI 以 `assign` 回答、確認替身、真的 Blender）：選取 Bunny › nose → 對話框 → 送出 → 匯入 → preview 重新載入並重新選取 → 材質顯示新色票 → 還原 → 恢復原色。不送出任何真的 AI 請求。

## 6. 推導、文件與版本

- [x] 6.1 derive_binding.mjs：偵測到 Blender 來源與匯出腳本時提出 `scene.write`（列為待確認）。驗證：test_derive_binding 新增案例。
- [x] 6.2 文件：SKILL.md（綁定表、第 6 節的 3D 說明、驗證步驟）、README.md、docs/code-layer-guide.html（FAQ、更新紀錄 1.7.0）。
- [x] 6.3 版本：template/code-layer/package.json 1.7.0、`node scripts/build_template_manifest.mjs --record-release`、test_installer_update 的升級案例。驗證：`--check` 通過；全部測試。
- [x] 6.4 3d-storybook：`install_code_layer.mjs --update` 先 dry run 再執行；在使用者同意 SKILL.md 第 6 節的條款前，不加 `agent` 鍵、不執行 enable_agent.mjs。（2026-12-18：先 dry run 再更新到 1.7.0；使用者同意後才加上 `scene.write` 與 `agent` 鍵，enable_agent.mjs 也先 dry run 再執行；AI 狀態 ready、scope scene。）

## 實作紀錄

- 1.1：結束時 `node --test 'storybook-code-layer/test/*.test.mjs'` 為 238 個、234 通過、3 略過、1 失敗；失敗仍是既有的 `test_patcher` real files（它數外部專案 80sJP-Fable 的元件 CSS 檔，現在是 35 個、測試期待 7 個，與本 change 無關）。
- 2.1：另外加上「有 `tokens` 的綁定不能有 `scene.write`」（`sceneWritable` 本來就只在只有場景的綁定生效，原本會被默默忽略），spec 的「Scene write binding」補了 Scenario；`source`／`outputs` 的說法改成「相對於專案根目錄、落在工作區內」，與實作一致。
- 3.1：真的 Blender 的驗證改的是 `field` 色碼加上 bunny 的 `nose` 指定為 `crystal`（受影響 bunny、land，約 30 秒）；閘門 B 接受 8 個檔，GLB 的 nose 材質為 `clay-crystal`、manifest 只改到兩筆顏色，沒有 `.blend1`，Blender 的 recents 檔沒有變。
- 5.2：瀏覽器測試寫成獨立的 `test/run_scene_agent_browser.mjs`（`--setup`／`--teardown` 與 `run_agent_browser.mjs` 相同的做法，`scene.write` 取自 `derive_binding.mjs` 的提議），沒有擴充唯讀的 `run_scene_browser.mjs`。在隔離的 3d-storybook 複本（port 6017）上 7/7 通過：running → building → imported，匯入 4 個檔（bunny 的 `.blend`、`.glb`、manifest、預覽圖），截圖上鼻子由粉紅變紫再變回粉紅，還原後 5 個檔逐位元組相同。過程中發現還原後報告仍寫「已重新載入 story，顯示新的模型」，已改成依是否還原顯示 `agent.report.sceneReloadUndone`。
- 6.1：只在「只有場景」的提議裡提出；`--factory-startup` 是提議時加上的，facts 說明它不載入使用者的外掛，匯出需要外掛時要拿掉。
- 6.2：SKILL.md 的 description 原本已超過 1024 字元（1197），這次改寫為 1020 字元；安全規則允許在使用者同意第 6 節後，與 `agent` 一起加入 `scene.write`。dev server 的 ready 訊息在有 `scene.write` 時改為「no CSS writes」，不再同時寫「3D edits」與「read-only」。
- 6.3：1.7.0 在 KNOWN_MANIFESTS 重新登記過（未發佈，每次模板改動後先移除再 `--record-release`）。
- 既有問題（未處理）：`agent.report.rows`／`agent.report.files` 沒有單複數（例如「1 properties of this element changed」），1.5.0 就是如此。
