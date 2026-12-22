## Why

需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R3（必要）：3d-storybook 存錢 App 原型的深色版 D 用 `.sv-theme.sv-theme--dark` 區塊覆寫 31 個 token（日間另有 `.sv-theme.sv-theme--day` 的 14 個），兩個主題 class 和 `.sv-theme` 掛在同一個根元素上。Code Layer 1.13.0 讀到 scope 規則以外的頂層規則就停用 token 編輯；就算建得出索引，檢視器也把主題區塊當成「被主題覆寫」，不能從「整個系統」換，設計師正在看的深色版完全改不了。Harry 2026-12-21 決定完整做 R1–R6（順序 R1 → R4 → R2 → R3 → R5 → R6），並定了 R3 的一個決定：作用中主題的區塊沒有覆寫某個 token 時，寫回基本區塊、套用前提示深淺色都會變，不新增宣告。R1、R4、R2 已完成，這是第四步。

## What Changes

- 綁定多一個選用鍵 `tokens.themes`：`[{ "name": "dark", "selector": ".sv-theme.sv-theme--dark" }]`，1 到 8 個主題。名稱是小寫英文、數字與連字號；選擇器是一個複合選擇器（元素名稱、class、id，也可以 `:root` 開頭），不能和 `tokens.scope` 相同、彼此不能重複。主題作用在 scope 元素本身：scope 元素符合某個主題的選擇器時，那個主題就是作用中的主題。
- 建索引：每個 token 檔仍要有一條在 scope 上的基本規則；在它之後，每個設定的主題最多再一條頂層規則。其他頂層規則、@ 規則、或排在基本規則前面的主題規則，照舊讓 token 編輯停用並列出問題。主題區塊裡的一般屬性（例如 `color-scheme: dark`）不算 token。主題區塊裡的宣告記在該 token 的 `themes` 底下，不再算成重複宣告；只在主題區塊宣告、基本區塊沒有的 token（例如日間的 `--md-sys-color-savings-figure`）也列入索引，標明只在主題裡有。
- 檢視器：選取元素時標出作用中的主題（「主題：dark」，沒有作用中的主題時是「主題：基本」）。token 的鏈照頁面實際生效的區塊走：深色時 `--md-sys-color-primary` 的那一環指向 `--md-ref-palette-primary80`，標明來自 dark 區塊，不再顯示「被主題覆寫」。
- 寫入：換 component token 或 system token 時，改寫的是在 scope 元素上實際生效的那個區塊：深色時改 dark 區塊的那一行，淺色不變；淺色時改基本區塊。作用中的主題沒有覆寫這個 token 時，寫回基本區塊；選擇範圍時（套用之前）就說明會一起變的主題。不新增任何宣告。預覽、驗證、還原與反向還原都找同一個區塊。
- AI 結果的檢查：比對 token 檔時把每個區塊的宣告分開算，改到基本區塊裡被主題蓋過的宣告也會被看見。
- 推導：token 檔在基本規則之後還有「scope 選擇器再加上 class 或 id」的頂層規則時（例如 `.sv-theme.sv-theme--dark`），草稿寫出 `tokens.themes`，名稱取自多出的 class（`sv-theme--dark` → `dark`），證據寫出檔案與選擇器。
- 版本 1.14.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Non-Goals

- 帶預設值的 `var()` 與 `--proto-*` 別名鏈是 R5：存錢 App 元件的 CSS 都經過 `var(--proto-*, 預設值)`，本 change 之後那些列仍然唯讀（`var-with-fallback`），需求文件驗收第 2 步要等 R5。本 change 的瀏覽器實測用一個有主題區塊、元件直接引用 comp token 的小 token 檔。
- 不在主題區塊新增宣告：作用中主題沒有覆寫的 token 一律寫回基本區塊（Harry 的決定）。
- 不支援掛在 scope 元素祖先上的主題（`.dark .sv-theme`）、`@media (prefers-color-scheme)` 包起來的主題區塊、屬性選擇器。
- 同時有兩個主題作用時，寫入照實際生效的宣告所在的區塊，不另外排優先順序。
- 主題區塊的寫入不改元件規格（`## Token Contract`）的對照表，也不觸發 container／content 配對提示：那兩者描述的是基本區塊的對應。
- R4 實測發現的「同一個預覽頁裡套用過的 token 草稿不再預覽」是另一個問題，不在本 change 修。

## Capabilities

### New Capabilities

- `code-layer-token-themes`: token 檔裡設定好的主題區塊，從綁定寫法、索引、檢視器標出作用中主題與照區塊走的鏈、寫進實際生效的區塊與寫回基本區塊的提示、預覽驗證還原、AI 結果檢查，到推導。

### Modified Capabilities

（無。沒有設定主題的綁定行為與 1.13.0 相同；新規格描述設定主題時的行為。）

## Impact

- 設定：storybook-code-layer/template/code-layer/server/config.mjs
- 索引與寫入：storybook-code-layer/template/code-layer/server/token-index.mjs、storybook-code-layer/template/code-layer/server/operations.mjs、storybook-code-layer/template/code-layer/server/index-builder.mjs、storybook-code-layer/template/code-layer/server/transaction.mjs、storybook-code-layer/template/code-layer/server/pairing.mjs、storybook-code-layer/template/code-layer/shared/protocol.ts
- AI 結果的檢查：storybook-code-layer/template/code-layer/server/agent/scope-gate.mjs
- 檢視器：storybook-code-layer/template/code-layer/runtime/tokens.ts、storybook-code-layer/template/code-layer/runtime/tracer.ts、storybook-code-layer/template/code-layer/runtime/livePreview.ts、storybook-code-layer/template/code-layer/runtime/verify.ts
- 面板：storybook-code-layer/template/code-layer/manager/drafts.ts、storybook-code-layer/template/code-layer/manager/apply.ts、storybook-code-layer/template/code-layer/manager/Inspector.tsx、storybook-code-layer/template/code-layer/manager/components/RowPopover.tsx、storybook-code-layer/template/code-layer/shared/messages.en.ts、storybook-code-layer/template/code-layer/shared/messages.zh-Hant.ts
- 推導：storybook-code-layer/scripts/derive_binding.mjs
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_token_themes.test.mjs；storybook-code-layer/test/test_agent_scope_gate.test.mjs、storybook-code-layer/test/test_derive_binding.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs、storybook-code-layer/test/run_combined_browser.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；既有綁定不用改。
