## Context

Code Layer 1.7.0 的 3D 部分：

- 畫布以 three 的 `__THREE_DEVTOOLS__` 掛鉤抓到場景，以 raycast 選到物件；物件名稱來自綁定的 `scene.components`（3d-storybook 是 `models/manifest.json`，頂層鍵就是物件名稱）。參照 v2 帶物件名稱、部件、尺寸、位置、材質與色票，不帶程式碼位置。
- 只有 `scene` 的綁定在有 `scene.write` 時啟動 3D 寫入引擎（server/scene-engine.mjs：日誌、lock、整檔備份、還原，可寫集合在啟動時列舉），AI 流程是 `running → building → checking → imported`，閘門 A 只允許改色票檔的色碼與 `assign`。
- dev server 外掛在 `configureServer(server)` 裡拿得到 Vite，但目前只把 `notifyChanged` 交給 app。

3d-storybook 放物件的寫法（2026-12-18 讀過）：

- 介紹網站頁尾：`PARADE.who: [['tree', 1.05], ['boxer', 0.95], ['hero', 0.9], ['star', 0.85], ['mushroom', 0.7]]`（src/site/Landing.tsx），同一個檔案的「Residents」標題也有 `[['pig', 0.7], ['sheep', 0.7], ['bird', 0.72]]`。
- 村莊：src/world/places.ts 的 `Spot = { name: ObjectName; at: [x, z]; scale?: number; … }`，例如 `{ name: 'bed', at: [-1.3, -1.0], scale: 1.5 }`。
- 物件型別 `ObjectName` 是字串聯集；物件的待機動作、點擊反應以名稱對應（src/behaviors/index.ts），換名稱就跟著換。
- 所有模型都縮到最長邊 1 公尺；manifest 的 `size` 是 `[x, 深度, 高度]`，例如羊 `[0.681, 1, 0.779]`、星星 `[1, 0.266, 0.955]`。2026-12-18 羊換星星時，沿用 0.95 會顯得太寬，改成 0.85。
- 專案有 `typescript` 套件。

## Goals / Non-Goals

**Goals:**

- 在 Storybook 裡選一個 3D 物件，選物件清單裡的另一個物件，就能換掉；能還原。
- 常見寫法（名稱字串放在陣列、物件字面值或 JSX 屬性裡）不經 AI、結果可以預期（A）。
- A 處理不了的寫法交給 AI（B），保證與 1.7.0 的 AI 修改相同：瀏覽器外確認、在複本上工作、通過檢查才寫回、可以還原；而且因為這次 AI 寫的是會執行的程式碼，寫回前先給人看差異。
- 找不到、找到好幾處時說清楚，不猜。

**Non-Goals:**

- 換掉同一個 Blender 場景或同一個 GLB 裡的子物件（要在 Blender 裡換網格）。
- 新增物件（原本沒有的地方放一個）、刪除物件、移動或旋轉物件。
- 同時有 CSS token 與 `scene` 的綁定（與 1.7.0 相同，留待之後）。
- 沒有 `typescript` 套件的專案。
- 執行時期的預覽（不改檔案、先在畫面上看換上去的樣子）。

## Decisions

### 從 story 的原始檔沿 Vite 的模組關係找放物件的那一行

畫布送出請求時附上 story 的原始檔：Storybook 對每一則 story 都設定 `parameters.fileName`（相對於專案根目錄的 importPath）。伺服器確認它在專案裡，從 Vite 的模組關係（`server.moduleGraph`，Vite 6 以上是 client 環境的 module graph）找到這個模組，沿 `importedModules` 廣度優先走訪，只收工作區內、不在 `node_modules`、符合 `scene.swap.files` 的檔案，最多 200 個模組。

