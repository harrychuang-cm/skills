# 驗證紀錄：verify-code-layer-storybook-11-writes

日期：2026-12-22。分支 `feat/code-layer-storybook-11`，從 `feat/code-layer-token-aliases` 的 `0c2f297`（模板 1.15.0，R5，尚未 push）開出。這是需求文件 R1–R6 的最後一步（R6）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準，沿用 R5 結束時那一次） | 306 項：302 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| `test_installer` 的版本測試改成 Example 表（`11.0.5` 沒有問題）之後、`plan.mjs` 改之前 | 失敗，符合預期：11.0.5 拿到 `storybook-version-partly-verified` |
| 2.1 之後 | `test_installer` 18/18 |
| `test_layout` 新增「keyword serializations」之後、`sameKeyword` 之前 | 失敗，符合預期：`layout.sameKeyword is not a function` |
| 3.3 之後 | `test_layout` 17/17 |
| 全套（3.3 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 307 項：303 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 1 項是 `test_layout` 的新測試 |
| `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔）；`KNOWN_MANIFESTS.json` 的 1.16.0 只有一筆（3.3 之後重新記錄，覆寫 3.1 時的那筆） |

`test_installer_update` 的升級案例改成 1.15.0 → 1.16.0：更新 5 個改過的檔（`package.json`、`runtime/livePreview.ts`、`runtime/verify.ts`、`shared/layout.d.mts`、`shared/layout.mjs`），沒有新增的檔，綁定不變。和 `git diff --name-only -- storybook-code-layer/template/code-layer` 列出的一致。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：2.2 之後與 3.3 之後都是 84 個錯誤，與 1.15.0 相同，沒有一個在 `livePreview.ts`、`verify.ts` 或 `layout`。（2.2 那次是把模板直接同步到複本再檢查；3.3 那次是 `install --update` 之後。）

## 實際畫面（任務 2.2、3.2）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 5611）都沒有動。

複本的準備（`r6-setup.sh`，R5 的 `r5-setup.sh` 加上一個元件樣式表）：

- `install --update` 從 3d-storybook 的 1.11.0 到 1.15.0；`lw-tokens.css`、`lead.css`、`alias.css`、綁定都和 R5 一樣。
- 新增 `src/site/code-layer-demo/edits.css`：`.lw-literal { color: #2a2420; }`（第 1 行）與多行的 `.lw-row { display: flex; justify-content: center; gap: 8px; }`；首頁開場區塊裡加 `<p className="lw-literal" data-demo="literal">` 與 `<div className="lw-row" data-demo="flex">`。

### 先失敗：模板 1.15.0（PID 41019，port 6029）

B21 先寫好，在還沒修的 1.15.0 上跑：**B21 失敗，符合預期**。同一個預覽頁裡把 `--lw-comp-lead-text-color` 換成 `--lw-sys-color-primary`、套用、還原，再暫存同一個修改：變更清單裡有 `token:--lw-comp-lead-text-color`，但狀態是空的（沒有「預覽中」），等 15 秒逾時。這就是 R4 記下的 `localSettled` 問題。

修正後（`livePreview.ts` 同步進複本）在同一個 Storybook 再跑：B21 通過，再暫存的修改是 `previewing`。

### Storybook 11.0.5 上的完整驗證：模板 1.16.0

複本先用正式的 `install --update` 從 1.15.0 升到 1.16.0（更新 `package.json`、`runtime/livePreview.ts`），3.3 之後再 `--update` 一次（更新 `runtime/verify.ts`、`shared/layout.d.mts`、`shared/layout.mjs`）；兩次之後 `--check` 都是 complete，**沒有任何 Storybook 版本警告**（11.0.5）。

最後一次在自己啟動的 Storybook（11.0.5，6029，PID 63321）上跑 `storybook-code-layer/test/run_combined_browser.mjs`，R5 的設定再加上 `CODE_LAYER_COMBINED_LITERAL='[data-demo="literal"]'`、`CODE_LAYER_COMBINED_FLEX='[data-demo="flex"]'`：**22/22 通過**。

| 檢查 | 讀到的結果 |
| --- | --- |
| B1–B17（R1–R5 的檢查） | 都照舊通過：模板 1.16.0；comp token、系統 token、深色區塊、別名的改寫都是 verified、還原 verified 且逐位元組回復；3D 物件調大小與 token 套用在同一個還原堆疊 |
| B18 寫死的值換成 token | 草稿 `literal:src/site/code-layer-demo/edits.css#0#color#0`（`tokenize-literal`）；預覽時元素畫成 rgb(61, 111, 180)；套用後 `edits.css` 只有第 1 行變成 `color: var(--lw-sys-color-primary);`，token 檔沒動；verified，還原 verified、逐位元組回復 |
| B19 換版面關鍵字 | 草稿 `keyword:src/site/code-layer-demo/edits.css#1#justify-content#0`（`set-keyword`）；第 4 行 `justify-content: center;` → `justify-content: flex-end;`；verified，還原 verified、逐位元組回復 |
| B20 新增一行版面宣告 | 草稿 `add:src/site/code-layer-demo/edits.css#1#align-items`（`add-declaration`）；只多一行，第 6 行 `  align-items: center;`，其他行不變；verified，還原 verified、逐位元組回復 |
| B21 套用、還原後再暫存同一個修改 | 同一個預覽頁裡：第一次 verified、還原 verified；再暫存的 `token:--lw-comp-lead-text-color` 是 `previewing`，元素預覽成 rgb(61, 111, 180)；移除修改後回到 rgb(107, 95, 88)，token 檔沒動 |
| B22 手動修改後反向還原 | 套用 verified；在 token 檔尾端手動加一行註解後按還原：被拒為 `undo-conflict`，報告提供 reverse 與 skip，檔案沒動；按反向還原：verified，報告寫「Undone by a reverse apply」，token 檔等於原檔加上那行註解；最後拿掉註解，檔案逐位元組回到原樣 |
| B8 | 沒有頁面錯誤 |

跑完後複本 `src/` 與綁定的 sha 和開始時相同，還原堆疊 0 筆。結束後停掉自己的 Storybook（PID 41019、54594、63321，都只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本；6007 的 Storybook（PID 5611）仍在執行。

### 過程中的兩個發現

**Chrome 159 的 `flow-end`**：1.16.0 第一次完整跑（PID 54594）時 B19 失敗：修改已暫存、是 `previewing`，但讀到的 `justify-content` 計算值是 `flow-end`。在 `about:blank` 直接設定也一樣（`flex-end` → `flow-end`、`flex-start` → `flow-start`，Chrome 159.0.8154.113），與 Storybook 無關。Code Layer 平常比對的是套用前量到的預覽值（同樣是 `flow-end`），所以一般套用不受影響；但沒有量測時（套用時元素不在這一頁、回到那一頁再驗證）預期值是 `flex-end`，會被判成不一致。因此加了任務 3.3（`shared/layout.mjs` 的 `sameKeyword`，`verify.ts` 的 `sameValue` 使用它），腳本讀版面計算值時也用同一個比對。那次 B20–B22 跟著失敗，是因為 B19 失敗時留下了暫存的修改；腳本加上 `clearDrafts()`，B18、B19、B21、B22 開始前先清掉前面留下的修改。

**B7 偶發失敗**：修正前後各有一次（1.15.0 上的前兩次完整跑）B7 失敗：還原物件大小後，預覽畫布空白、`.lw-lead` 不在 DOM 裡，等 15 秒（之後改成 45 秒）都沒有畫回來；之後的 B9 換新的預覽頁就正常。用小腳本直接改寫 `Landing.tsx`（調大小再改回、緊接著改 token 檔）重現不了，首頁 2 秒內就畫回來。之後精簡版連續 3 次、完整版 3 次（含 1.16.0 的兩次）B7 都通過。原因沒有查明；它在修正前就出現，與 R6 的改動無關。B7 的等待放寬到 45 秒，註解說明首頁要先重新掛載 3D。

## 規格情境與測試的對應

- Version issues by Storybook version：`test_installer`「the Storybook version is reported, never refused」（四列）；實際的 11.0.5 由複本的 `--check` 確認沒有警告。
- The same token change after an apply and an undo：B21（修正前失敗、修正後通過）。
- A change being applied：每一次 verified 的套用都依賴套用前在沒有預覽的頁面上量到的值（B3、B11–B22）；暫存中修改的建立時間不變，所以套用中照舊不預覽。
- Keyword serializations：`test_layout`「keyword serializations」（六列）。
- A literal, a keyword and an added declaration on Storybook 11.0.5：B18、B19、B20。
- A reverse apply after a hand edit on Storybook 11.0.5：B22。

`run_combined_browser.mjs` 這次的改動：新增選用的 B18（`LITERAL`）、B19 與 B20（`FLEX`），一律執行的 B21、B22；新的環境變數 `CODE_LAYER_COMBINED_LITERAL`、`LITERAL_VALUE`、`LITERAL_RGB`、`FLEX`、`EDITS_FILE`；輔助函式（讀任一元素的計算值、讀版面關鍵字、清掉暫存的修改、選版面關鍵字）；`drafts()` 多讀修改的種類、`report()` 多讀錯誤碼與按鈕；B9、B11、B14 換預覽頁的註解改成「讓檢查不依賴前一項」。

## 文件（任務 4.1）

- `storybook-code-layer/SKILL.md`：需求一節改成「Storybook 10 or 11」，寫明 1.16.0 起所有 CSS 寫入都在 11.0.5 驗證過、其他主版本是 `storybook-version-unverified`；問題代碼清單把 `storybook-version-partly-verified` 換成 `storybook-version-unverified` 的說明（只是警告）。
- `storybook-code-layer/README.md`：需求改成 Storybook 10 或 11；1.15.0 → 1.16.0 升級說明（不再有 11 的警告、再暫存同一個修改會預覽、Chrome 159 的 `flow-start`／`flow-end`）；已知限制加上「11.0.5 以外的 11.x 小版本沒驗證過」與「沒有宣告的排列列遇到 `flow-*` 不會標出目前選項」；瀏覽器測試的新選用變數。
- `docs/code-layer-guide.html`：新增常見問題「Storybook 11 可以用嗎？」；更新紀錄 1.16.0；`GUIDE_VERSION` 1.16.0。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.16.0、更新紀錄最上面是 1.16.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- 三份文件 `grep storybook-version-partly-verified` 都是 0。
- 使用說明 artifact（`bd6c47da-…`）：線上版本 1797909518-bb93 就是上一次（R5）自己更新的版本，沒有別人改過；換成擷取 1.16.0 說明頁的 1797911416-955c。
