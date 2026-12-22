## Context

Code Layer 1.10.0 的綁定是二選一：有 `tokens` 的綁定走 token 寫入引擎（`server/transaction.mjs`，套用 token、樣式表類 AI 請求），沒有 `tokens`、有 `scene.write`／`scene.swap` 的綁定走 3D 寫入引擎（`server/scene-engine.mjs`，3D 改色的 AI 匯入、換物件、調大小）。`server/config.mjs` 在兩者同時出現時拋出錯誤；`server/write-routes.mjs` 依 `sceneWritable(app)`（要求沒有 `tokens`）二選一地建引擎與路由；`server/agent/runs.mjs` 以 `engine.mode === "scene"` 決定整個專案的 AI 請求都是 3D 還是都是元素。

盤點結果（2026-12-21）：

- 兩個引擎本來就用同一個狀態資料夾與同一份 journal（`new Journal(config.stateDir)`），`Journal.undoStack()` 以 `apply` 與 `agent-import` 排出一份堆疊，所以還原順序本來就是跨兩種紀錄的。
- 兩個引擎各自 `acquireLock`（同一個行程會通過）、各自 `recoverUnfinished`、各自有 `serialize` 佇列與 `agentRunId`：同時存在時，3D 的 AI 執行不會擋住 token 套用，反之亦然，這是真正的衝突。
- 檔案角色不重疊：token 引擎是 `token-source`、`spec`、`token-mirror`、`component-css`、`component-file`；3D 引擎是 `palette`、`scene-source`、`scene-output`、`swap-source`。各自的還原只接受自己寫入集合裡的檔。
- AI 請求的選取種類本來就在請求裡（`element.descriptor.signature.tag` 以 `3d:` 開頭就是 3D，`sceneObjectOf`）。
- 有 `tokens` 時，索引本來就包含場景（`index-builder.mjs`），不用另外改。

## Goals / Non-Goals

**Goals:**

- 一份綁定同時有 `tokens`、`scene.write`、`scene.swap`；兩個引擎共用佇列、AI 鎖與唯讀原因，鎖與中斷復原只做一次。
- 還原、略過、報告交給寫入那筆紀錄的引擎；`GET /state` 的堆疊與欄位對兩種紀錄都正確。
- AI 請求依選取對象分流，各自保有原本的允許檔案、閘門與檢查。
- 畫布、面板、啟動訊息、推導腳本、CLI 跟著支援。

**Non-Goals:**

- R2–R6（`:root` 以外的選擇器、主題、單檔三層、別名、Storybook 11 寫入驗證）。
- 不新增綁定鍵；只有 token、只有場景的綁定行為不變（包括只有場景時少了 Blender 整個 AI 不就緒的既有行為）。
- 不讓 `agent.allowedGlobs` 縮小 3D 請求的範圍（維持只作用在樣式表請求）。

## Decisions

### 兩個引擎共用一個「共用閘」物件，而不是合併成一個引擎

`createEngine` 與 `createSceneEngine` 各多一個選用參數 `shared`：`{ serialize, agent: { runId }, readOnly: [] }`。有 `shared` 時，引擎用它的佇列、AI 鎖與唯讀原因陣列；3D 引擎在有 `shared` 時不再檢查狀態資料夾的符號連結、不取鎖、不跑中斷復原（token 引擎先建立，已經做過，結果寫在同一個唯讀原因陣列裡）。沒有 `shared` 時兩個引擎的行為與 1.10.0 完全相同。

替代方案：把兩個引擎合併成一個。改動面大、既有測試全要重看，而且兩邊的還原規則（token 的檢查與 reverse、3D 的整檔還原）本來就不同，不值得。

### 新檔 combined-engine.mjs 依紀錄的檔案角色分派

`createCombinedEngine({ config, postcss, log, notifyChanged })` 建立共用閘、先建 token 引擎、再建 3D 引擎，回傳的物件有 token 引擎的全部方法（`apply`、`reverse`、`syncMirror`、`resolvePending`、`recordVerification`、`postApply`、`ensureBaseline`），並覆寫：

- `undo`、`applyReport`：讀 journal 裡那筆紀錄；檔案角色有任何一個是 `palette`、`scene-source`、`scene-output`、`swap-source` 就交給 3D 引擎，否則交給 token 引擎；找不到紀錄就交給 token 引擎（它會回報 `nothing-to-undo`／`not-latest`／`not-found`）。
- `skip`：兩邊邏輯相同，交給 token 引擎。
- `importAgentChanges({ ..., scope })`：`scope === "scene"` 交給 3D 引擎，否則 token 引擎。
- `state(index)`：token 引擎的狀態，`undoStack` 每筆加上 `source`、`swap`、`resize`（token 紀錄為 `null`），`writableSet` 兩邊相加，`write` 看共用的唯讀原因。
- `mode: "combined"`、`token`、`scene` 兩個子引擎、`readOnly`（共用陣列）、`lockForAgent`／`unlockAgent`／`agentRunId`（共用 AI 鎖）、`applySwap`／`applyResize`（3D 引擎）。

token 引擎的 `undoStack` 欄位也直接加上 `source`、`swap`、`resize`（`?? null`），只有 token 的綁定多三個 `null` 欄位，無害。

### write-routes.mjs 多一條「合併」的路

