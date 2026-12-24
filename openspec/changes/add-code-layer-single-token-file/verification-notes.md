# 驗證紀錄：add-code-layer-single-token-file

日期：2026-12-22。分支 `feat/code-layer-single-token-file`，從 main `e2d5345`（模板 1.11.0，R1 已經合併）開出。這是需求文件 R1–R6 的第二步（R4）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準） | 276 項：272 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| 2.1 新的 `test_single_token_file`（`config.mjs` 改之前） | 失敗：三層都不寫 `source` 的綁定被拒絕，符合預期；改完第 1 項通過 |
| 2.2 索引（`token-index.mjs` 改之前） | 失敗：token 表是空的，符合預期；改完 5 項通過 |
| 2.3 寫入、鏡像、還原 | 同一個檔只寫一次、兩層同批一次套用、鏡像不同步時只算一對：`test_single_token_file` 6/6；`test_transaction` + `test_write_routes` + `test_index` + `test_fixture_v1` 一起跑時 `test_index` 的綁定測試因多了 `layout` 欄位失敗，在預期值加上 `layout: "tier-files"` 後通過 |
| 2.4 AI 的檢查（換回舊的 `scope-gate.mjs` 時） | 新案例失敗：改了 ref 的值的結果被匯入，符合預期；新的檢查放回後通過。`test_agent_scope_gate` + `test_agent_runs` + `test_i18n`：38/38 |
| 3.1 推導的 3 項新測試（`derive_binding.mjs` 改之前） | 前 2 項失敗（沒有提出單檔），符合預期；第 3 項（只有一層、或有 `@import` 的檔不算）本來就通過，用來守住改完之後不會誤認。改完 `test_derive_binding` 除了 `--write` 那項之外都通過；`--write` 那項因 `manifest-stale` 失敗，是模板改了、清單還沒重建，4.1 之後通過 |
| 4.1 `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔）；1.12.0 已記入 KNOWN_MANIFESTS.json |
| 全套（4.1 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 286 項：282 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 10 項是新測試（`test_single_token_file` 6 項、`test_agent_scope_gate` 1 項、`test_derive_binding` 3 項） |

`test_installer_update` 的升級案例改成 1.11.0 → 1.12.0：更新 7 個改過的檔（`package.json`、`server/agent/scope-gate.mjs`、`server/config.mjs`、`server/token-index.mjs`、`server/transaction.mjs`、兩份訊息檔），沒有新增的檔，綁定不變。

選用的實驗室比對（`CODE_LAYER_LAB_CONFIG` 指向 80sJP-Fable 的綁定）失敗在 `tokens.readonlySources`（推導提出 `src/styles/tooling-shims.css`，手寫的是 `src/styles/storybook.css`）。把 `derive_binding.mjs` 換回 1.11.0 的版本重跑也是同樣的失敗，是實驗室專案自己的樣式表改過，與這次無關；平常這項會略過。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：84 個錯誤，與 1.11.0 相同，都是環境造成的（`styles.ts` 69 個、`Inspector.tsx` 6 個等），沒有新的錯誤。

## 實際畫面（任務 5.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 5611）都沒有動。

複本的準備：

- `install --update` 從 1.11.0 到 1.12.0，`--check` 是 complete。
- 加一個三層同檔的 token 檔 `src/tokens/lw-tokens.css`：只有一條 `:root`，ref 3 個、sys 3 個、comp 1 個（`--lw-comp-lead-text-color: var(--lw-sys-color-on-surface-variant)`），前綴 `lw`。
- 加 `src/site/code-layer-demo/lead.css`（`.lw-lead { color: var(--lw-comp-lead-text-color); }`）。`src/site/Landing.tsx` 匯入 token 檔與 `lead.css`（preview 沒有載入它們），首頁引言的 `<p>` 掛上 `className="lw-lead"`，行內樣式拿掉顏色。
- 綁定加 `tokens`（入口 `src/tokens/lw-tokens.css`，三層都不寫 `source`，comp 可寫）、`components`（roots `src/site/code-layer-demo`、classPrefixes `lw-`）、`checks: []`；原本的 `scene`（含 `write`、`swap`）與 `agent` 不變。複製這台電腦的 `agent-runners.json` 到複本的狀態資料夾，也複製 3d-storybook 目前的 `Village.tsx`。

在複本上跑推導（已經有綁定，所以只是比對）：草稿的 `tokens` 與上面手寫的相同，`tokens.entry` 的證據是「holds the ref, sys and comp tiers in one :root rule … imported by src/site/Landing.tsx, not by the preview: only stories that render one of these load it」。

自己在 6027 啟動 Storybook（11.0.5，PID 45839）：啟動訊息 `[code-layer] ready at /__code-layer (writes enabled; 3D: AI requests, object swaps)`，接著 `AI runs ready`；`/session` 回報 1.12.0、可寫入；`/index` 的 token 檔是一項 `tokens:file`（role `tiers`，ref/sys/comp，可寫，7 個 token，只有一條 `:root`）。

`storybook-code-layer/test/run_combined_browser.mjs`（`CODE_LAYER_COMBINED_TOKEN_FILE=src/tokens/lw-tokens.css`、`CODE_LAYER_COMBINED_OTHER_STORY=library-world--scene`）檢查 `library-website--page`：

| 檢查 | 結果 |
| --- | --- |
| B1 伺服器 | 模板 1.12.0、可寫入；AI 狀態 scope `both`，kinds `{ edit: true, swap: true }` |
| B2 元素 | 選 `.lw-lead`：color 列列出 comp token；檢視器與畫布標籤都有 AI 按鈕 |
| B3 換 token 並套用 | 從檢視器把 `--lw-comp-lead-text-color` 換成 `--lw-sys-color-primary`，套用後驗證通過；`src/tokens/lw-tokens.css` 只改那一行；顏色從 rgb(107, 95, 88) 變成 rgb(61, 111, 180) |
| B4 還原 | 從檢視器還原，驗證通過，token 檔逐位元組回復 |
| B5 同一則 story 的 3D 物件 | 選 star：有 scene-object、scene-materials、scene-resize、scene-swap；AI 按鈕兩處都有 |
| B6 同一個還原堆疊 | 先用 API 套用一個 token，再從檢視器把 star 調大小：`20261222-020432-apply-85d4b7` → `20261222-020432-resize-db355e` |
| B7 依序還原 | 兩個檔都逐位元組回復，堆疊回到 0 筆 |
| B9 沒有匯入 token 檔的 story | 在首頁建一個 token 草稿（預覽中），切到 `library-world--scene` 並重新載入預覽：頁面裡沒有這個 token 樣式表，草稿變成 `pending-load`，說明是「The token stylesheet is not loaded yet」；切回首頁又回到預覽中，移除草稿後 token 檔沒有變 |
| B8 | 頁面沒有錯誤 |

9/9 通過。`run_combined_browser.mjs` 這次改了兩處：B1 的版本改成讀模板的 `package.json`（不再寫死 1.11.0），以及新增選用的 B9（沒設定 `CODE_LAYER_COMBINED_OTHER_STORY` 時略過）。

結束後停掉自己的 Storybook（PID 45839，只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本與它的狀態資料夾；3d-storybook 的 `node_modules` 完好。

### 實測時發現的既有問題（沒有在這個 change 修）

B9 第一次跑時，首頁的新草稿一直沒有狀態、也沒有預覽。原因在 runtime：一個草稿套用時，`runtime/index.ts` 的 `arm()` 與 `verify()` 會把草稿 id 記進 `LivePreview` 的 `localSettled`，之後只有取消套用才拿掉；token 草稿的 id 是 `token:<token 名稱>`，所以同一個預覽頁裡，某個 token 套用過（即使已經還原）之後，再對同一個 token 建草稿就會被 `effectiveDrafts()` 略過，不預覽也沒有狀態。重新整理頁面就恢復。這在 1.11.0 就有（與三層同檔無關），這個 change 的範圍不改 runtime，所以只記下來；B9 先重新載入預覽再做。修法要讓 manager 重新放回草稿（把 id 從 `settled` 拿掉）時，runtime 也把它從 `localSettled` 拿掉，同時不能讓套用進行中的草稿又被預覽。

## 文件（任務 6.1）

- `storybook-code-layer/SKILL.md`：需求的 token 一條改成兩種寫法（每層一個檔，或 1.12.0 起三層在同一個檔的一條 `:root`，可以由 preview 或元件模組匯入），兩種的 ref 都不可寫；推導一節加一段：怎樣的檔會被提出為單檔、草稿的 tiers 不寫 `source`、混寫是 `config-invalid`、證據列出匯入的模組、沒載入的 story 會說樣式表沒載入、索引的 `token-without-tier`、第二條頂層規則會停用 token 編輯、AI 結果改到不可寫層是 `tier-not-writable`。
- `storybook-code-layer/README.md`：需求改寫；推導一節加單檔的綁定寫法範例與說明；1.11.0 → 1.12.0 升級說明（沒有新檔、綁定不用改、怎麼改成三層同檔）；已知限制加一條（檔裡只能有一條頂層 `:root`，`.sv-theme` 範圍或深色主題區塊的檔目前不能編輯；`token-without-tier`；`tier-not-writable`）。
- `docs/code-layer-guide.html`：新增常見問題「token 全寫在同一個檔，也可以用嗎？」；更新紀錄 1.12.0；`GUIDE_VERSION` 1.12.0、`GUIDE_UPDATED` 2026-12-22。介面文字沒有改，模擬器與 `L.zh`／`L.en` 不用動。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.12.0、更新紀錄最上面是 1.12.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- 使用說明 artifact（`bd6c47da-…`）從 1797840187-a750 換成擷取 1.12.0 說明頁的 1797905196-6ed3。

## 沒有做的事

- 沒有改使用者的 3d-storybook：它仍是 1.11.0，綁定沒有 `tokens`。它的 `src/savings/tokens.css` 用 `.sv-theme` 當範圍、另有深色與日間主題區塊，要等 R2（範圍選擇器）、R3（主題）、R5（`var()` 預設值與 `--proto-*` 別名）之後才能編輯。
- 沒有送出任何 AI 請求（會花使用者的額度、需要人在電腦前允許）；AI 的 `tier-not-writable` 由 `test_agent_scope_gate` 驗證。
