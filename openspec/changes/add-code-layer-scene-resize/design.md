## Context

1.8.0 的直接換物件（`add-code-layer-scene-swap`）已經有三個部分：定位器 `locate()` 沿 Vite 模組圖找 story 用到的檔案，用專案自己的 TypeScript 找出寫著物件名稱的字串，並記下旁邊的大小數字（陣列下一個數字、同一個物件字面值的 `scale`、同一個 JSX 元素的 `scale={數字}`）；`planSwap()` 檢查雜湊與位置後改名稱和大小；`engine.applySwap()` 整檔備份、寫入、記一筆可以還原的紀錄。畫布在換物件後找「新出現的同名物件」來選取。調大小可以沿用前兩個部分，但畫布那一段要另外處理：調大小時物件名稱不變，熱更新可能沿用原本的 Object3D，就不會有「新出現的」物件。

## Goals / Non-Goals

**Goals:**

- 不經 AI，只改一個大小數字，可以還原。
- 定位、預選、檢查與換物件一致，同一套程式碼。
- 寫入與還原後，選取都留在同一個物件上。

**Non-Goals:**

- 位置、旋轉、各軸不同的縮放（`scale={[1, 2, 1]}`）。
- 在沒有寫大小的地方新增大小（例如補上 `scale` 屬性）。
- 新的綁定鍵：沿用 `scene.swap`。
- 交給 AI 調大小：AI 換物件的閘門要求換上另一個物件，不在這次範圍。

## Decisions

### 沿用 scene.swap，不新增綁定鍵

調大小用的檔案範圍、TypeScript 需求和定位器都和換物件相同。另開 `scene.resize` 要多一份推導、驗證和說明，而且兩者永遠一起出現。替代方案：新增 `scene.resize` 讓專案只開其中一個；沒有需求，不做。

### planResize 與 planSwap 共用定位檢查

把「讀檔、比對雜湊、在相同位置找到候選」抽成一個共用函式，`planSwap` 和新的 `planResize` 都用它，所以 `stale-file`、`read-only`、`swap-target-invalid` 的判斷只寫一次。`planResize` 只替換 `found.size` 的範圍；沒有大小數字就回 `swap-size-invalid`，大小和原本相同回 `schema-invalid`。不新增錯誤代碼，所以兩份訊息目錄只多介面文字。

### applyResize 與 applySwap 共用寫入

引擎裡把換物件的寫入抽成共用函式，紀錄的 `source` 分別是 `swap` 與 `resize`；調大小的紀錄帶 `resize: { object, from, to }`，`state().undoStack` 一併帶出。還原沿用 `POST /undo`。

### 選取跟隨：同名時也接受原本的物件

畫布的 `swapEvent` 收到 `object === to` 時，記下原本選取的物件與它的縮放。寫入後每 250 毫秒檢查一次，最多 10 秒：先找同一個畫布上新出現的同名物件（熱更新重建了物件），再看原本的物件是否還在場景裡且縮放已經改變（熱更新沿用了物件）；兩者擇一就重新選取，讓面板讀到新的縮放。10 秒到了原物件還在，也重新選它；都不在才走原本的退路。替代方案：寫入後直接重新選原物件；但熱更新還沒到，面板會讀到舊的縮放。

### 報告沿用 lastSwap

`lastSwap` 多一個 `kind`（`swap`／`resize`）與 `sizeFrom`、`sizeTo`。報告與還原按鈕沿用，只換文字；「換成…」與「大小」兩個區塊在寫入或還原後都會重新定位。

## Implementation Contract

- `planResize({ config, ts, body })`，body 只接受 `object`、`candidate`（`file`、`start`、`end`、`hash`）、`size`；size 是 0.01 到 100 的有限數字，寫入時最多三位小數（`formatSize`）。回傳與 `planSwap` 相同欄位，另加 `from`（原本的數字）與 `to`。
- 拒絕：`swap-needs-typescript`（沒有 typescript）、`schema-invalid`（欄位不對、大小超出範圍、大小沒變）、`swap-target-invalid`（物件不在清單）、`read-only`（檔案不在 `scene.swap.files`）、`stale-file`（雜湊或位置不符）、`swap-size-invalid`（這一處沒有大小數字）、`swap-syntax`（解析錯誤變多）。
- `POST /scene/resize` 只在綁定有 `scene.swap` 時註冊；AI 執行中由引擎回 `agent-run-active`。
- 驗證目標：`storybook-code-layer/test/test_scene_resize.test.mjs`（規格的 Example 表、拒絕、引擎寫入與逐位元組還原、重啟後還認得紀錄、路由註冊），以及在 3d-storybook 複本上的無頭瀏覽器檢查（選取 star、調大小、選取保留、還原）。
