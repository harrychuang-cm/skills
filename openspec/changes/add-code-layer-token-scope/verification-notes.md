# 驗證紀錄：add-code-layer-token-scope

日期：2026-12-22。分支 `feat/code-layer-token-scope`，從 `feat/code-layer-single-token-file` 的 `47caf0a`（模板 1.12.0，R4，尚未 push）開出。這是需求文件 R1–R6 的第三步（R2）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準，沿用 R4 4.1 之後的那一次） | 286 項：282 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| 2.1–2.3 新的 `test_token_scope`（`config.mjs`、`token-index.mjs`、`operations.mjs` 改之前） | 5 項全部失敗，符合預期：`tokens.scope` 被當成未知的鍵拒絕、`.sv-theme` 規則的檔沒有 token、改綁找不到宣告。改完 5/5 通過 |
| 2.3 改綁時不把 scope 傳給 `findTokenDecl` | 改綁那一項失敗在 `locator-mismatch`，證明測試真的守住「寫回範圍那條規則」；放回後通過 |
| `test_index` | 預期的綁定多了 `scope: ":root"`（沒寫時的預設），加上後通過 |
| 4.1 推導的 2 項新測試（`derive_binding.mjs` 改之前） | 都失敗（沒有提出有範圍的檔、草稿沒有 `tokens.scope`），符合預期。改完 `test_derive_binding` 除了 `--write` 那項之外都通過；`--write` 那項因 `manifest-stale` 失敗，是模板改了、清單還沒重建，5.1 之後通過 |
| 5.1 `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔）；1.13.0 已記入 KNOWN_MANIFESTS.json |
| 全套（5.1 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 293 項：289 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 7 項是新測試（`test_token_scope` 5 項、`test_derive_binding` 2 項） |

`test_installer_update` 的升級案例改成 1.12.0 → 1.13.0：更新 13 個改過的檔（`package.json`、`runtime/` 的 `index.ts`、`livePreview.ts`、`tokens.ts`、`tracer.ts`、`verify.ts`，`server/` 的 `config.mjs`、`index-builder.mjs`、`operations.mjs`、`token-index.mjs`，`shared/` 的 `protocol.ts`、`value-refs.d.mts`、`value-refs.mjs`），沒有新增的檔，綁定不變。這 13 個檔和 `git diff --name-only -- storybook-code-layer/template/code-layer` 列出的一致。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：84 個錯誤，與 1.12.0 相同（同一個複本換回 HEAD 的模板也是 84），都是環境造成的。中途一度是 86 個：`livePreview.ts` 與 `verify.ts` 用三個參數呼叫 `findRootDeclaration`，`value-refs.d.mts` 補上 `prelude?: string` 後回到 84。

## 實際畫面（任務 5.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 5611）都沒有動。

複本的準備：

- 先把複本的 `.storybook/code-layer` 換回 3d-storybook 安裝的樣子（1.11.0），再 `install --update` 到 1.13.0，`--check` 是 complete。`src/` 從 3d-storybook 重新同步一次（有人在改它）。
- 和 R4 一樣加三層同檔的 `src/tokens/lw-tokens.css`（ref 3、sys 3、comp 1，前綴 `lw`）、`src/site/code-layer-demo/lead.css`，`src/site/Landing.tsx` 匯入兩者，開場引言的 `<p>` 掛上 `className="lw-lead"`、行內樣式拿掉顏色。綁定加 `tokens`、`components`、`checks: []`；`scene`（含 `write`、`swap`）與 `agent` 不變；複製這台電腦的 `agent-runners.json` 到複本的狀態資料夾。

`storybook-code-layer/test/run_combined_browser.mjs` 跑兩個階段，都在自己啟動的 Storybook（11.0.5，6028）上：

| 階段 | 設定 | 結果 |
| --- | --- | --- |
| 1：沒有範圍（PID 67001） | token 檔是 `:root { … }`，綁定沒有 `tokens.scope`；`CODE_LAYER_COMBINED_OTHER_STORY=library-world--scene` | 9/9：B1 模板 1.13.0、索引的 scope 是 `:root`；B3 換 token 後顏色從 rgb(107, 95, 88) 變成 rgb(61, 111, 180)，B4 還原逐位元組回復；B5–B7 3D 物件與同一個還原堆疊；B9 沒載入 token 檔的 story 顯示「The token stylesheet is not loaded yet」。1.12.0 的行為沒有改變 |
| 2：範圍 `.lw-theme`（PID 69479） | token 檔改成 `.lw-theme { … }`，綁定加 `"scope": ".lw-theme"`；`lw-theme` 只掛在首頁的開場區塊 `<section className="opening lw-theme">`；首頁 Residents 那段的 `<p>` 掛上 `lw-lead lw-lead--outside`（在範圍外）；另設 `CODE_LAYER_COMBINED_SCOPE=.lw-theme`、`CODE_LAYER_COMBINED_OUTSIDE=.lw-lead--outside` | 10/10：B1 索引的 scope 是 `.lw-theme`、token 檔一項 7 個 token、editing ok；B2 範圍裡的 `.lw-lead` 列出 comp token；B3 換 token 套用並驗證通過，檔裡只改 `.lw-theme` 規則的那一行，畫面變藍（截圖面板顯示「Written and verified」、「Code Layer 1.13.0」）；B4 還原逐位元組回復；B5–B7、B9 同階段 1；新的 B10 範圍外的 `.lw-lead--outside`：`--lw-comp-lead-text-color` 的狀態是 `undefined`；B8 沒有錯誤。跑之前與跑之後 token 檔的 sha256 相同 |

階段 2 之前在複本上跑推導（已經有綁定，所以只是比對）：草稿的 `tokens` 是 `{ prefix: "lw", scope: ".lw-theme", entry: { source: "src/tokens/lw-tokens.css" }, tiers: [...] }`，`tokens.scope` 的證據是「the one top-level rule of src/tokens/lw-tokens.css is .lw-theme: tokens are read and written there, and an element outside every .lw-theme element sees them undefined」，`tokens.entry` 的證據寫成「in one .lw-theme rule」。

`run_combined_browser.mjs` 這次改了三處：

- B9 第一次在階段 1 失敗（`library-world--scene` 裡找到了 token 樣式表）。原因在測試：切到另一則 story 之後用 `location.reload()`，重新載入的是 iframe 網址裡原本的 story（首頁），首頁先匯入了 token 檔。改成把預覽導到另一則 story 自己的網址後通過；這與 R2 的程式無關。
- B1 多比對索引的 `tokens.scope` 與新的 `CODE_LAYER_COMBINED_SCOPE`（預設 `:root`）。
- 新增選用的 B10（沒設定 `CODE_LAYER_COMBINED_OUTSIDE` 時略過）。

結束後停掉自己的 Storybook（PID 67001、69479，只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本與它的狀態資料夾；3d-storybook 的 `node_modules` 完好，6007 的 Storybook 仍在執行。

## 文件（任務 6.1）

- `storybook-code-layer/SKILL.md`：需求的 token 一條加上「1.13.0 起那一條頂層規則可以在 `tokens.scope` 指定的選擇器上」；推導一節加一段（有範圍的檔也是候選、所有 token 檔共用一個選擇器時草稿加 `tokens.scope` 與證據、範圍裡外的差別、不是複合選擇器是 `config-invalid`、主題區塊仍停用 token 編輯而且下一版才支援、每層一個檔的選擇器不同時留說明）；選用鍵加 `tokens.scope`。
- `storybook-code-layer/README.md`：需求、推導（有範圍的綁定範例用中性的 `.app-theme`）、選用鍵、1.12.0 → 1.13.0 升級說明（沒有新檔、綁定不用改、`.sv-theme` 這種檔怎麼開啟、主題區塊等下一版）、已知限制（只能一條頂層規則，`:root` 或 scope；範圍只能是一個複合選擇器）、瀏覽器測試的新選用變數。
- `docs/code-layer-guide.html`：新增常見問題「token 寫在 `.sv-theme` 這種範圍裡，不是 `:root`，可以改嗎？」；1.12.0 那題最後一句改成指向新題；更新紀錄 1.13.0；`GUIDE_VERSION` 1.13.0（`GUIDE_UPDATED` 仍是 2026-12-22）。介面文字沒有改，模擬器與 `L.zh`／`L.en` 不用動。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.13.0、更新紀錄最上面是 1.13.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- 使用說明 artifact（`bd6c47da-…`）：先確認線上的 1797905196-6ed3 就是 1.12.0 說明頁的擷取（加上伺服器自己包的 `<head>`，sha256 相同，沒有別人改過），再換成擷取 1.13.0 說明頁的 1797906314-c3ac。

## 沒有做的事

- 沒有改使用者的 3d-storybook：它仍是 1.11.0，綁定沒有 `tokens`。它的 `src/savings/tokens.css` 在 `.sv-theme` 之後另有 `.sv-theme.sv-theme--dark` 與 `.sv-theme.sv-theme--day` 兩個主題區塊，要等 R3（主題區塊）之後才能編輯；`var()` 預設值與 `--proto-*` 別名是 R5。
- 沒有送出任何 AI 請求（會花使用者的額度、需要人在電腦前允許）。AI 結果的檢查 `scope-gate.mjs` 這次沒有改：它用 postcss 的 `walkDecls` 比對檔裡所有自訂屬性的名稱與值，與規則的選擇器無關，所以 `:root` 或範圍都一樣適用。
- R4 記下的 runtime 既有問題（套用過的 token 草稿 id 留在 `localSettled`）這次也沒有修；測試仍先重新載入預覽再做 B9。
