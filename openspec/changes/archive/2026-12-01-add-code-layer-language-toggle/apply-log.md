# add-code-layer-language-toggle：執行紀錄

日期：2026-12-01。試驗場：`cm-ds-extractor-lab/80sJP-Fable`（Storybook 在 6006）。

## 起因與範圍

使用者在 2026-11-27 同意依序實作 ai-dialog（1.3.1）→ tokenize-literals（1.4.0）→ 本 change → add-code-layer-runner-fallback，2026-12-01 說「請開始實作」。實作前以 `/spectra-ingest` 把文件改成以現況為基底（功能範圍與已定案的決定不變）：

- 基準改為 1.4.0（commit ab1e3ef），模板版本 1.5.0，回復時換回 1.4.0。
- 試驗場的綁定現在固定 `"locale": "zh-Hant"`（使用者為了看中文而加的暫時作法，正是本 change 要取代的）；測試瀏覽器以 `--lang=zh-TW` 啟動。任務 3.1 原本的「綁定沒有 locale、瀏覽器為英文」在測試環境做不出來，改成以攔截的 index（`patchIndex`）把綁定設成 `en`，對應 spec Scenario「The viewer's choice wins and is remembered」。
- delta spec 不用改：現行 `openspec/specs/code-layer-panel` 的「Interface language」與 delta 的基底一致。

## 開始前的試驗場狀態

- 雜湊基準：試驗場 505 個檔（排除 node_modules、.git、狀態目錄），存在本次工作階段的暫存目錄。
- 還原堆疊 17 筆，全部是使用者自己的套用（與 tokenize-literals 開始時相同），測試不得還原。
- 基準測試：單元測試 211 項中 208 通過、3 略過（需要額外環境變數的選用測試）。

## 做了什麼

- `shared/i18n.ts`：`resolveLocale(binding, browser, viewer?)`，順序為使用者的選擇 → 綁定 → 瀏覽器 → 英文；模組記住綁定與使用者的選擇，`applyBindingLocale` 與新的 `setViewerLocale` 都經同一個 `settle()` 決定目前語言，所以 index 重新載入不會蓋掉使用者的選擇；新增 `getViewerLocale`。
- `manager/persist.ts`：`loadViewerLocale`／`saveViewerLocale`，單一 key `code-layer/v2/locale`（JSON 字串），讀不到、值不認得或儲存被封鎖時視為沒有選擇，寫入失敗時只留在記憶體。import 改為帶 `.ts` 副檔名，讓 Node 測試可以直接載入。
- `manager/actions.ts`：`switchLocale()`（換成另一種、存起來、通知 preview）與 `announceLocale()`。
- `manager.tsx`：啟動時讀回上次的選擇；以 `onLocaleChange` 統一把 `localeTick` 加一（取代 `api.ts` 原本依回傳值手動加一）；preview 回報 `ready` 時送出語言事件。
- `shared/protocol.ts`：`EVENTS.locale`（manager → preview，`{ locale: "zh-Hant" | "en" | null }`）。
- `runtime/index.ts`：收到事件後 `setViewerLocale`，語言有變就 `overlay.relabel()`，不重新載入 story。
- `manager/Inspector.tsx`、`manager/styles.ts`：標題列在「複製物件參照」與「收合」之間加上 `TextButton`（`data-code-layer-action="language"`、`data-locale`），文字「中」或「EN」，tooltip 與 aria-label 說明目前語言與切換後的語言。
- 兩個語言目錄各新增 `inspector.languageShort`、`inspector.language`。
- 版本 1.5.0；`TEMPLATE_MANIFEST.json` 重建（108 檔），`KNOWN_MANIFESTS.json` 記錄 1.5.0。
- 文件：README（介面語言的說明、`locale` 的意義、1.4.0 → 1.5.0 升級段、使用步驟第 10 項）、SKILL.md（`locale` 的說明）、`docs/skills-usage.md`、使用說明 `docs/code-layer-guide.html`（模擬器的語言改由檢視器標題列的按鈕切換、介面導覽多一個編號、常見問題改為「介面可以換成中文或英文嗎？」、更新紀錄 1.5.0、`GUIDE_VERSION` 1.5.0），重新發布到同一個 artifact（Version 7）。

測試：