每個檔案以專案自己的 `typescript`（從專案根目錄 `createRequire` 解析）的 `createSourceFile` 解析，收集內容等於物件名稱的 `StringLiteral` 與 `NoSubstitutionTemplateLiteral`，但排除：型別位置（`LiteralTypeNode`，例如 `type ObjectName = 'sheep' | …`）、屬性名稱（`{ 'sheep': … }` 的鍵）、import／export 的模組路徑、`import()` 與 `require()` 的引數、`obj['sheep']` 的索引、`case 'sheep':`、比較運算的兩邊（`kind === 'sheep'`），以及方法呼叫的引數（呼叫對象是屬性或索引存取，例如 `c.part('star')`、`c.glow('star', …)`）：這些是在查東西或指名部位，不是放物件。直接呼叫函式的引數（`place('sheep', 1.2)`）與 JSX 屬性的字串（`<Model name="sheep" />`）算在內。

（實作時在 3d-storybook 的瀏覽器測試發現：頁尾的星星原本找到 6 處，其中 4 處是 behaviors/index.ts 的 `c.part('star')` 之類；排除方法呼叫的引數後剩 2 處。）

每個候選位置帶：檔案、起訖位移、行號、那一行的內容、檔案的 SHA-256，以及旁邊的大小數字：

1. 字串是陣列字面值的第 i 個元素，第 i+1 個元素是數字字面值；
2. 字串是物件字面值裡某屬性的值，同一個物件字面值有數字字面值的 `scale` 屬性；
3. 字串是 JSX 屬性的值，同一個元素有 `scale={數字}` 屬性。

都不是就沒有大小數字（A 只換名稱）。

只找到一處就預先選好；找到好幾處就全部列出，讓人選，不猜（同一個檔案的同一個陣列裡出現好幾次時，標出是第幾個）。一處都沒有就回報 `swap-not-found`，面板引導改用 B。

被否決：搜尋整個 `src/` 的字串。3d-storybook 的 `'sheep'` 出現在十幾個檔案，大多是別的 story；模組關係只列這則 story 真的用到的檔案，也處理了路徑別名。被否決：從 React fiber 的除錯資訊反查原始碼位置。React 19 已拿掉 `_debugSource`，`_debugStack` 要再經 source map 轉換，而且 R3F 的物件不直接對應 fiber，太脆弱。被否決：用正規表示式找字串。分不出註解、型別與屬性名稱，也無法檢查改完有沒有語法錯誤；不把解析器打包進模板（太大，acorn 也不能解析 TypeScript），沒有 `typescript` 套件就回報 `swap-needs-typescript`。

### A：Code Layer 直接替換字串（不經 AI）

`POST /scene/swap`，內容為 story 原始檔、物件名稱、目標名稱、候選位置（檔案、起訖位移、SHA-256），以及選填的新大小數字。伺服器依序檢查：

- 檔案目前的 SHA-256 與候選位置相同，否則 `stale-file`（定位之後檔案被改過，重新定位）；
- 起訖位移之間仍是帶引號的物件名稱；
- 目標名稱在物件清單裡、不同於原名稱、不含引號、反斜線、換行；
- 新大小是 0.01 到 100 的有限數字，最多三位小數，而且候選位置確實有大小數字。

替換時保留原本的引號，大小數字換成新值。改完再解析一次，語法錯誤的數量不得增加（`swap-syntax`）。通過後經 3D 寫入引擎寫入：和 AI 匯入相同的整檔備份紀錄（來源標成 `swap`），所以崩潰復原與還原堆疊不需要改。Storybook 以 HMR 更新 story，不必重新載入。

選取跟著換：面板在寫入之前送 `select-swapped`（`phase: "expect"`），畫布記下舊物件所在的畫布（它在頁面元素樹裡的位置）、世界座標，以及當下已有哪些叫新名稱的物件；寫入之後送 `written`（失敗送 `cancel`）。畫布每 250 毫秒找一次「寫入前不存在、叫新名稱、在同一個畫布」的物件，選世界座標最近的那個，最多等 10 秒；等待期間不自動恢復舊的選取（否則 HMR 後會以舊描述子選到別的場景裡同名的物件）。10 秒內同一個畫布都沒有，就取頁面上與舊畫布位置重疊的畫布裡的，或整頁唯一的新物件，否則取消選取。

