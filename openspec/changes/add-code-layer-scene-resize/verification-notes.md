# 驗證紀錄：add-code-layer-scene-resize

日期：2026-12-21。分支 `feat/code-layer-scene-resize`，從 main `cbfd0c2`（模板 1.9.0）開出。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| `node --test storybook-code-layer/test/test_scene_resize.test.mjs`（`planResize` 還不存在時） | 失敗：`planResize is not a function`，符合預期 |
| 同上（加入 `planResize`、`applyResize`、`POST /scene/resize` 後） | 4/4 通過；規格 Example 表的六列都在第一個測試裡 |
| `test_scene_resize` + `test_scene_swap` + `test_i18n` | 30/30 通過；`test_scene_swap` 改成從新的 `test/scene_fixture.mjs` 取測試專案，18 項仍全過 |
| `CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` | 264 項：260 通過、3 略過、1 失敗。失敗的是既有的 `test_patcher` real files，與基準（260 項、256 通過）相同；多出的 4 項是新測試 |
| `node storybook-code-layer/scripts/build_template_manifest.mjs --check` | current（128 個檔）；1.10.0 已記入 KNOWN_MANIFESTS.json |

`test_installer_update` 的升級案例改成 1.9.0 → 1.10.0：更新 10 個改過的檔（`manager/Inspector.tsx`、`manager/components/SwapSection.tsx`、`manager/swap.ts`、`package.json`、`runtime/index.ts`、`server/scene-engine.mjs`、`server/scene-swap.mjs`、`server/write-routes.mjs`、兩份訊息目錄），新增 2 個檔（`manager/components/ResizeSection.tsx`，以及從「換成…」抽出、兩個區塊共用的 `manager/components/Places.tsx`），綁定不變；使用者改過的檔會擋下更新。任務 4.1 的描述只寫了 ResizeSection，Places 是實作時抽出的共用元件。

版本號從 1.9.0 跳到 1.10.0：安裝程式的 `compareVersions` 逐段比數字（`1.10.0` > `1.9.0`），不是字串比較。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：1.9.0 是 84 個錯誤，1.10.0 也是 84 個，種類相同（68 個 `styles.ts` 的 `theme` 被當成 any，Storybook 11 型別裡找不到 `styled`；其餘是事件參數沒有標型別）。`Inspector.tsx` 的 6 個錯誤只是因為多一行 import 往下移了一行。新檔 `ResizeSection.tsx`、`Places.tsx` 沒有錯誤。

## 實際畫面（任務 5.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結，綁定的 `stateDir` 是相對路徑，所以複本有自己的狀態資料夾）。原本的 3d-storybook 與使用者開在 6007 的 Storybook 都沒有動。複本跑 `install --update`（1.9.0 → 1.10.0），自己在 6017 啟動 Storybook，用新的 `storybook-code-layer/test/run_scene_resize_browser.mjs`（以 `cdp.mjs` 開無頭 Chrome、送真實的點擊與輸入）檢查 `library-website--page` 的 star：

| 檢查 | 結果 |
| --- | --- |
| R1 選取 star，展開「Size」 | 區塊在「Swap for…」上方；story 有 2 個地方擺 star（`src/site/Landing.tsx:332` 的 `['star', 0.85]`、`src/world/Sky.tsx:130` 沒寫大小），預選 Landing.tsx:332 並說明原因（數字等於物件目前的縮放 0.85）；欄位預填 0.85；套用按鈕停用，提示「The size is the same as before.」，欄位下沒有警告 |
| R2 輸入 0 | 欄位下顯示「The size must be a number from 0.01 to 100.」，檔案沒有被寫 |
| R3 輸入 1.2 並套用 | 摘要「star: size 0.85 → 1.2.」；檔案只差 `0.85` → `1.2`；報告「Resized star from 0.85 to 1.2」附檔名、行號、差異與還原按鈕（`data-kind="resize"`）；熱更新後畫布上的 star 縮放是 1.2，選取仍是 star，面板的 Scale 列變成 1.20, 1.20, 1.20；`GET /state` 最上面那筆是 `resize: { object: "star", from: 0.85, to: 1.2 }` |
| R4 套用後 | 欄位讀到 1.2，位置仍選著 Landing.tsx:332，套用按鈕等待下一次修改 |
| R5 按報告的還原 | 檔案逐位元組回復；報告「Size of star restored (0.85)」；畫布上的 star 縮放回到 0.85，選取仍是 star；欄位回到 0.85 |
| R6 | 頁面沒有錯誤 |

第一次跑時 R4、R5 失敗：調大小後面板重新找位置，有兩個位置時靠「數字等於物件縮放」預選，但比對用的是改之前的縮放，所以兩個都沒選到，使用者每調一次都要重選位置。修正 `Places.tsx`：重新找位置時先保留剛才選的位置（同物件、同 story、同檔同行同順序），比對縮放改讀最新值。重新更新複本後 6/6 通過。

因為「Swap for…」也改用共用的 `Places.tsx`，再用既有的 `run_scene_swap_browser.mjs`（`--setup` 加假的 AI runner 與核准替身）跑一次：8/8 通過（選取、列表、預選與預填 1.14、換成 sheep、還原、AI 版本的 Discard 與 Apply、無頁面錯誤）。結束時 `--teardown` 還原綁定，停掉自己啟動的 Storybook（只停自己的 PID），刪除複本與它的狀態資料夾；原本專案的 `node_modules` 與 `src/site/Landing.tsx` 沒有變動。

截圖（scratchpad，會被清掉）：展開、輸入 1.2、套用後、還原後。

## 文件（任務 6.1）

- `storybook-code-layer/SKILL.md`：功能清單加一條「Resizing a placed 3D object (since 1.10.0, with the same `scene.swap`)」；可以加 `scene.swap` 的條件寫成「object swaps or resizing」；第 7 節改名「Swapping and resizing 3D objects」，加一條 Resize 的說明（能改的三種寫法、0.01–100、三位小數、同樣的拒絕與還原、沒有一個數字時不能改、沒有 AI 版本）；安裝後驗證的第 3 步寫到面板有「Size」與「Swap for…」，不要拿 Resize 或 Swap 當測試按。
- `storybook-code-layer/README.md`：功能摘要、需求、1.9.0 → 1.10.0 的升級說明、新段落〈調整物件大小（1.10.0 起，選用）〉、已知限制（各軸不同的縮放不在範圍內）、瀏覽器測試指令 `run_scene_resize_browser.mjs`。
- `docs/code-layer-guide.html`：3D 的常見問題指向下面兩題；新增常見問題「可以調整物件的大小嗎？」；更新紀錄 1.10.0；`GUIDE_VERSION` 1.10.0（`GUIDE_UPDATED` 本來就是 2026-12-21）。模擬器沒有 3D 區塊，`L.zh`／`L.en` 不用改。用無頭 Chrome 開說明頁：版本顯示 v1.10.0、模擬器的版本行是「Code Layer 1.10.0」、更新紀錄最上面是 1.10.0、新的常見問題可以展開，頁面沒有錯誤。
- 訊息目錄：`resize.noSize` 原本寫「複製參照」，和介面上的按鈕名稱「複製物件參照」／“Copy object reference” 不一致，已改成一致。
- 使用說明 artifact（`bd6c47da-…`）從 1797832857-abfd 換成擷取 1.10.0 說明頁的 1797836079-7043。
