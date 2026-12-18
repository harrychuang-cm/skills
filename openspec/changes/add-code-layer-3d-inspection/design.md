## Context

Code Layer 1.5.0 的 preview runtime（`runtime/index.ts`）以 DOM Element 為選取單位：`elementsFromPoint` 命中、`data-component` 決定元件根、`traceElement` 產生 `ElementTrace` 給 manager。點在 WebGL canvas 上只會選到 `<canvas>` 元素本身。伺服器（`server/app.mjs`）一律需要 `config.tokens` 與 postcss 才建得出索引；沒有 token 的綁定在 `resolveConfig` 就被拒絕。

3d-storybook（使用者的 3D 物件庫）是第一個 3D 試驗場：React Three Fiber 9、three r187、Storybook 11.0.5。物件由 Blender 匯出成 GLB，節點名稱就是部件名（`body`、`ear_l`），材質名稱是 `clay-<色票名>`，色票在 `blender/clay.py` 的 `PALETTE` 字典（34 色、色碼不重複）；`models/manifest.json` 的頂層鍵是物件名稱，與 GLB 檔名一致。物件在 story 裡包在 `<group name={物件名}>` 底下，路徑是 `bunny › Scene › bunny › ear_l`。

2026-12-18 的唯讀探針（headless Chrome，不改專案）證實：在場景建立前定義 `window.__THREE_DEVTOOLS__` 就收得到每個 Scene 與 WebGLRenderer 的 `observe` 事件；材質顏色 `getHexString()` 與色票色碼一致；投影包圍盒畫出的框對得上部件。也看到一個要處理的狀況：晴天時松樹的 `snow` 部件材質是 `clay-cloud`，畫面上卻是松綠（行為在執行時改了顏色）。

## Goals / Non-Goals

**Goals:**

- 綁定推導不再提出與這個 Storybook 無關的檔案。
- 沒有 CSS token 的 3D 專案也能安裝，並在 Storybook 裡點選 3D 物件與部件、看到它的色票、尺寸與來源。
- 對任何 three.js 專案（含 R3F 與原生 three）零設定可用；專案的 `scene` 綁定只是補上色票與物件清單。
- 既有 DOM 檢視、寫入、AI 的行為不變。

**Non-Goals:**

- 3D 的預覽與寫回（換色票、改 `.blend`、重新匯出）：下一個 change。
- 編輯 3D 物件的變換、幾何、行為參數。
- WebGPU renderer、Babylon.js 等其他引擎。
- 3D 選取時的 AI 修改（AI 的允許範圍不含 3D 來源檔）。
- 在 Storybook 11 上驗證 token 寫入（沒有 11 版的 token 試驗場）。

## Decisions

### 推導只採用與這個 Storybook 相關的 token

token 入口的來源只有三種：專案內的入口（優先選 preview 載入的）、preview 載入的檔案（含 CSS `@import` 的遞移關係，可以在專案外）、專案內入口在兄弟資料夾的同結構副本（既有的 source/mirror 設計）。兄弟資料夾的其他入口不再列入候選，也不會當成預設值。找不到任何一種時：專案依賴 `three` 就提出只有 `scene` 的綁定，否則照舊以 `token-entry-not-found` 拒絕。

被否決：保留掃描、只把預設改成「最近修改」或「名稱相似」。這仍然是猜，而且一猜錯就寫到別人的專案。

### 狀態目錄以 projectId 分開

工作區就是專案本身時，舊的預設 `<上一層>/.code-layer` 會讓同一層的所有專案共用 lock 與 journal。改為 `<上一層>/.code-layer/<projectId>`。工作區在專案外（token 在外層）時維持 `<工作區>/.code-layer`，既有專案不受影響。

### 綁定：`tokens` 選填、新增 `scene`

`tokens` 與 `scene` 至少要有一個；沒有 `tokens` 時 `components` 也可省略。`scene` 的鍵：

| 鍵 | 型別 | 用途 |
| --- | --- | --- |
| `palette` | `{ source, block? }` | 色票檔；`block` 限定在某個名稱之後的第一個大括號區塊（如 `PALETTE`）。認得 `"名稱": "#hex"`、`名稱: "#hex"`、`--名稱: #hex` 三種寫法 |
| `materialToken` | 字串 | 正規表示式，第一個捕獲群組是 token 名稱（如 `^clay-(.+)$`） |
| `components` | `{ source }` 或 `{ names }` | 物件清單：JSON 檔的頂層鍵，或直接列出 |
| `units` | 字串 | 顯示尺寸時的單位（如 `m`） |