（實作時發現兩件事：3d-storybook 的 Landing.tsx 一改，HMR 會換掉頁面上每一個畫布，而且載入期間版面會暫時位移，所以畫布不能用物件身分或頁面座標比對，改用元素樹的位置；事件的欄位不能叫 `from`，它和通道信封標示傳送端的 `from` 衝突，改叫 `object`。）

A 和面板裡直接改 token 一樣，按下就寫，不經瀏覽器外確認：它只能把「等於清單物件名稱的字串」換成「另一個清單物件名稱」，並改相鄰的一個數字，影響有上限，而且可以還原。面板在按下前顯示那一行改前改後的樣子。

### B：交給 AI 改放物件的程式碼

3D 的 AI 對話框多一種請求 `swap`（從「換成…」的「交給 AI…」打開，帶入選好的目標物件；也可以只用文字描述）。請求檔寫明：選取的物件、目標物件（若有）、所有候選位置與那一行的程式碼、物件清單與尺寸、允許修改的檔案、規則（只改這些檔案、不新增或刪除檔案、不新增 import、變更越少越好），以及結果檔格式：除了 `status` 與 `summary`，`swap: { from, to }` 寫明換掉的與換上的物件名稱。

允許修改的檔案 = 這則 story 的模組關係中符合 `scene.swap.files` 的檔案（最多 20 個，候選位置所在的檔案排在前面）。所以 `<Sheep />` 這種一個物件一個元件、A 找不到字串的寫法，B 仍然可以改。

閘門 S（AI 完成後，在複本上）：

- 沒有新增或刪除檔案；修改的檔案都在允許的清單裡；
- 所有檔案加起來新增加刪除的行數不超過 `scene.swap.maxLines`（預設 30）；
- 每個修改過的檔案：語法錯誤的數量不增加；import／export 宣告、`import()` 與 `require()` 呼叫的數量不增加；
- `swap.to` 是清單裡的物件名稱，而且出現在新增的行裡。

任何一條不符合就 `rejected`，專案完全不變。

### B 通過閘門後先給人看差異：新增 `review` 狀態

`running → checking → review → imported`，或 `review → discarded`。`review` 時伺服器保留複本與它的差異，繼續持有寫入 lock（期間其他寫入被擋下，和 AI 執行中一樣）；面板顯示每個檔案的統一差異格式（最多 400 行），與「套用」「捨棄」兩個按鈕。套用時照既有的匯入（`stale-base` 檢查、日誌、可還原）；捨棄或 30 分鐘沒有回應就結束並刪除複本。瀏覽器外的確認視窗列出 AI 可以修改的檔案，並說明「通過檢查後會先在面板上顯示差異，按套用才寫回」。

原因：1.7.0 的 AI 只改色票的色碼，閘門可以完整驗證；這次 AI 寫的是會在 preview 裡執行的程式碼，閘門只能擋明顯越界的修改，判斷不了語意。差異在寫回前不會執行，給人看一眼的成本很低。被否決：和顏色修改一樣通過閘門就自動匯入。在面板上按「套用」而不是瀏覽器外確認：要防的是 AI 寫的程式碼，它在套用前沒有執行，不能代替人按下。

### 面板：3D 物件的「換成…」

`scene.swap` 可用時，3D 物件面板在材質之後多一段「換成…」：