- `test_i18n.test.mjs`：spec 範例表五列、已選擇時 index 重新載入不改語言、儲存拋出例外時讀到沒有選擇且切換仍在記憶體生效。
- `test_agent_confirm.test.mjs`：請求帶 `en` 時確認摘要的專案一行以「Project」開頭、帶 `zh-Hant` 時是「專案」，與綁定的語言無關。
- `test_installer_update.test.mjs`：升級測試改為 1.4.0 → 1.5.0（沒有新增檔案；使用者改過的受管理檔改用 `manager/Tool.tsx`）。
- `run_core_loop_browser.mjs` 新增 stage 18：18.1 標題列按鈕、選擇優先於綁定並在重新整理後保留、移除選擇後回到綁定；18.2 從英文切到繁中時外框標籤、工具列與開著的 AI 對話框立即改變，選取與頁面不變，index 重新載入與重新整理後仍是繁中；18.3 試驗場沒有改變。
- `run_agent_browser.mjs` 新增 A14：繁中瀏覽器切成英文後送出的請求，`POST /agent/runs` 的 `locale` 是 `"en"`，對話框顯示英文的等待確認說明。

## 與提案、設計不同之處（設計文件已改成實作的樣子）

- AI 瀏覽器測試的 `--setup` 現在會暫時拿掉綁定的 `locale`：試驗場綁定固定 zh-Hant 之後，A6（英文瀏覽器顯示英文介面）在 1.4.0 也會失敗。`--setup` 本來就會暫時改寫綁定以開啟假的 AI 執行器，`--teardown` 逐位元組還原（以雜湊確認），使用者自己的 `agent-runners.json` 也還原。design 的 Context 已註明這個例外。
- 測試輔助 `clickIn`（`run_core_loop_browser.mjs`）改為目標位置連續兩次量測相同才點擊：完整 stage 14 裡 14.3 兩次點到上一列（字級而不是文字色），單獨跑或只搭配 14.1 或 14.2 都會通過，表示是列在量測之後才補進上方造成的時序問題。修正後 stage 14 連跑兩次 8/8，完整核心測試 91/91。
- 使用說明拿掉了模擬器上方的「介面語言」切換，改用檢視器標題列的按鈕，和真的工具一致。

## verify 與 review 之後的修正

- verify Warning：18.2 原本依賴試驗場真實的綁定語言（zh-Hant），試驗場照 README 建議拿掉 `locale` 後就會失敗 → 改用 `patchIndex` 把綁定設成 `en`，方向改為英文 → 繁中，與 spec 情境一致。
- verify Warning：design 寫「測試不得改動這個綁定」，與 AI 測試的 `--setup` 不符 → design 補上例外說明。
- verify Suggestion：工具列與開著的 AI 對話框沒有測試 → 18.2 加上工具列 aria-label 與 AI 對話框文字的斷言（AI 可用時才開對話框，開啟不會送出任何請求）。
- verify Suggestion：proposal 的 Impact 與實際改動不一致 → 補上 actions.ts、styles.ts、manager.tsx、docs/skills-usage.md 與三個測試檔，拿掉沒有改的 channel.ts。
- review Suggestion：README 說選擇「所有專案共用」，實際上只有同一個網址與 port 共用 → 改正說明。

## 驗證結果

- 單元測試：214 項，211 通過、3 略過、0 失敗。
- 瀏覽器核心迴路：91/91（stage 6–18）；18.2 改寫後 stage 18 重跑 3/3。
- AI 瀏覽器：14/14（A1–A14）。
- live API：11/11；build：3/3。
- `build_template_manifest.mjs --check`：current（108 檔）；試驗場 `install --update` 寫入 1.5.0 的收據，`install --check`：complete。
- 使用說明 headless 檢查：沒有 script 錯誤，7 段旅程都走到最後，1280 與 400 寬沒有水平捲動。
- `spectra validate`：valid。

## 結束時的試驗場狀態

- 與開始時相比，只有 Code Layer 安裝目錄的 12 個模板檔與安裝收據改變（升級到 1.5.0，內容與 repo 的模板相同）；token、鏡像、元件樣式表、規格文件、衍生文件與綁定都和開始時逐位元組相同。
- 還原堆疊與開始時相同（使用者自己的 17 筆，未動）。
- Storybook 在 6006 以 1.5.0 執行中；瀏覽器的 `code-layer/v2/locale` 測試結束時都已移除。