`schemaVersion` 維持 1：新增的鍵都是選填，舊綁定原樣有效。沒有 `tokens` 時伺服器加上唯讀原因 `no-token-system`，索引只含 `scene`，不載入 postcss、不跑 patcher 自我測試；`extendWithWrites` 本來就會在有唯讀原因時只註冊唯讀的 AI 路由，所以寫入引擎與 AI 都不會啟動。

### 用 three 自己的掛鉤與 raycast，模板不 import three

模板會裝進沒有 three 的專案，不能 `import "three"`。three 在建構 Scene、WebGLRenderer 時會對 `__THREE_DEVTOOLS__` 發 `observe` 事件；preview annotation 在 story 渲染前執行，這時定義（或沿用既有的）EventTarget 就收得到。Vector3、Box3 從場景物件取得建構子（`camera.position.constructor`、`geometry.boundingBox.constructor`），點選則把「長得像 Raycaster 的物件」交給每個網格自己的 `raycast()`，與 three 的 `Raycaster.intersectObject` 同一套數學。相機：R3F 場景從 `scene.__r3f.root.getState()` 取得；其他場景從包住 `renderer.render` 記下的最後一次 (scene, camera)。

被否決：要求專案放一個 `<CodeLayerBridge />` 元件。要改專案程式碼，違背零設定；R3F 以外的專案也用不上。

風險：three 的瀏覽器擴充套件若在我們之後覆寫 `window.__THREE_DEVTOOLS__`，之後建立的場景收不到。可接受：我們先檢查並沿用既有的物件，最壞情況是 3D 選取不可用、DOM 選取照常。

### 3D 選取沿用 ElementTrace，加上 `scene` 欄位

manager 的麵包屑、子層、重新整理後還原、複製參照都以 `Descriptor` 與 `ElementTrace` 為單位。3D 選取產生同樣的結構：`Descriptor.signature.tag` 以 `3d:` 開頭、`anchor.component` 是物件名稱、`path` 是從物件到部件的命名節點；`ElementTrace.rows` 為空、`scene` 帶 3D 資料。檢視器看到 `scene` 就改畫 3D 的分區。這樣 manager 的改動集中在一個元件，其餘機制不動。

### 哪些節點可以選

- 網格一律可選（沒有名字時以幾何類型稱呼）。
- 有名字的群組可選，但跳過「只有一個子節點的非網格節點」（如 GLTF 的 `Scene`）與「名字和最近的可選祖先相同」的節點（如 Blender 的根 `bunny`），所以路徑是 `bunny › ear_l › inner_l`。
- 元件根：`userData.component` 是字串的節點，或名字在 `scene.components` 清單裡的節點；點一下選最外層的元件根，沒有元件根時選命中的網格。

### 來源色票與畫面顏色分開顯示

每個材質列出：材質名稱、由 `materialToken` 取出的色票、色票檔裡的色碼與行號、目前畫面上的顏色。兩者不同時標示「畫面上的顏色被執行中的程式改過」（Storybook 的顏色控制項、行為的 tint 都會造成），不把畫面顏色當成來源。

### 選取框

部件的世界座標包圍盒八個角投影到畫面，取外接矩形，裁切在 canvas 內；有角落在相機後方時以整個 canvas 為框。overlay 本來就每個 animation frame 重畫，所以框會跟著待機動作移動。3D 選取期間 pointer shield 照常擋住事件，R3F 收不到點擊，物件的反應不會被觸發。

## Risks / Trade-offs

- [選取用的是渲染當下的矩陣] → 物件動得很快時框會比畫面晚一幀，可接受。
- [包住 `renderer.render`] → 只記錄參數再呼叫原本的函式，回傳值不變；只在非 R3F 場景才需要它。
- [3D 選取對大型網格（地面、河流）] → 框裁切在 canvas 內；點選以 three 自己的 raycast 為準，和 R3F 的事件一致。
- [Storybook 11 寫入未驗證] → 版本檢查的警告明講。