`extendWithWrites`：綁定有 `tokens` 且有 `scene.write` 或 `scene.swap`、而且 app 沒有唯讀原因時，用 `createCombinedEngine`，註冊與 token 綁定相同的全部路由（`/validate`、`/apply`、`/undo`、`/undo/skip`、`/undo/reverse`、`/sync-mirror`、`/pending-docs/resolve`、`/applies/:id`、`/applies/:id/verification`）並都指向合併引擎；有 `scene.swap` 時再註冊換物件與調大小的路由（指向合併引擎的 `applySwap`／`applyResize`）；最後 `registerAgentRoutes(app, combined)` 一次。`sceneWritable` 不變（仍只給只有場景的綁定）。

### AI 請求的範圍改成每個請求自己的 run.scope

`runs.mjs` 以 `offers = { dom, scene }` 取代 `sceneMode`：token 引擎只有 `dom`，3D 引擎只有 `scene`，合併引擎兩者都有。送出時：選取是 3D 物件 → 需要 `offers.scene`，否則 `scene-selection-invalid`（訊息改成「需要綁定有 scene.write 或 scene.swap」）；選取是元素 → 需要 `offers.dom`，否則沿用「請選 3D 物件」的拒絕；`kind: "swap"` 只給 3D 選取。`run.scope` 由此決定，管線裡原本看 `sceneMode` 的地方（允許檔案、確認摘要、請求檔、契約、結果讀取、閘門、匯入）都改看 `run.scope === "scene"`，匯入時把 `scope` 傳給 `importAgentChanges`。參照裡的樣式表檢查只對元素請求做。

狀態：`scope` 是 `both`／`scene`／`dom`；`kinds` 在有 3D 時回報（合併時 `edit` 要有 `scene.write` 且 Blender 可執行）；合併時 Blender 不可執行放在 `sceneReasons`，不放進 `reasons`，所以整體仍就緒；只有場景的綁定維持原本行為（放進 `reasons`）。送出 3D 改色而 `kinds.edit` 因 Blender 為 false 時回 `agent-not-ready`，原因是 `scene-blender-missing`。

### 畫布與面板以 scope 的三個值決定

`shared/protocol.ts` 的 agent 事件 `scope` 多 `both`。`runtime/index.ts` 的 `agentOffered()`：`both` 時元素可以、3D 要有物件名稱；`scene`、`dom` 照舊。`Inspector.tsx` 的 `kindMismatch`：`both` 時 3D 沒有物件名稱才不符。`SceneSections.tsx` 的顏色說明看 `kinds.edit`（且就緒），不再看 `scope === "scene"`。`store.ts` 型別加 `both` 與 `sceneReasons`。

### 啟動訊息與推導

`plugin.mjs`：有 `tokens` 且有 3D 寫入時，`ready at /__code-layer (writes enabled|disabled; 3D: AI requests, object swaps)`（只列有的）。`derive_binding.mjs` 的 token 提案在找到場景時也呼叫 `deriveSceneWrite` 與 `deriveSceneSwap`，兩者照舊只放在需要確認的清單。

### CLI 用合併引擎

`cli.mjs` 的 `engineFor` 在綁定有 `tokens` 且有 3D 寫入時建立合併引擎，`undo` 因此能還原 3D 紀錄。

## Implementation Contract

- `createEngine({ ..., shared })`、`createSceneEngine({ ..., shared })`：`shared` 選用；給了就用 `shared.serialize`、`shared.agent.runId`、`shared.readOnly`；3D 引擎有 `shared` 時跳過符號連結檢查、`acquireLock`、`recoverUnfinished`。沒給時行為與 1.10.0 相同（既有測試全過即證明）。
- `createCombinedEngine({ config, postcss, log, notifyChanged, port })` → `{ mode: "combined", token, scene, readOnly, apply, reverse, skip, undo, syncMirror, resolvePending, applyReport, postApply, recordVerification, state, journal, lockForAgent, unlockAgent, importAgentChanges, agentRunId, ensureBaseline, applySwap, applyResize }`。
- 3D 角色集合：`palette`、`scene-source`、`scene-output`、`swap-source`；分派規則：紀錄的 `pending.files` 任何一個角色在集合裡 → 3D 引擎。
- `GET /agent/status`：`scope` ∈ `dom`｜`scene`｜`both`；`kinds` 在 `scene`／`both` 時是 `{ edit, swap }`，否則 `null`；`sceneReasons` 在 `both` 時是陣列（可能為空），其他時候不出現。
- 錯誤碼沿用：`agent-run-active`、`read-only`、`not-latest`、`nothing-to-undo`、`scene-selection-invalid`、`scene-edit-unavailable`、`agent-not-ready`。
- 驗證：新測試 `storybook-code-layer/test/test_combined_binding.test.mjs`（規格的兩個 Example 表、共用鎖與佇列、`locked` 一次、狀態欄位、啟動訊息、CLI 還原）；`test_scene_edits`、`test_scene_swap` 裡斷言拒絕組合的案例改成斷言接受；`test_derive_binding` 新增 token＋3D 專案的提案；全部 Code Layer 測試只剩既有的 `test_patcher` 失敗。

## Risks / Trade-offs

- [3D 引擎在共用時不取鎖] → token 引擎先建立並取鎖；兩者在同一個行程，取鎖失敗時唯讀原因陣列共用，3D 引擎的寫入一樣被擋。
- [token 的 AI 請求可以改到 `scene.swap.files` 也涵蓋的元件檔] → 兩者經同一個佇列與 AI 鎖，不會同時寫；還原各自以檔案雜湊檢查衝突。
- [兩個還沒封存的 change 有相反的規格情境] → 提案已註明；封存 add-code-layer-scene-ai-edits 與 add-code-layer-scene-swap 時拿掉「A binding with tokens cannot have …」兩個情境。
