## Context

Code Layer 現行版本是 1.4.0（add-code-layer-ai-dialog 為 1.3.1、add-code-layer-tokenize-literals 為 1.4.0，都已封存）。文字都來自 `shared/i18n.ts` 的兩個語言目錄（繁中、英文，key 完全一致）。目前的語言由 `resolveLocale(binding, browser)` 決定：綁定的 `locale` 優先，其次是 `navigator.language`（`zh` 開頭為繁中），最後是英文。manager（檢視器與工具列）與 preview（畫布上的外框標籤與按鈕，`runtime/index.ts`）各自載入一份 i18n 模組，都會在讀到 index 時呼叫 `applyBindingLocale`：manager 在 `manager/api.ts` 的 `fetchIndex` 依回傳值手動把 `localeTick` 加一，讓訂閱的元件重新渲染；preview 在 `loadIndex` 之後透過 `overlay.relabel()` 重新標示已經在畫面上的元素。preview 以 `t()` 產生的文字只有外框的 chrome（`overlay.relabel()` 涵蓋）、toast 與複製的物件參照。AI 請求在送出時帶上 manager 的 `getLocale()`，伺服器依此產生瀏覽器外確認對話框的文字。manager 收到 preview 的 `ready` 時（`manager.tsx`）已會呼叫 `syncPreview` 與 `announceAgentReadiness`，把狀態送給剛載入的 preview。

檢視器標題列目前的按鈕依序為：開發者資訊、AI 修改、複製物件參照、收合。檢視器的位置與收合狀態以每個專案一個 key 存在 localStorage（`code-layer/v2/<projectId>/inspector`），所有存取都包在 try/catch 裡。

試驗場 80sJP-Fable 的使用者瀏覽器是英文；為了看中文，綁定目前暫時設定了 `"locale": "zh-Hant"`，這正是本 change 要取代的作法（改了會影響同專案所有人，也要重啟）。測試不得改動這個綁定；唯一的例外是 AI 瀏覽器測試（`run_agent_browser.mjs`）的 `--setup`，它本來就會暫時改寫綁定以開啟假的 AI 執行器，現在也會暫時拿掉 `locale`，讓 A6 這類檢查依瀏覽器語言判斷，`--teardown` 再逐位元組還原。瀏覽器測試的 Chrome 以 `--lang=zh-TW` 啟動（`CODE_LAYER_TEST_LANG` 可覆寫），既有測試以 CDP 攔截 `/index`（`patchIndex`）模擬綁定的 `locale`，不碰綁定檔；本 change 的測試沿用同一個方式。

## Goals / Non-Goals

**Goals:**

- 每個人在面板上一鍵切換中英文，不需要改專案檔、不需要重啟，也不影響同專案的其他人。
- 切換後整個工具（含畫布上的標籤與 AI 確認對話框）一致使用新語言。
- 沒有做過選擇的人，行為與現在完全相同。

**Non-Goals:**

- 第三種語言，或簡體中文目錄。
- 「回到專案預設」的選項。只有兩種語言，切換就能涵蓋所有情況；要回到預設，可以清除瀏覽器的網站資料。
- 改變伺服器端文字的語言（`install_code_layer.mjs --check`、`enable_agent.mjs` 的輸出維持英文）。
- 讓專案檢查指令的輸出跟著切換（那些文字照原樣顯示）。
- 修改綁定格式或安裝程式。

## Decisions

### 切換按鈕放在檢視器標題列，顯示目前的語言

按鈕放在「複製物件參照」與「收合」之間，以文字顯示目前的語言（「中」或「EN」）。tooltip 與 aria-label 說明目前的語言，以及按下後會切換成哪一種（例如「介面語言：繁體中文，按一下改為 English」）。檢視器收合時標題列仍然顯示，所以隨時都能切換。

替代方案「放在 Storybook 工具列」被否決：工具列與其他 addon 共用，為一個很少使用的設定佔一個固定位置不划算，而且使用者說的是「面板上」。

### 使用者的選擇存在 localStorage 的單一 key，不跟專案綁在一起

