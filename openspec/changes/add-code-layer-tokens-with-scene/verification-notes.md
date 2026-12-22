# 驗證紀錄：add-code-layer-tokens-with-scene

日期：2026-12-21。分支 `feat/code-layer-tokens-with-scene`，從 main `3aa938e`（模板 1.10.0）開出。這是需求文件 R1–R6 的第一步（R1）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準） | 264 項：260 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| 2.1 新的設定測試（`config.mjs` 還在拒絕時） | 失敗：「scene.write is for a binding without tokens」，符合預期；拿掉拒絕後通過。`test_combined_binding` + `test_scene_edits` + `test_scene_swap` + `test_scene_resize`：35/35 |
| 2.2 引擎與路由的 6 項測試（`combined-engine.mjs` 還不存在時） | 失敗：找不到模組，符合預期；加入後通過 |
| 2.3 啟動訊息與 CLI 還原（改之前） | 失敗，符合預期；改完 `test_combined_binding` + `test_cli`：11/11 |
| 3.1 AI 請求的 3 項測試（改之前） | 失敗：選 3D 物件的請求仍被當成元素（scope 是 dom），符合預期；改完通過。`agent`、`scene`、`write_routes` 相關回歸 86/86，`test_i18n` 8/8 |
| 3.3 推導腳本的新測試（改之前） | 失敗：有 token 的專案沒有提出 `scene.write`／`scene.swap`，符合預期；改完通過 |
| 4.1 `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔）；1.11.0 已記入 KNOWN_MANIFESTS.json |
| 全套（4.1 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 276 項：272 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 12 項是新測試（`test_combined_binding` 11 項、`test_derive_binding` 1 項） |

中間（2.2 到 4.1 之間）安裝程式與 `derive --write` 的測試因 `manifest-stale` 失敗，是模板改了、清單還沒重建，4.1 重建後全部通過。

`test_combined_binding` 的 11 項：設定接受合併綁定且其他拒絕照舊；還原範例表（依每筆的檔案角色交給 token 或 3D 引擎）；同一把 AI 鎖與同一個佇列；只鎖一次（另一個程序持有時整個唯讀）；狀態欄位（token 可寫 2 個檔、3D 19 個）；dev server 的路由都在；啟動訊息四種組合；CLI 還原 token 套用與換物件（不是最新的一筆時拒絕 `not-latest`）；請求種類範例表；每種選取由自己的引擎匯入；找不到 Blender。後三項在沒有 orchestrator 時略過。

`test_installer_update` 的升級案例改成 1.10.0 → 1.11.0：更新 14 個改過的檔、新增 `server/combined-engine.mjs`，綁定不變。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：1.10.0 是 84 個錯誤，1.11.0 也是 84 個，都是環境造成的（`styles.ts` 的 `theme` 被當成 any、Storybook 11 型別裡找不到 `@storybook/icons` 等），沒有新的錯誤。

## 實際畫面（任務 3.2、5.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 80710）都沒有動。

複本的準備：

- `install --update` 從 1.10.0 到 1.11.0，`--check` 是 complete。
- 加一組最小的 token 系統：`src/tokens/tokens.css`（依序 `@import` 三個檔）、`tokens-ref.css`、`tokens-sys.css`、`tokens-comp.css`，各一個 `:root`，前綴 `lw`；`.storybook/preview.ts` 載入入口。
- 加 `src/site/code-layer-demo/lead.css`（`.lw-lead { color: var(--lw-comp-lead-text-color); }`），`src/site/Landing.tsx` 的引言 `<p>` 掛上 `className="lw-lead"`。
- 綁定加 `tokens`（comp 層可寫）、`components`（roots `src/site/code-layer-demo`、classPrefixes `lw-`）、`checks: []`；原本的 `scene`（含 `write`、`swap`）與 `agent` 不變。複製這台電腦的 `agent-runners.json` 到複本的狀態資料夾。

自己在 6017 啟動 Storybook（11.0.5）：

- 啟動訊息：`[code-layer] ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)`，接著 `AI runs ready`。
- `/session` 回報版本 1.11.0、可寫入。

用新的 `storybook-code-layer/test/run_combined_browser.mjs`（`cdp.mjs` 開無頭 Chrome、送真實的點擊與輸入，不送出 AI 請求）檢查 `library-website--page`：

| 檢查 | 結果 |
| --- | --- |
| B1 伺服器 | 模板 1.11.0、可寫入；AI 狀態 scope `both`，kinds `{ edit: true, swap: true }` |
| B2 元素 | 選 `.lw-lead`：token 列 color 列出；檢視器與畫布標籤都有 AI 按鈕 |
| B3 換 token 並套用 | 從檢視器把 `--lw-comp-lead-text-color` 從 `--lw-sys-color-on-surface-variant` 換成 `--lw-sys-color-primary`，套用後驗證通過；`src/tokens/tokens-comp.css` 只改那一行；畫面上的顏色從 rgb(107, 95, 88) 變成 rgb(61, 111, 180) |
| B4 還原 | 從檢視器還原，驗證通過，token 檔逐位元組回復 |
| B5 同一則 story 的 3D 物件 | 選 star：區塊有 scene-object、scene-materials、scene-resize、scene-swap；AI 按鈕在檢視器與畫布都出現 |
| B6 同一個還原堆疊 | 先用 API 套用一個 token，再從檢視器把 star 調大小；堆疊依序是 `20261221-075606-apply-faa151`（apply）→ `20261221-075607-resize-966a74`（resize），最新的是調大小 |
| B7 依序還原 | 先從報告還原調大小，再還原 token；兩個檔都逐位元組回復，堆疊回到 0 筆 |
| B8 | 頁面沒有錯誤 |

8/8 通過。這也表示這個流程的 token 寫入在 Storybook 11.0.5 上可用（和 R6 有關，R6 另開 change 處理）。

第一次跑只有 2/8 通過：story 本身當掉（`Festive.tsx` 的 `TypeError: Cannot read properties of undefined (reading 'front')`），關掉 Code Layer 也一樣。原因是複製時剛好抓到 3d-storybook 工作中的一個暫時狀態：`src/world/Village.tsx` 寫著 `<Festive of="boxer" wear="holly" />`，而 boxer 沒有節慶裝飾的位置；3d-storybook 目前的檔案是 `of="sheep"`，6007 上的 Storybook 用唯讀的無頭瀏覽器看 90 秒也沒有錯誤。把目前的 `Village.tsx` 複製到複本後重跑，8/8 通過。與 Code Layer 無關，3d-storybook 有另一個工作在改它，沒有動它。

結束後停掉自己的 Storybook（PID 25289，只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本與它的狀態資料夾；3d-storybook 的 `node_modules` 完好。截圖（scratchpad，會被清掉）：元素選取、token 套用後、star 選取、調大小後。

## 文件（任務 6.1）

- `storybook-code-layer/SKILL.md`：功能清單的 3D AI 修改不再寫「沒有 token 系統的專案」，加一條「Tokens and 3D objects in one binding (since 1.11.0)」；需求與推導的 `scene.write`／`scene.swap` 條件改成「scene-only, or since 1.11.0 beside tokens」；第 6 節的 3D 說明加上合併綁定時請求跟著選取、找不到 Blender 時的行為；第 7 節最後一句從「A binding with `tokens` cannot have `scene.swap`」改成可以，並共用還原堆疊；安裝後驗證的第 2 步寫出合併的啟動訊息，第 6 步寫出兩種選取都有 AI 按鈕。
- `storybook-code-layer/README.md`：功能摘要加一條；需求兩條改寫；1.10.0 → 1.11.0 升級說明；使用第 10 步（一般元素的 AI 按鈕在合併綁定照常可用）；〈3D 物件〉開頭改寫並加「找不到 Blender 時」；〈換成別的物件〉開頭與最後一句改寫；已知限制加一條（一筆 AI 請求只處理一種選取、還原只能從最新一筆往回）；瀏覽器測試指令 `run_combined_browser.mjs`。
- `docs/code-layer-guide.html`：新增常見問題「同一個 Storybook 可以同時改 token 和 3D 物件嗎？」；「3D 的物件可以選嗎？」最後一句與「AI 會改到哪些檔？」補上合併綁定的說明；更新紀錄 1.11.0；`GUIDE_VERSION` 1.11.0（`GUIDE_UPDATED` 本來就是 2026-12-21）。介面文字沒有改，模擬器與 `L.zh`／`L.en` 不用動。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.11.0、更新紀錄最上面是 1.11.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- `grep` 三份文件：沒有「tokens cannot have」「不能加 `scene`」「(no `tokens`)」「binding without tokens」這類句子。其他還沒封存的 change（`add-code-layer-scene-ai-edits`、`add-code-layer-scene-swap`）的 spec 仍寫著有 tokens 時拒絕，封存那兩個時要拿掉那兩個情境。
- 使用說明 artifact（`bd6c47da-…`）從 1797836079-7043 換成擷取 1.11.0 說明頁的 1797840187-a750，讀回確認 `GUIDE_VERSION` 是 1.11.0。

## 沒有做的事

- 沒有改使用者的 3d-storybook：它仍是 1.10.0（未提交的更新），綁定沒有 `tokens`。要在那裡同時改 token 和 3D，需要更新到 1.11.0 並在綁定加上 token 系統；需求文件的驗收（第 2 步深色主題）要等 R2、R3。
- 沒有送出任何 AI 請求（會花使用者的額度、需要人在電腦前允許）。
