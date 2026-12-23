## Context

範本最初從籌碼 K 線專案抽出來。先前的 `generalize-storybook-template` 把籌碼 K 線移出預設畫面，但檔案留在範本裡，安裝時仍會複製。使用者 2026-12-23 決定：範本要通用化，籌碼 K 線的內容全部移除。

實測（2026-12-23）：範本 token 有基礎層 320 個、系統層 823 個、元件層 2,016 個宣告；範本畫面、Inspector 與範例原型只用到系統層 105 個，元件層完全沒用到（只有舊文案與沒人用的樣式引用）。

籌碼 K 線自己的專案（cm-chipK/ds-lab/project）有自己的一份設計系統文件，72 份規格中有 70 份同名檔案；另外 2 份（mystock-utility-icon、quarter-line-status-icon）與簡報只剩本 repo 的 git 歷史。

## Goals / Non-Goals

**Goals:**

- 新專案安裝範本後，檔案裡沒有任何籌碼 K 線的內容。
- 範本自己引用的 token 與文件都有定義，明暗主題都能看。
- 範本檢查不依賴機器上額外安裝的工具。

**Non-Goals:**

- 不改寫 `openspec/` 底下的歷史紀錄；它記載的是「為什麼移除」，改為不隨範本安裝。
- 不改 Inspector 的版面；只改一個 token 名稱，並讓畫面預覽跟著背景主題。
- 不改 addon 與 importer 的程式與版本，只改測試資料與 README 範例的名稱。
- 不更新已經安裝過範本的既有專案。
- 保留 importer 讀取的舊資料鍵 `cmCssToken`；它是相容既有 Figma 檔案的功能，不是範例文字。

## Decisions

### 重新定義一組中性 token，而不是逐條刪除

以範本實際用到的角色為準，重寫三個 token 檔：系統層保留通用角色名稱（surface、outline、primary、spacing、shape、typescale、viewport 等），移除行情、持股、券商、討論區等領域角色；基礎層只留被引用的值與一組完整的間距、圓角刻度；元件層只有 `example-card`。

替代方案：保留原檔、只刪名稱含 portfolio 或 stock 的列。會留下大量沒人用、名稱看不出來源的 token（例如 event、feed、valuation），因此不採用。

### 主色用中性黑白

深色主題的主色是白、淺色主題是黑，讓使用者一眼知道這裡要換成自己的品牌色。不選另一個彩色，避免新專案沿用一個沒有人決定過的品牌色。

### Inspector 的 token 改名，不留別名

`--pi-sys-color-portfolio-allocation-series-4` 改為 `--pi-sys-color-annotation-tertiary`，與同一組的 flow、ratio、touch-target 命名一致。使用處帶內建後備色，因此只更新 UI Flow 模組、尚未補上新 token 的專案，第三種連線顏色仍看得到；安裝程式既有的 `Missing --pi tokens` 訊息會提醒補上。範本與 `storybook-product-prototype` 的副本必須逐位元組相同。

### 新專案必須能安裝並通過檢查

完整驗證時，既有問題一個接一個浮現，之前都被 `rg` 失敗蓋住。它們直接影響本變更的驗收條件，所以一併修正：

- 鎖定檔記錄的 addon 是 0.4.18，實際附的是 0.15.0，npm 會重新解析相依套件；實測 7 分鐘仍未完成。更新鎖定檔後 3 秒完成。只更新必要的套件版本，不重新產生整份。
- `check:figma-plugin` 依賴 addon 已移除的 `plugin-code`。改為檢查附帶的 importer：manifest 指到的檔案存在、程式語法能在 Figma 執行。
- 初始化腳本寫出的設定要與範本自己的設定有相同欄位。
- 淺色主題的樣式選擇器使用 `themeDataAttribute` 對應的屬性名稱。

### 連線標籤的文字在兩種主題都要看得清楚

Inspector 主要連線的標籤以主色的文字色搭配 `ref-color-violet-50`。主色改為黑白後，文字在深色主題是黑、淺色主題是白，因此 `violet-50` 選用對黑、白對比都超過 4.5 的紫色（實測 4.56 與 4.61），不改 Inspector 的配色規則。

### 主題由 loader 設定，畫面預覽帶上背景

2026-12-23 review 發現：UI Flow、Docs、Components、Data 模式會換掉 story，寫在 decorator 裡的主題設定不會執行，所以這些模式切到淺色背景沒有反應。改寫成 loader，Storybook 每次重畫都會執行。畫面預覽是獨立視窗，網址原本不帶背景；`flow-canvas.js` 新增 `setRoutePreviewGlobals`，由 `preview.js` 傳入 `backgrounds` 與 `theme`，快取縮圖也依主題分開存。只更新 UI Flow 模組、沒有呼叫它的專案，行為與之前相同。`flowCanvasVersion` 的格式只到日期，同一天第二次改動沿用 `flow-canvas-2026-12-23`；`prototypeInspectorBuildTag` 改為 `preview-theme-2026-12-23`。

### 縮圖在深色配色下保留明確指定的顏色

縮圖會省略「與瀏覽器預設相同」的樣式，但預設值是在一般配色下讀取的。頁面用 `color-scheme: dark` 時，瀏覽器給按鈕的預設文字色是白色，黑色文字被省略後就變成白底白字。配色不同時，改為一律寫出與瀏覽器預設比較的顏色。

### 狀態色補上底色