key 為 `code-layer/v2/locale`，值是 `"zh-Hant"` 或 `"en"`。語言是個人的偏好，不是專案的屬性，所以不像檢視器位置那樣依專案分開。讀寫沿用 `manager/persist.ts` 的防護方式；寫入失敗時，選擇只保留在記憶體中，直到分頁關閉。

替代方案「存在 Storybook globals」被否決：globals 會出現在網址裡，分享連結時會把自己的語言強加給對方。替代方案「寫進綁定檔」被否決：那是全專案共用的檔案，正是這次要避免的。

### manager 是語言選擇的唯一來源，以 channel 事件通知 preview

新增事件 `code-layer/locale`（manager → preview），payload 為 `{ locale: "zh-Hant" | "en" | null }`（null 代表沒有選擇）。manager 在切換時，以及收到 preview 的 `ready` 時送出。preview 不自己讀 localStorage，因為 Storybook composition 下 preview 可能和 manager 不同 origin，看不到同一份 localStorage。

i18n 模組新增 `setViewerLocale(locale | null)`，`resolveLocale` 增加第三個選用參數 `viewer`，順序為 viewer → binding → browser → English。兩個參數的呼叫行為不變，既有測試因此不需要修改。`applyBindingLocale` 改為一併考慮已設定的 viewer 選擇，所以 index 定期重新載入時不會蓋掉使用者的選擇。

## Implementation Contract

**行為：**

- 檢視器標題列有語言按鈕，`data-code-layer-action="language"`，`data-locale` 為目前語言。按下後，manager 的所有文字立即改變（沿用 `localeTick` 重新渲染），preview 的外框標籤與按鈕在下一次收到事件時重新標示，選取狀態保留，story 不重新載入。
- 重新整理或重啟 Storybook 後，仍使用上次的選擇。
- 之後送出的 AI 請求，`POST /agent/runs` 的 `locale` 是新語言，瀏覽器外確認對話框的標籤也使用新語言。
- 新字串（按鈕的 tooltip 與 aria-label）在兩個語言目錄中有相同的 key。

**失敗模式：** localStorage 讀取失敗時視為沒有選擇；寫入失敗時，選擇在這個分頁內仍然有效，不顯示錯誤。收到 payload 版本不符的事件時，preview 忽略它（沿用既有 channel 的封包檢查）。

**驗收：**

- `node --test storybook-code-layer/test/test_i18n.test.mjs`：spec「which language is shown」表格的每一列；localStorage 拋出例外時仍可切換。
- 瀏覽器測試（storybook-code-layer/test/run_core_loop_browser.mjs 與 storybook-code-layer/test/run_agent_browser.mjs）：切換後標題列與外框標籤的文字改變、選取保留、沒有重新載入；重新整理後仍然維持；切換成英文後送出的 AI 請求帶 `locale: "en"`。
- `node storybook-code-layer/scripts/build_template_manifest.mjs --check` 通過，`spectra validate add-code-layer-language-toggle` 通過。

**範圍內：** i18n 的決定順序與 viewer 選擇、標題列按鈕、manager 到 preview 的事件、儲存、文件與版本。

**範圍外：** 伺服器端與腳本的輸出語言、綁定格式、安裝程式、新語言。

## Risks / Trade-offs

- [標題列再多一個按鈕，標題文字可顯示的寬度變少] → 按鈕只佔兩個字元寬；標題本來就會截斷，完整名稱在麵包屑與 tooltip 中可以看到。
- [preview 在收到事件之前會先以綁定或瀏覽器語言顯示，出現短暫的語言閃動] → manager 在 preview `ready` 時立即送出事件；外框標籤只在工具開啟且有 hover 或選取時才出現，閃動的機會很小。
- [同一個 origin 上的多個 Storybook 專案共用同一個選擇] → 這符合「語言是個人偏好」的設計；不同 port 本來就是不同的 localStorage。

## Migration Plan

模板版本為 1.5.0，1.4.0 的專案以安裝程式的 `--update` 直接升級。沒有資料遷移。沒有做過選擇的人行為不變。回復時換回 1.4.0 模板即可；留在 localStorage 的 key 不會被舊版讀取，沒有副作用。
