## 1. 前置

- [x] 1.1 確認本 change 的基準 Code Layer 1.4.0（commit ab1e3ef，含 add-code-layer-ai-dialog 與 add-code-layer-tokenize-literals）已提交，基準測試通過，並記錄試驗場的起點。驗證：`git status --short` 除了不屬於本 change 的 `anti-ai-style-explainer/` 之外沒有其他項目；`node --test 'storybook-code-layer/test/*.test.mjs'` 沒有失敗（3 個需要額外環境變數的選用測試略過不算失敗）；記下試驗場 80sJP-Fable 開始前的還原堆疊（使用者自己的套用，以當下的清單為準，不寫死筆數）與受治理檔案的雜湊，作為之後所有瀏覽器測試結束時比對的基準。若基準未提交，停下來請使用者決定，不在本 change 中代為提交。

## 2. 語言決定順序與儲存

- [x] 2.1 [after: 1.1] 使用者自己的選擇優先於綁定與瀏覽器語言，並且會被記住：依 design「使用者的選擇存在 localStorage 的單一 key，不跟專案綁在一起」與「manager 是語言選擇的唯一來源，以 channel 事件通知 preview」，在 storybook-code-layer/template/code-layer/shared/i18n.ts 新增 `setViewerLocale`，`resolveLocale` 增加選用的第三個參數 `viewer`，`applyBindingLocale` 改為一併考慮已設定的選擇；storybook-code-layer/template/code-layer/manager/persist.ts 新增以 `code-layer/v2/locale` 讀寫選擇的函式，並以既有方式防護。完成時成立 spec「Interface language」的決定順序部分。驗證：storybook-code-layer/test/test_i18n.test.mjs 新增並通過——spec「which language is shown」表格的五列各一個斷言；已設定選擇時，再呼叫 `applyBindingLocale("en")` 不會改變語言；localStorage 的 `getItem` 與 `setItem` 拋出例外時讀到「沒有選擇」，而且切換在記憶體中仍然生效；既有兩個參數的 `resolveLocale` 斷言不變並通過。

## 3. 切換按鈕與畫布同步

- [x] 3.1 [after: 2.1] 檢視器標題列有語言切換按鈕，按下立即改變面板的語言：依 design「切換按鈕放在檢視器標題列，顯示目前的語言」，在「複製物件參照」與「收合」之間加入 `data-code-layer-action="language"` 的按鈕，以文字顯示「中」或「EN」，tooltip 與 aria-label 說明目前語言與切換後的語言（兩個語言目錄新增相同的 key）；按下時儲存選擇並讓 manager 重新渲染。完成時成立 spec「Interface language」的切換按鈕部分。驗證：storybook-code-layer/test/test_i18n.test.mjs 的 key 一致性斷言通過；storybook-code-layer/test/run_core_loop_browser.mjs 新增案例並通過——以攔截的 index（`patchIndex`）把綁定的 `locale` 設成 `en`，不改綁定檔：標題列按鈕顯示 EN；按下後按鈕顯示「中」，「收合」按鈕的 aria-label 變成繁中；重新整理後（index 仍被攔截為 `en`）仍是繁中；移除 `code-layer/v2/locale` 並重新整理後回到 EN（回到綁定的語言）；測試結束時移除 `code-layer/v2/locale` 並停止攔截，還原測試前的狀態。此案例對應 spec Scenario「The viewer's choice wins and is remembered」。
- [x] 3.2 [after: 2.1] 切換時，畫布上的外框標籤與按鈕不需重新載入就改變語言，選取保留：依 design「manager 是語言選擇的唯一來源，以 channel 事件通知 preview」，在 storybook-code-layer/template/code-layer/shared/protocol.ts 新增 `EVENTS.locale`；manager 在切換時與收到 preview 的 `ready` 時送出 `{ locale }`；storybook-code-layer/template/code-layer/runtime/index.ts 收到後呼叫 `setViewerLocale` 並 `overlay.relabel()`，index 定期重新載入時不會蓋掉這個選擇。完成時成立 spec「Interface language」的 Scenario「Switching relabels the canvas without a reload」。驗證：run_core_loop_browser.mjs 新增案例並通過——選取一個元件，在 preview 的 window 設一個標記值，切換語言後：選取標籤上「複製參照」按鈕的文字變成另一種語言、選取仍是同一個元件、標記值仍在（代表沒有重新載入）；等待超過一次 index 重新載入的間隔後，標籤仍是新語言。

## 4. AI 確認的語言

- [x] 4.1 [after: 3.1] 切換語言後送出的 AI 請求，瀏覽器外確認也使用新語言：AI 請求的 `locale` 取自 manager 目前的語言，這個行為已經存在；本任務以測試鎖定它，在切換之後同樣成立。完成時成立 spec「Interface language」的 Scenario「The confirmation follows the chosen language」。驗證：storybook-code-layer/test/run_agent_browser.mjs 新增案例並通過——瀏覽器語言為繁中時切換成英文，送出一個請求，以 CDP 攔截到的 `POST /agent/runs` 請求內容中 `locale` 為 `"en"`；storybook-code-layer/test/test_agent_confirm.test.mjs 新增並通過——以注入的確認替身記錄收到的摘要，請求內容帶 `locale: "en"` 時，摘要的專案一行以英文標籤「Project」開頭，帶 `"zh-Hant"` 時則是繁中標籤。

## 5. 文件與發行

- [x] 5.1 [after: 3.2, 4.1] 使用者知道可以在面板切換語言，也知道決定順序：更新 storybook-code-layer/SKILL.md 與 storybook-code-layer/README.md 中說明語言的段落（切換按鈕的位置、選擇存在這個瀏覽器、綁定的 `locale` 是沒有做過選擇的人的預設值），以及 docs/code-layer-guide.html（新增常見問題「介面可以換成中文或英文嗎」、`GUIDE_VERSION` 改為與模板相同的版本、新增更新紀錄、重新發布到同一個 artifact）；模板版本升為 1.5.0（`GUIDE_VERSION` 同為 1.5.0），重建清單並在 KNOWN_MANIFESTS.json 記錄 1.5.0。驗證：`node storybook-code-layer/scripts/build_template_manifest.mjs --check` 與 `node --test 'storybook-code-layer/test/*.test.mjs'` 通過；guide 以 headless 瀏覽器檢查，沒有 script 錯誤，1280 與 400 寬都沒有水平捲動；`spectra validate add-code-layer-language-toggle` 通過；所有瀏覽器測試跑完後，試驗場的還原堆疊與受治理檔案和 1.1 記錄的基準相同（使用者自己的套用都還在）。