`storybook-product-prototype` 的原型樣式會讀 `success`、`warning`、`error` 的 container 色。範本沒有宣告時會用到淺色備用值，深色主題的文字對比只有 1.7 到 2.3。系統層補上三組，兩種主題的對比都在 5.4 以上。

### 以測試擋住再次夾帶

新增測試掃描範本會被安裝的檔案，出現籌碼 K 線的名稱、Figma 檔案代碼或 `cm-` 前綴 token 就失敗，並檢查範本引用的 token 都有定義。

## Implementation Contract

- 安裝到空資料夾後，檔案內容不含 design「移除清單」所列的規格與圖示，也不含這些字樣：`ChipK`、`籌碼`、籌碼 K 線的 Figma 檔案代碼、`portfolio`、`broker`、`mystock`、`main-force`、`realtime-quote`、`stock-`。安裝結果沒有 `openspec/`、`AGENTS.md` 與 `CLAUDE.md`。
- 範本內 `var(--<prefix>-ref|sys|comp-*)` 引用的名稱全部有宣告。
- 安裝到空資料夾並初始化後，`npm install` 能完成，`npm run check` 在沒有 `rg` 的機器上通過；`npm run storybook:build` 成功，預設頁面清單與變更前相同（7 個項目）。
- `componentCatalog` 每個項目的 `designSystemDoc` 都指到存在的檔案。
- 初始化後的專案設定與範本設定欄位相同；切到淺色背景時，Story 與 Inspector 各模式、以及其中的畫面預覽都用淺色 token。
- 初始化其他前綴後，`src`、`tokens`、`design-system` 內沒有 `sbt-`。
- Inspector 兩份副本逐位元組相同，`storybook-product-prototype` 既有測試通過。
- 人工核對：範本各頁在深色與淺色主題的截圖，文字對比清楚、卡片有內距。
- 範圍內：範本、Inspector 該 token、測試資料與範例文字。範圍外：Non-Goals 所列項目。

**移除清單**

- 設計文件 15 份：ANTI_AI_STYLE_RULES、COMPONENT_INVENTORY、DESIGN_ELEMENTS、DESIGN_EVIDENCE_MAP、DESIGN_PRINCIPLES、DESIGN_SYSTEM_KICKSTART、INTERACTION_STATES、NEAR_TOKEN_REVIEW、PAGE_COMPOSITION_RULES、SESSION_STATE、STORYBOOK_COMPONENT_PLAN、STORYBOOK_COMPONENT_QUEUE、STORYBOOK_IMPLEMENTATION_MAP、STORYBOOK_SOURCE_TRACE、TOKEN_ARCHITECTURE。
- 元件規格 72 份：asset-trend-chart bottom-navigation bottom-sheet-cell bottom-sheet-footer-button bottom-sheet-header bottom-sheet broker-icon broker-import-header broker-import-menu broker-import-row button edge-status-toggle empty-state event-filter-dropdown event-filter-option event-filter-sheet event-name-label event-table-row floating-action-pill global-bubble graphic icon main-force-stock-row main-force-trade-tag main-force-weather-indicator market-filter-tab-strip market-tab-strip mystock-utility-icon new-badge popup-dialog portfolio-add-action-button portfolio-add-action-section portfolio-add-holding-sheet portfolio-attribute-label portfolio-fit-assessment-indicator portfolio-fit-chart portfolio-fit-detail-table portfolio-fit-list-header portfolio-fit-stock-row portfolio-fit-stock-sheet portfolio-health-check-cell portfolio-health-check-row portfolio-health-report-section portfolio-manual-import-cell portfolio-manual-import-row portfolio-manual-import-value-field portfolio-preference-header portfolio-preferred-stock-list-header portfolio-preferred-stock-row portfolio-preferred-stock-title portfolio-preferred-stock-top-bar portfolio-profit-summary portfolio-stock-sheet-cell promotional-badge quarter-line-status-icon quote-list-column-header realtime-quote-row realtime-quote-tile relative-date-label return-today-button selection-control similar-stock-button similar-stock-card stock-calendar-cell stock-calendar stock-card stock-label switch top-app-bar trend-analysis-bar-chart trend-analysis-header valuation-label 
- 圖示 26 個：broker-icon/broker-icon-cathay.svg broker-icon/broker-icon-dachang.svg broker-icon/broker-icon-owned-holdings.svg broker-icon/broker-icon-pocket.svg broker-icon/broker-icon-shinkong.svg broker-icon/broker-icon-yuanta.svg graphic/graphic-cloud.svg graphic/graphic-rain.svg graphic/graphic-sun.svg icon/icon-alert.svg icon/icon-bounce.svg icon/icon-direction.svg icon/icon-download.svg icon/icon-edit.svg icon/icon-edu.svg icon/icon-list.svg icon/icon-money.svg icon/icon-mystock-order.svg icon/icon-mystock-sort.svg icon/icon-mystock-sun.svg icon/icon-papger.svg icon/icon-play.svg icon/icon-search.svg icon/icon-setting.svg icon/icon-storage.svg icon/icon-trading.svg 

## Risks / Trade-offs

- [已安裝範本的專案重新安裝時版面顏色會變] → 安裝程式預設拒絕覆蓋既有檔案，只有新專案會拿到新內容。
- [籌碼 K 線專案更新 Inspector 後，第三種連線顏色改用內建色] → 需要原色時在專案補一行新 token；於交付說明提醒。
- [addon 的測試資料與上游 storybook-addons 不同步] → 只改測試與 README，下次同步時以本 repo 為準。
- [刪除後需要查舊內容] → git 歷史保留全部檔案。
