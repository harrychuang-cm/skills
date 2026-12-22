## Context

安裝器的版本檢查在 `scripts/lib/plan.mjs` 的 `platformIssues`：讀 `node_modules/storybook/package.json` 的版本，主版本 11 提出 `storybook-version-partly-verified`、10 以外提出 `storybook-version-unverified`、讀不到也提出 `storybook-version-unverified`；三種都只是警告，不擋安裝。`test/test_installer.test.mjs` 的版本測試鎖住這三種結果，`test/installer_helpers.mjs` 的問題代碼整理函式把兩個版本代碼濾掉，其他安裝測試才不會因執行環境的 Storybook 版本而不同。

預覽頁（`runtime/livePreview.ts` 的 `LivePreview`）預覽的是面板同步過來的暫存修改（`drafts`、`transient`），扣掉兩種：面板記為已套用的（`settled`，面板重新暫存同一個 id 時會拿掉），以及預覽頁自己為了套用而暫停的（`localSettled`）。`runtime/index.ts` 在套用前量測（`arm`）與寫入後驗證（`verify` 的 `settleAndClear`）把修改 id 加進 `localSettled`，只有面板送來取消套用（`applyCancel`）時才拿掉。修改的 id 是固定的（token 修改是 `token:<名稱>`、宣告修改是檔案、規則序號與屬性），所以套用過的修改在同一個預覽頁裡永遠被扣掉。面板的修改有建立時間 `createdAt`（`manager/drafts.ts` 的 `makeDraft` 沿用同 id 暫存中修改的時間，沒有才用現在時間；套用完成後修改已不在暫存清單，所以再暫存一定是新的時間）。

R2–R5 已在 3d-storybook 複本（Storybook 11.0.5、port 6029）跑過 `test/run_combined_browser.mjs` 的 B1–B17：token 改寫（元件、系統、主題區塊）、別名改寫、3D 物件調大小，都經面板套用、驗證、還原。實驗專案都是 Storybook 10.4.1；寫死的值換 token、版面關鍵字、新增版面宣告、反向還原只在 10 的 core loop 腳本裡驗證過。

## Goals / Non-Goals

**Goals:**

- 面板能做的 CSS 寫入種類都在 Storybook 11.0.5 跑過套用、驗證、還原，然後拿掉 11 的警告。
- 套用結束後再暫存同一個修改時，預覽頁照常預覽與回報狀態，不必重新整理。

**Non-Goals:**

- AI 請求在 11 的實際執行、元件規格表改寫、實驗專案升級、Storybook 12。
- 改寫 core loop 或 AI 的瀏覽器腳本（它們綁在實驗專案）。

## Decisions

### 10 與 11 都不警告，代碼只留一個

11.x 的寫入在本 change 驗證完後，10 與 11 的支援程度相同，分兩個代碼沒有意義。其他主版本（含 12）與讀不到版本照舊提出 `storybook-version-unverified`，訊息改成「只在 10.x 與 11.x 驗證過」。`storybook-version-partly-verified` 移除，不保留成別名：它只是警告，沒有程式依賴這個代碼。替代方案「11 改成 info 層級」被否決：安裝器沒有 info 層級，而且沒有要提醒的事。

### 暫停預覽記住是哪一次暫存

`localSettled` 從 id 的集合改成 id 對 `createdAt` 的對照：`settleLocal(ids)` 記下預覽頁當時看到的同 id 修改（暫存清單或 transient）的 `createdAt`，看不到時記 `null`；`effectiveDrafts` 只扣掉 `createdAt` 相同的修改；`unsettleLocal` 照舊整筆拿掉。套用中的修改還是同一次暫存（同一個 `createdAt`），所以照舊不預覽；套用結束後再暫存是新的 `createdAt`，所以會預覽。替代方案：(a) 面板重新暫存時另外送一個事件叫預覽頁拿掉 id——多一個事件，而且事件與同步的先後要另外處理；(b) 驗證結束就清掉 `localSettled`——驗證結束到面板同步 `settled` 之間，預覽頁會短暫把已寫入的修改又預覽一次（同一個值疊上去，但狀態會閃）。記建立時間不需要新的事件，也不依賴先後順序。

### 驗證把 flow-start／flow-end 當成 flex-start／flex-end

