# 驗證紀錄：add-code-layer-token-themes

日期：2026-12-22。分支 `feat/code-layer-token-themes`，從 `feat/code-layer-token-scope` 的 `9d9411f`（模板 1.13.0，R2，尚未 push）開出。這是需求文件 R1–R6 的第四步（R3）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準，沿用 R2 5.1 之後的那一次） | 293 項：289 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| 2.1–2.3 新的 `test_token_themes`（`config.mjs`、`token-index.mjs`、`index-builder.mjs`、`operations.mjs`、`transaction.mjs` 改之前） | 5 項全部失敗，符合預期：當時 `config.mjs` 不認得 `tokens.themes`，第 1 項的表在第一個斷言就失敗，第 2–5 項讀不到解出來的設定（`Cannot read properties of null`）。改完 5/5 通過 |
| 2.4 `test_agent_scope_gate` 新增的「theme blocks (1.14.0)」（`scope-gate.mjs` 改之前） | 失敗，符合預期：基本區塊裡被深色區塊蓋過的宣告被 AI 改了，結果是 `imported`，應該是 `rejected`（同名的後一個宣告蓋掉前一個，比對看不到）。改成以「頂層規則選擇器＋名稱」為鍵後通過，既有案例不變 |
| `test_index` | 預期的綁定多了 `themes: []`（沒寫時的預設），加上後通過 |
| 2.2–2.3 之後：`test_token_scope`、`test_single_token_file`、`test_index`、`test_fixture_v1`；`test_transaction`、`test_write_routes`、`test_governance`；`test_agent_scope_gate`、`test_agent_runs`、`test_i18n` | 25/25、39/39、39/39 通過，沒有改預期值 |
| 4.1 `test_derive_binding` 新增的 2 項（`derive_binding.mjs` 改之前） | 都失敗，符合預期：1.13.0 的推導只接受「唯一一條」頂層規則，範圍規則後面有主題區塊的檔不是候選，草稿根本沒有提出 token 入口（`result.ok` 是 false）。改完兩項通過；`--write` 那項因 `manifest-stale` 失敗（模板改了、清單還沒重建；把改動暫存起來重跑就通過），5.1 之後通過 |
| 全套（5.1 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 301 項：297 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 8 項是新測試（`test_token_themes` 5 項、`test_agent_scope_gate` 1 項、`test_derive_binding` 2 項） |
| `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔），`KNOWN_MANIFESTS.json` 記下 1.14.0 |

`test_installer_update` 的升級案例改成 1.13.0 → 1.14.0：更新 19 個改過的檔（`package.json`；`manager/` 的 `Inspector.tsx`、`apply.ts`、`components/RowPopover.tsx`、`drafts.ts`；`runtime/` 的 `livePreview.ts`、`tokens.ts`、`tracer.ts`、`verify.ts`；`server/` 的 `agent/scope-gate.mjs`、`config.mjs`、`index-builder.mjs`、`operations.mjs`、`pairing.mjs`、`token-index.mjs`、`transaction.mjs`；`shared/` 的 `messages.en.ts`、`messages.zh-Hant.ts`、`protocol.ts`），沒有新增的檔，綁定不變。這 19 個檔和 `git diff --name-only -- storybook-code-layer/template/code-layer` 列出的一致。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：3.1 與 3.2 之後都是 84 個錯誤（`styles.ts` 69、`Inspector.tsx` 6、`ChangesBar.tsx` 4、`AgentDialog.tsx` 3、`RowPopover.tsx` 1、`Tool.tsx` 1），與 1.13.0 相同，都是環境造成的。

## 實際畫面（任務 5.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 5611）都沒有動。

複本的準備：

- 先把複本的 `.storybook/code-layer` 換回 3d-storybook 安裝的樣子（1.11.0），再 `install --update` 到 1.14.0，`--check` 是 complete（只有 R6 要處理的 `storybook-version-partly-verified` 警告）。`src/` 從 3d-storybook 重新同步一次。
- 和 R2 一樣的 `src/tokens/lw-tokens.css`，寫在 `.lw-theme { … }` 裡（ref 4、sys 3、comp 1），後面加一個深色區塊 `.lw-theme.lw-theme--dark { --lw-sys-color-on-surface-variant: var(--lw-ref-palette-neutral90); }`；`lead.css` 與 `Landing.tsx` 的改法同 R2（開場區塊掛 `lw-theme`、引言 `lw-lead`、Residents 那段 `lw-lead lw-lead--outside`）。綁定的 `tokens` 加 `"scope": ".lw-theme"`、`"themes": [{ "name": "dark", "selector": ".lw-theme.lw-theme--dark" }]`，sys 層 `writable: true`（B12、B13 要換 system token）；`components`、`checks: []`；`scene` 與 `agent` 不變；複製這台電腦的 `agent-runners.json` 到複本的狀態資料夾。
- 伺服器的索引：`tokens.scope` 是 `.lw-theme`、`tokens.themes` 一項；`--lw-sys-color-on-surface-variant` 在第 6 行，`themes` 記著深色區塊第 12 行的 `var(--lw-ref-palette-neutral90)`；token 編輯 `{ ok: true, problems: [] }`。

在自己啟動的 Storybook（11.0.5，6029）上跑 `storybook-code-layer/test/run_combined_browser.mjs`，設定 `CODE_LAYER_COMBINED_SCOPE=.lw-theme`、`CODE_LAYER_COMBINED_OUTSIDE=.lw-lead--outside`、`CODE_LAYER_COMBINED_OTHER_STORY=library-world--scene`、新的 `CODE_LAYER_COMBINED_THEME_CLASS=lw-theme--dark`：**13/13 通過**，第一次就通過（PID 97845）。之後對照規格的「re-bind targets」表，發現第 4 列（沒有作用中主題、換 comp token）的「換之前顯示」沒有檢查，B13 補上這一項，用同樣的準備（`r3-setup.sh`）重建複本、重新啟動（PID 3745）再跑一次，仍是 13/13。下表是第二次的結果。

| 檢查 | 讀到的結果 |
| --- | --- |
| B1–B10（R2 的檢查） | 都照舊通過：模板 1.14.0、索引的 scope 是 `.lw-theme`；B3 換 comp token 只改基本區塊那一行、B4 還原逐位元組；B5–B7 3D 物件與同一個還原堆疊；B9 沒載入 token 檔的 story 顯示「The token stylesheet is not loaded yet」；B10 範圍外的元素 token 是 `undefined` |
| B11 深色作用中，comp token | 在範圍元素加上 `lw-theme--dark` 後選取引言：追蹤結果 `theme` 是 `{ active: ["dark"] }`，元素資訊列「· Theme: dark」，文字是深色區塊的 rgb(233, 225, 220)。範圍選單下方：「The dark theme does not override this token: the change goes to the base block, so base, dark change」。換成 `--lw-sys-color-primary`：草稿 id `token:--lw-comp-lead-text-color`，套用驗證通過，只改第 9 行（基本區塊），還原驗證通過、逐位元組回復 |
| B12 深色作用中，深色區塊覆寫的 sys token | 範圍選「全域 system token」並確認：說明「Writes the dark theme block: only the dark theme changes」；換成 `--lw-ref-palette-primary40`：草稿 id `token:--lw-sys-color-on-surface-variant@dark`，預覽變藍，套用驗證通過，只改第 12 行（深色區塊），還原驗證通過、逐位元組回復 |
| B13 拿掉深色 | 元素資訊列「· Theme: base」，追蹤結果 `{ active: [] }`；同一個 sys token 的說明「Writes the base block: every theme overrides this token, so only the base look changes」；換成 `--lw-ref-palette-neutral10`：草稿 id `token:--lw-sys-color-on-surface-variant`，只改第 6 行（基本區塊），還原驗證通過、逐位元組回復。接著選回 comp token 的「元件 token」範圍，說明是「Writes the base block; the themes that do not override this token change too: dark」，沒有寫入 |
| B8 | 沒有頁面錯誤 |

兩次都是跑之前與跑之後 `lw-tokens.css`、`Landing.tsx` 的 sha256 相同，還原堆疊回到 0 筆。截圖看過第一次 B12 預覽中的畫面：引言變藍、變更列寫著「palette-neutral90 → palette-primary40」、面板最下面「Code Layer 1.14.0」。

在複本上跑推導（已經有綁定，所以只是比對）：它挑的是 3d-storybook 真正的 `src/savings/tokens.css`（`lw-tokens.css` 列在候選裡），草稿的 `tokens` 是 `{ prefix: "md", scope: ".sv-theme", themes: [{ name: "dark", selector: ".sv-theme.sv-theme--dark" }, { name: "day", selector: ".sv-theme.sv-theme--day" }], … }`，`tokens.scope` 的證據寫成「the first top-level rule of src/savings/tokens.css is .sv-theme」，`tokens.themes` 的證據列出兩個選擇器與名稱。這就是需求文件驗收時要的綁定形狀；實際寫進 3d-storybook 的綁定要等使用者確認。

`run_combined_browser.mjs` 這次的改動：新增選用的 B11–B13（沒設定 `CODE_LAYER_COMBINED_THEME_CLASS` 時略過）與輔助函式（打開列、選範圍、讀區塊說明與元素資訊列、切換主題 class、在新的預覽文件重新載入 story、套用再還原）；`pickToken` 打字前先把焦點放回搜尋框（點過範圍按鈕後焦點不在那裡）；B13 最後檢查 comp token 的基本區塊說明列出 `dark`。B11 開始前把預覽導到 story 自己的網址，避開 R4 記下的 `localSettled` 既有問題（B3 套用過同一個 comp token 的草稿）。

每次結束後停掉自己的 Storybook（PID 97845、3745，只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本與它的狀態資料夾；3d-storybook 的 `node_modules` 完好，6007 的 Storybook 仍在執行。

規格情境與測試的對應：Theme values、Files with theme blocks、A theme block re-bind through the API 由 `test_token_themes` 覆蓋；A change hidden by a theme block 由 `test_agent_scope_gate`；A file with dark and day blocks 由 `test_derive_binding`；A dark element、A light element、Where a re-bind writes（四列都含寫入與換之前的說明）、Preview in the dark block 由瀏覽器的 B11–B13。

## 文件（任務 6.1）

- `storybook-code-layer/SKILL.md`：需求的 token 一條加上「1.14.0 起範圍規則後面可以接 `tokens.themes` 列出的主題區塊」；推導一節把「主題區塊下一版才支援」換成 1.14.0 的說明（第一條是範圍、之後的主題規則寫成 `tokens.themes`、名稱怎麼取、其他規則只留說明、作用中的主題、寫進哪個區塊、不新增宣告、只在主題裡的 token、元件規格與配對不改、`var()` 預設值要等下一版）；選用鍵加 `tokens.themes`。主題選擇器的寫法照 `config.mjs` 實際接受的寫（一個複合選擇器、不同於範圍），不是只有「範圍再加 class」。
- `storybook-code-layer/README.md`：需求、推導（有主題的綁定範例用中性的 `.app-theme`）、選用鍵、1.12.0 → 1.13.0 那項的「等下一版」改成指向新的 1.13.0 → 1.14.0 升級說明、已知限制（基本規則加主題區塊、其他頂層規則停用、不新增宣告、`var()` 預設值等下一版）、瀏覽器測試的新選用變數。
- `docs/code-layer-guide.html`：新增常見問題「token 檔裡有深色主題區塊，換 token 會寫到哪裡？」；範圍那題最後一句改成指向新題；更新紀錄 1.14.0，1.13.0 那則的「下一版支援」改成「1.14.0 起支援」；`GUIDE_VERSION` 1.14.0。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.14.0、更新紀錄最上面是 1.14.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- 使用說明 artifact（`bd6c47da-…`）：線上版本 1797906314-c3ac 就是上一次（R2）自己更新的版本，沒有別人改過；換成擷取 1.14.0 說明頁的 1797907937-0ca2。

## 沒有做的事

- 沒有改使用者的 3d-storybook：它仍是 1.11.0，綁定沒有 `tokens`。
- 沒有送出任何 AI 請求。AI 結果的檢查只用單元測試驗證（`test_agent_scope_gate`）。
- 元件規格與配對沒有主題版本：主題區塊的改動不改寫元件規格的 Token Contract，配對也不看它（設計的範圍外）。
- `localSettled` 的既有問題這次也沒有修，測試照舊先換一個新的預覽文件。
- `var()` 預設值、`--proto-*` 別名鏈是 R5；Storybook 11 的 token 寫入驗證與移除 `storybook-version-partly-verified` 是 R6。
