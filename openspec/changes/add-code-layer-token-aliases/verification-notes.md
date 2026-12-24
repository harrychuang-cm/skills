# 驗證紀錄：add-code-layer-token-aliases

日期：2026-12-22。分支 `feat/code-layer-token-aliases`，從 `feat/code-layer-token-themes` 的 `1219e0e`（模板 1.14.0，R3，尚未 push）開出。這是需求文件 R1–R6 的第五步（R5）。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| 全套（開工前的基準，沿用 R3 5.1 之後的那一次） | 301 項：297 通過、3 略過、1 失敗（既有的 `test_patcher` real files） |
| 新的 `test_token_aliases`（`shared/value-refs.mjs`、伺服器改之前） | 5 項全部失敗，符合預期：第 1 項 `refs.literalFallbackOf is not a function`；第 2、4、5 項是 `after-value-mismatch`，伺服器要的 after 值還是 `var(--t-sys-color-secondary, #FE0B05)`（只換名稱、預設值沒換）；第 3 項等的是 `after-value-mismatch`，拿到別的拒絕碼（當時有預設值的值整個不能換） |
| 2.1 之後（`literalFallbackOf`、`rebindVarValue`） | 第 1 項通過，第 2–5 項仍失敗（伺服器還沒改） |
| 2.2 之後（`operations.mjs`、`patcher.mjs`、`transaction.mjs`） | `test_token_aliases` 5/5；`test_transaction` 31/31；`test_write_routes`、`test_governance`、`test_token_themes`、`test_token_scope`、`test_literals`、`test_layout` 通過 |
| `test_transaction` 的「每個拒絕碼」 | 原本有一列是「有預設值的參照 → `unsupported-value-shape`」，這正是 1.15.0 改掉的行為（字面預設值現在可以換）。改成預設值裡還有 `var()` 的宣告（`var(--fx-sys-spacing-lg, var(--fx-sys-spacing-sm))`），仍是 `unsupported-value-shape`、檔案不變 |
| 3.2 之後 `test_i18n` | 8/8；必須有譯文的清單加上 `readonly.alias-of-alias`、`readonly.alias-not-indexed`、`scope.alias`、`reach.*` 四個範圍、`scope.reason.duplicate-declaration`、`scope.reason.important` |
| 全套（4.1 之後；`CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'`） | 306 項：302 通過、3 略過、1 失敗。失敗的仍是既有的 `test_patcher` real files；多出的 5 項是 `test_token_aliases` |
| `build_template_manifest.mjs --record-release` 後 `--check` | current（129 個檔），`KNOWN_MANIFESTS.json` 記下 1.15.0 |

3.2 之後、版本還沒改之前跑全套，安裝程式相關的 25 項因 `manifest-stale` 失敗（模板改了、清單還沒重建），這是預期的；4.1 重建清單後都通過。