- 物件清單：名稱、預覽圖（綁定有 `scene.swap.preview` 時，由 `GET /scene/preview/:object` 提供，只送 png、jpg、webp）、尺寸，可以篩選；選取中的物件不列出。
- 選好目標後列出候選位置（檔案:行號與那一行的程式碼）；有大小數字時，大小欄預填建議值（人改過就保留，換目標或位置才回到建議值）。
- 好幾處時，若選取物件三軸的 scale 相同、而且恰好一處的大小數字等於它，就預選那一處並寫出原因（「大小數字和物件的 scale 0.85 相同」）；否則不預選，讓人選。3d-storybook 頁尾的星星有 `['star', 0.85]` 與 Sky.tsx 的 `<WorldObject name="star">` 兩處，前者會被預選。
- 建議值：綁定有 `scene.swap.size`（物件清單裡尺寸欄位的鍵名，以及寬、高是第幾個數）時，讓正面看到的面積相同：新大小 = 舊大小 × √(舊寬 × 舊高) ÷ √(新寬 × 新高)，取兩位小數。3d-storybook 的羊（0.95）換星星會得到約 0.71；實際手調是 0.85，因為星星的尖角之間是空的，看起來比外框小，所以這只是預填。沒有這個設定就沿用原本的數字。
- 按鈕「替換」（A）與「交給 AI…」（B，需要 AI 已就緒）。A 不可用時（找不到、需要 TypeScript）按鈕停用並寫出原因。

### 綁定與寫入引擎

`scene.swap`：

- `files`：放物件的程式碼可能在哪些檔案，相對於專案根目錄的 glob 陣列（1 到 20 個，展開後必須在工作區內），例如 `["src/**/*.{ts,tsx}"]`；
- `preview`：選填，含 `{object}` 的預覽圖路徑樣板；
- `size`：選填，`{ key, width, height }`，3d-storybook 是 `{ "key": "size", "width": 0, "height": 2 }`；
- `maxLines`：選填，1 到 200，預設 30。

沒有 `scene.components` 時無效；與 `tokens` 同時存在時無效。有 `scene.swap` 時，即使沒有 `scene.write` 也啟動 3D 寫入引擎（只註冊 A 需要的路由與還原）；可寫集合加上啟動時 `files` 展開的檔案（與既有相同的 realpath 與跨磁碟檢查），啟動後新建的檔案要重開 Storybook 才可寫。B 另外需要 `agent`；沒有 `scene.write` 時，3D 的 AI 對話框只提供換物件、不提供改顏色。

推導（derive_binding.mjs）在只有場景的提議裡，偵測到 `scene.components` 與專案的 `typescript` 套件時，提出 `scene.swap`（`files` 取專案原始碼資料夾、偵測到 manifest 有三個數字的尺寸欄位時附上 `size`），列為待確認，不寫進草稿。

## Risks / Trade-offs

- [AI 寫的程式碼會在 preview 裡執行] → 閘門 S 擋越界（檔案、行數、import），`review` 先給人看差異，可以還原。
- [Vite 的模組關係只包含已經載入的模組] → 選取時這則 story 已經載入，它用到的模組都在；找不到 story 的模組就回報 `swap-story-file-unknown`。
- [同一個名稱出現好幾次] → 列出全部、標出位置與順序，讓人選，不猜。
- [HMR 會讓 story 的狀態重來（例如遊戲回到開場）] → 和手動改程式碼一樣；報告提醒一次。
- [專案在定位之後被別的編輯器改過] → A 以 SHA-256 拒絕（`stale-file`），B 以既有的 `stale-base` 拒絕。
- [`size` 的建議值不一定好看] → 只是預填，可以改；沒有設定就沿用原本的數字。

## Migration Plan

新鍵選填；沒有 `scene.swap` 的綁定行為與 1.7.0 相同。已安裝 1.7.0 的專案以 `install_code_layer.mjs --update` 升級（先 dry run），使用者同意後再加上 `scene.swap`：它讓 Code Layer 可以改專案的原始碼，和 `scene.write` 一樣要先說明並取得同意。

## 使用者確認（2026-12-18）

看過提案後，使用者確認了三個由 AI 提出的決定：B 通過閘門後先在面板上看差異、按套用才寫回（「可以」）；大小建議值以正面面積相同來算（「好」）；A 在面板上按下就寫、不經瀏覽器外確認（「可以」）。

## Open Questions

- A 之後要不要支援改位置（陣列或 `at` 屬性裡的座標）與方向。
- `review` 要不要也用在 1.7.0 的顏色修改，讓兩種 AI 修改的流程一致。
- 同時有 token 與 `scene` 的專案要不要支援換物件（與 1.7.0 的同一個問題）。