R6 第一次跑 B19 時發現：Chrome 159 把 `justify-content`、`align-items` 的 `flex-start`、`flex-end` 計算值回報成 `flow-start`、`flow-end`（在 `about:blank` 直接設定也一樣，與 Storybook 無關）。`runtime/verify.ts` 平常比對的是套用前量到的預覽值（同一個瀏覽器、同一種寫法），所以一般套用照常是 verified；但沒有量測時（套用時元素不在這一頁，回到那一頁再驗證），預期值是 `toKeyword` 本身，`flex-end` 對 `flow-end` 會判成 mismatch。`shared/layout.mjs` 新增 `sameKeyword(a, b)`：兩邊把 `flow-start`、`flow-end` 換成 `flex-start`、`flex-end` 後相等就算相同；`verify.ts` 的 `sameValue` 在字串不相等時先用它比。放在共用模組是為了能用 node 測試。替代方案「預期值改用瀏覽器實際的寫法（暫時掛一個元素量）」被否決：驗證時在頁面上加元素可能觸發 story 自己的 MutationObserver。面板裡沒有宣告的版面列以計算值標示目前的選項，遇到 `flow-end` 時不會標出目前選項；這只發生在值來自沒建索引的規則或繼承時，不在本 change 範圍。

### 驗證放在 combined 腳本，選用、以環境變數開啟

新檢查放進 `test/run_combined_browser.mjs`（它已經跑在 3d-storybook 複本上），用新的環境變數開啟，未設定時略過，既有用法不變：

- `CODE_LAYER_COMBINED_LITERAL`（元素選擇器）：B18 寫死的顏色換成 token。
- `CODE_LAYER_COMBINED_FLEX`（flex 容器選擇器）：B19 換 `justify-content` 的關鍵字、B20 新增 `align-items`。
- `CODE_LAYER_COMBINED_EDITS_FILE`：上面兩者所在的元件樣式表（預設 `src/site/code-layer-demo/edits.css`）。
- B21（套用並還原後再暫存同一個 token 修改）與 B22（手動修改後反向還原）只用既有的 `ELEMENT`、`COMP`、`TO`，一律執行。B21 從新的預覽頁開始，中途不換預覽頁。

既有 B9、B11、B14 開頭換新預覽頁的步驟保留（讓每項檢查不依賴前一項），但註解不再說是為了避開這個問題。

## Implementation Contract

- **行為**：
  - Storybook 10.x 或 11.x 的專案，`install`、`--check`、`--update` 不再提出任何版本警告；其他主版本或沒有 `node_modules/storybook` 時提出 `storybook-version-unverified`。
  - 同一個預覽頁裡，一個修改套用（並還原或不還原）之後再暫存同一個修改，變更清單的狀態是「預覽中」，頁面顯示新的值；套用進行中（量測到驗證結束）的修改照舊不預覽。
- **介面**：`shared/layout.mjs` 的 `sameKeyword(a: string | null, b: string | null): boolean`（與 `.d.mts`）；`LivePreview.settleLocal(ids: string[])`、`unsettleLocal(ids: string[])` 簽名不變；`localSettled` 型別改為 `Map<string, number | null>`。安裝器問題代碼少了 `storybook-version-partly-verified`。瀏覽器腳本的新環境變數如上。
- **失敗**：版本檢查讀不到檔或版本格式不對時照舊提出 `storybook-version-unverified`，不擋安裝。`settleLocal` 找不到同 id 的修改時記 `null`，之後同 id 的任何暫存都照常預覽（那時這個修改已不在預覽頁上，沒有東西要暫停）。
- **驗收**：
  - `test/test_installer.test.mjs` 的版本測試：`10.1.4` 與 `11.0.5` 都沒有問題、`12.0.0` 與讀不到是 `storybook-version-unverified`（先改測試、看到失敗再改程式）。
  - 1.15.0 的 3d-storybook 複本上，新的 B21 失敗（再暫存的修改沒有狀態或不是預覽中）；修正後通過。
  - 1.16.0 的 3d-storybook 複本（Storybook 11.0.5）跑 `run_combined_browser.mjs` B1–B22 全數通過，B18–B20 的套用結果是 verified，還原逐位元組；結束後複本的檔案雜湊與開始時相同。
  - `test/test_layout.test.mjs` 的 `sameKeyword` 表（`flex-end` 與 `flow-end` 相同、`flow-start` 與 `flex-start` 相同、`flex-end` 與 `flex-start` 不同、`end` 與 `flow-end` 不同、null 不同），先失敗再通過。
  - 全套 node 測試只剩既有的 `test_patcher` 失敗；`tsc` 錯誤數維持 84；`build_template_manifest.mjs --check` 通過。
- **範圍**：包含上面的安裝器、預覽頁、版本、測試、文件；不含 AI 請求、規格表、實驗專案、core loop 腳本。

## Risks / Trade-offs

- 驗證只在一個 Storybook 11 版本（11.0.5）與一個專案上做；11 之後的小版本若改了預覽 iframe 的樣式表處理，可能需要重新驗證。文件寫明驗證過的版本。
- `createdAt` 是毫秒時間：同一毫秒內套用結束又重新暫存同一個修改才會誤判，人操作不會發生。