`test_installer_update` 的升級案例改成 1.14.0 → 1.15.0：更新 15 個改過的檔（`package.json`；`manager/` 的 `apply.ts`、`components/RowPopover.tsx`、`drafts.ts`；`runtime/` 的 `livePreview.ts`、`tokens.ts`、`tracer.ts`；`server/` 的 `operations.mjs`、`patcher.mjs`、`transaction.mjs`；`shared/` 的 `messages.en.ts`、`messages.zh-Hant.ts`、`protocol.ts`、`value-refs.d.mts`、`value-refs.mjs`），沒有新增的檔，綁定不變。這 15 個檔和 `git diff --name-only -- storybook-code-layer/template/code-layer` 列出的一致。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`：3.1 與 3.2 之後都是 84 個錯誤（`styles.ts` 69、`Inspector.tsx` 6、`ChangesBar.tsx` 4、`AgentDialog.tsx` 3、`RowPopover.tsx` 1、`Tool.tsx` 1），與 1.14.0 相同，都是環境造成的。（這兩次是把模板直接同步到複本的 `.storybook/code-layer` 再檢查，因為版本還沒改、安裝程式會因清單過期而拒絕。）

## 實際畫面（任務 4.1）

用 3d-storybook 的複本（scratchpad，`node_modules` 用符號連結到 3d-storybook 的）。原本的 3d-storybook 與使用者開在 6007 的 Storybook（PID 5611）都沒有動。

複本的準備（`r5-setup.sh`，R3 的 `r3-setup.sh` 加上別名）：

- `install --update` 從 3d-storybook 的 1.11.0 到 1.15.0。`lw-tokens.css`、`lead.css`、綁定（`tokens.scope` `.lw-theme`、`tokens.themes` dark、sys 層可寫）都和 R3 一樣。
- 新增元件樣式表 `src/site/code-layer-demo/alias.css`：`.lw-alias-host` 宣告 `--demo-accent: var(--lw-sys-color-on-surface-variant, #6b5f58)`、`--demo-base: var(--lw-sys-color-primary)`、`--demo-chained: var(--demo-base)`；`.lw-note { color: var(--demo-accent); text-decoration-color: var(--demo-accent); }`（同一個元件裡用到兩次）；`.lw-chained { color: var(--demo-chained); }`。
- 首頁開場區塊掛 `lw-theme lw-alias-host`（別名宣告在範圍元素本身，和 3d-storybook 的儲蓄原型一樣），區塊裡加兩個 `lw-note`（`data-demo="alias-a"`、`"alias-b"`）與一個 `lw-chained`。

在自己啟動的 Storybook（11.0.5，6029，PID 26114）上跑 `storybook-code-layer/test/run_combined_browser.mjs`，R3 的設定再加上 `CODE_LAYER_COMBINED_ALIAS_ELEMENT='[data-demo="alias-a"]'`、`CODE_LAYER_COMBINED_ALIAS_OTHER='[data-demo="alias-b"]'`、`CODE_LAYER_COMBINED_ALIAS_CHAINED='[data-demo="alias-chained"]'`：**17/17 通過**，第一次就通過。

| 檢查 | 讀到的結果 |
| --- | --- |
| B1–B13（R2、R3 的檢查） | 都照舊通過：模板 1.15.0；B11 深色時 comp token 寫第 9 行、B12 深色區塊第 12 行、B13 基本區塊第 6 行，每次還原都逐位元組回復 |
| B14 經過別名的列 | `alias-a` 的文字列：token 是 `--lw-sys-color-on-surface-variant`；鏈是 `--demo-accent`（`alias`，第 2 行）→ `--lw-sys-color-on-surface-variant`（ok）→ `--lw-ref-palette-neutral40`（ok）；範圍只有 `alias`（預設）與 `system-token`，沒有 `declaration`。範圍選單顯示「This alias｜Whole system」，下方說明「Rewrites --demo-accent in src/site/code-layer-demo/alias.css: its 2 use(s) in 1 component(s) change」加上「base, dark」都會跟著變，以及「The fallback #6b5f58 is replaced with the chosen token's value」 |
| B15 改寫別名 | 選 `--lw-sys-color-primary`：草稿 id `decl:src/site/code-layer-demo/alias.css#0#--demo-accent#0`（宣告重新綁定，不是 token 草稿）；預覽時頁面裡 `.lw-alias-host` 的 `--demo-accent` 讀到 `var(--lw-sys-color-primary, #3d6fb4)`，`alias-a` 與 `alias-b` 都畫成 rgb(61, 111, 180)。套用驗證通過，`alias.css` 只有第 2 行變成 `--demo-accent: var(--lw-sys-color-primary, #3d6fb4);`，token 檔沒動；還原驗證通過、逐位元組回復 |
| B16 深色時經過別名改 system token | 在範圍元素加 `lw-theme--dark`：`alias-a` 是深色區塊的 rgb(233, 225, 220)；選「全域 system token」並確認，說明「Writes the dark theme block: only the dark theme changes」；換成 `--lw-ref-palette-primary40`：草稿 id `token:--lw-sys-color-on-surface-variant@dark`，只改 `lw-tokens.css` 第 12 行（深色區塊），`alias.css` 沒動；還原驗證通過、逐位元組回復 |
| B17 別名的別名 | `lw-chained` 的文字列唯讀，原因 `alias-of-alias`（`--demo-base`） |
| B8 | 沒有頁面錯誤 |

跑之前與跑之後 `lw-tokens.css`、`alias.css`、`Landing.tsx` 的 sha 相同，還原堆疊回到 0 筆。截圖看過 B14 的畫面：面板最下面「Code Layer 1.15.0」，兩個範圍按鈕與兩則說明都在。看了截圖後，英文的主題說明在分號後以大寫開頭，改成小寫開頭的「an alias has no theme blocks, so {themes} all change with it」（只改文字，之後重建清單、全套重跑仍是 302 通過、只有既有的 1 項失敗）。

B14 開始前把預覽導到 story 自己的網址，避開 R4 記下的 `localSettled` 既有問題（B12 在前一個預覽文件套用過同一個 `@dark` token 草稿）。

結束後停掉自己的 Storybook（PID 26114，只停自己的），先移除複本裡的 `node_modules` 連結、再刪除複本；6007 的 Storybook（PID 5611）仍在執行。

`run_combined_browser.mjs` 這次的改動：新增選用的 B14–B17（沒設定 `CODE_LAYER_COMBINED_ALIAS_ELEMENT` 時略過、B16 另外要 `THEME_CLASS`、B17 要 `ALIAS_CHAINED`）與輔助函式（選任一個元素並讀它的列、讀任一元素的顏色、讀別名與預設值說明、在指定檔案上套用再還原）。

規格情境與測試的對應：Fallback values（前三列）、Another fallback in the request、An alias rewrite through the API（含反向還原、自訂屬性可以引用別的元件的 comp token、規則屬性仍被拒）由 `test_token_aliases`；Fallback values 第四列（預設值裡有 `var()`）的伺服器端由 `test_token_aliases` 與 `test_transaction`，檢視器端是 `buildRow` 在 `literalFallbackOf` 回 false 時維持 `var-with-fallback`；A row through an alias、Scopes of a row through an alias 由 B14；Preview of an alias rewrite 由 B15；An alias of an alias 由 B17；深色時經過別名寫進深色區塊由 B16。

## 文件（任務 5.1）

- `storybook-code-layer/SKILL.md`：開頭「能寫什麼」的清單加一項「Fallbacks and aliases (since 1.15.0)」：字面預設值換成新 token 解析出的值（伺服器唯一另外會寫的字面值）、別名的條件（元件樣式表裡值是一個設計 token 的 `var()` 的自訂屬性）、預設範圍「This alias」改寫別名那一行、每個用到的地方與每個主題都會變、不提供宣告範圍、別名的別名與行內樣式或沒有索引的樣式表裡的別名與預設值裡還有 `var()` 時唯讀。推導一節把「`var()` 預設值等下一版」換成 1.15.0 的說明（不用新的綁定鍵；別名的樣式表要在 `components.roots` 裡）。
- `storybook-code-layer/README.md`：需求（可以經過別名引用、別名樣式表要被索引）；「哪些列可以改」的表加三列（帶字面預設值的 `var()`、經過別名的列與它的範圍、仍唯讀的三種情形），原本唯讀列裡的「帶 fallback 的 `var()`」移出；改綁目標加上別名；1.14.0 → 1.15.0 升級說明（含以前可在「這條宣告」換掉、指向沒有索引的別名的列，現在改成唯讀）；已知限制改寫成 1.15.0 的狀況（預設值用基本區塊解析出的值、別名不分主題、仍唯讀的寫法）；瀏覽器測試的新選用變數。
- `docs/code-layer-guide.html`：新增常見問題「樣式表用 `var(--proto-accent)` 這種別名，或 `var(--token, #fff)` 帶預設值，可以改嗎？」；主題那題最後一句改成指向新題；更新紀錄 1.15.0；`GUIDE_VERSION` 1.15.0。用無頭 Chrome 在 1280 與 390 寬開說明頁：版本顯示 v1.15.0、更新紀錄最上面是 1.15.0、新的常見問題可以展開、沒有橫向捲動、沒有錯誤。
- 使用說明 artifact（`bd6c47da-…`）：線上版本 1797907937-0ca2 就是上一次（R3）自己更新的版本，沒有別人改過；換成擷取 1.15.0 說明頁的 1797909518-bb93。
