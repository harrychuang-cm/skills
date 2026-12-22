## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-tokens-with-scene` 從 main（`3aa938e`，模板 1.10.0）開出；跑 Code Layer 全部測試記下基準（預期 264 項、260 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 伺服器

- [x] 2.1 A binding may combine tokens with 3D writes：`server/config.mjs` 不再拒絕 `tokens` 與 `scene.write`／`scene.swap` 同時出現，各部分照舊驗證。驗證：新測試 `storybook-code-layer/test/test_combined_binding.test.mjs` 的設定案例（合併綁定可載入、`scene.swap.files` 在工作區外仍被拒）先失敗再通過；`test_scene_edits` 的「scene.write: a complete binding loads …」與 `test_scene_swap` 的「the binding: scene.swap …」裡斷言拒絕組合的那一行改成斷言接受。
- [x] 2.2 [after: 2.1] The two write engines share one queue, one AI lock and one set of read-only reasons，以及 Undo, skip and reports reach the engine that wrote the entry：依設計「兩個引擎共用一個「共用閘」物件，而不是合併成一個引擎」：`createEngine`／`createSceneEngine` 接受選用的 `shared`；新檔 `server/combined-engine.mjs` 依紀錄的檔案角色分派還原與報告、合併狀態；依設計「write-routes.mjs 多一條「合併」的路」：`server/write-routes.mjs` 在合併綁定時建立合併引擎並註冊 token 路由、換物件與調大小路由、AI 路由。契約見 design 的 Implementation Contract。驗證：`test_combined_binding` 的引擎與路由案例通過：規格「which engine undoes which entry」表四列、AI 鎖擋住換物件與 token 套用（`agent-run-active`）、另一個行程持有鎖時 `locked` 只出現一次且兩種寫入都被拒、`GET /state` 的堆疊欄位；既有 token 與只有場景的測試全部仍通過。
- [x] 2.3 [after: 2.2] The start line names both kinds of write 與 The command line undoes either kind：`server/plugin.mjs` 在合併綁定時印出 `ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)`；`server/cli.mjs` 的 `engineFor` 在合併綁定時用合併引擎。驗證：`test_combined_binding` 的啟動訊息案例（以 plugin 的 configureServer 搭配假的 server 讀 log）與 CLI 還原換物件的案例通過。

## 3. AI 請求與介面

- [x] 3.1 [after: 2.2] AI requests follow the selection：`server/agent/runs.mjs` 以 `offers` 與每個請求的 `run.scope` 取代 `sceneMode`，匯入時把 `scope` 交給合併引擎；狀態回報 `scope: "both"`、`kinds`、`sceneReasons`；合併時少了 Blender 只停用 3D 改色。驗證：`test_combined_binding` 的 AI 案例（假的 runner 與確認替身）：規格「request kind by selection」表六列、元素請求只能改 token 允許的檔並由 token 引擎匯入、3D 改色只能改色盤並由 3D 引擎匯入、Blender 不可執行時的狀態與拒絕；`test_scene_edits`、`test_scene_swap`、`test_agent_*` 既有案例全過。
- [x] 3.2 [after: 3.1] The canvas and the inspector offer both kinds，依設計「畫布與面板以 scope 的三個值決定」：`shared/protocol.ts`、`runtime/index.ts` 的 `agentOffered()`、`manager/agent.ts`、`manager/store.ts`、`manager/Inspector.tsx` 的 `kindMismatch`、`manager/components/SceneSections.tsx` 的顏色說明支援 `both`；需要的話兩份訊息目錄同步新增文字。驗證：`test_i18n` 通過；第 5 節的瀏覽器檢查在同一個 Storybook 裡對元素與 3D 物件都看到 AI 按鈕、token 列與大小／換物件區塊。
- [x] 3.3 The derivation also proposes 3D writes for a token project：`scripts/derive_binding.mjs` 的 token 提案在找到場景時也呼叫 `deriveSceneWrite` 與 `deriveSceneSwap`，結果只放在需要確認的清單。驗證：`test_derive_binding` 新增「token 專案也有 3D 物件」的案例：綁定草稿有 `tokens` 與 `scene`、沒有 `scene.write`／`scene.swap`，需要確認的清單有這兩項；既有推導案例全過。

## 4. 版本 1.11.0

- [x] 4.1 [after: 2.3, 3.1, 3.2, 3.3] `template/code-layer/package.json` 升為 1.11.0，跑 `node storybook-code-layer/scripts/build_template_manifest.mjs --record-release`；`test_installer_update` 的升級案例改成 1.10.0 → 1.11.0（CHANGED 是這次改到的模板檔，ADDED 是 `server/combined-engine.mjs`）。驗證：`--check` 回報 current；全部 Code Layer 測試只剩基準那一個失敗。

## 5. 實際畫面確認

- [x] 5.1 [after: 4.1] 在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）`install --update` 到 1.11.0，在複本裡加一組符合現有格式的最小 token 系統（入口加三個 tier 檔，各一個 `:root`，preview 載入入口；一個元件樣式表以 `var(--…)` 引用 comp token，掛在一則既有的 story 上），綁定同時有 `tokens`、`scene.write`、`scene.swap`、`agent`；自己開另一個 port 的 Storybook，用 `storybook-code-layer/test/cdp.mjs` 開無頭 Chrome：啟動訊息是合併的那一行；選那個元素換一個 token 並套用、還原；在 `library-website--page` 選 star 調大小並還原；確認兩種寫入的還原順序與檔案逐位元組回復、AI 按鈕對兩種選取都出現。結束後停掉自己的 Storybook、刪除複本。驗證：讀值與截圖記在 `verification-notes.md`。

## 6. 文件

- [x] 6.1 [after: 4.1] 文件說明合併綁定：`storybook-code-layer/SKILL.md`（功能清單、可以加 `scene.write`／`scene.swap` 的條件、第 6／7 節、啟動訊息與驗證步驟）、`storybook-code-layer/README.md`（需求、綁定說明、「有 tokens 的綁定不能加 scene.swap」等句子改寫、升級說明、已知限制）、`docs/code-layer-guide.html`（常見問題、1.11.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都說明同一份綁定可以同時有 token 與 3D 寫入，沒有殘留「不能同時」的句子（`grep` 確認），artifact 的 `GUIDE_VERSION` 是 1.11.0。
