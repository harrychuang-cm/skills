## Why

需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R2（必要）：3d-storybook 存錢 App 原型的 token 只在 `.sv-theme` 底下生效（`src/savings/tokens.css` 的基本區塊是 `.sv-theme { … }`，不是 `:root`），因為同一個 Storybook 裡的 3D 物件、介紹網站不能讀到這些 token。Code Layer 1.12.0 在伺服器與檢視器裡共有十幾處把 token 的宣告位置寫死成 `:root`、把讀值的元素寫死成 `<html>`，所以這種檔建不出索引，就算建得出來，`.sv-theme` 底下的元素也讀不到 token 值。Harry 2026-12-21 決定完整做 R1–R6，順序 R1 → R4 → R2 → R3 → R5 → R6；R1（1.11.0）已合併、R4（1.12.0）已完成，這是第三步。

## What Changes

- 綁定多一個選用鍵 `tokens.scope`：token 宣告所在的選擇器，例如 `".sv-theme"`；沒寫就是 `":root"`，行為與 1.12.0 相同。只接受一個不含空白與組合符號的複合選擇器（`:root`，或元素名稱、class、id 組成的，例如 `.sv-theme`、`main.app`、`#app`），其他寫法設定無效。
- 建索引：每個 token 檔（三層同檔或每層一個檔）要只有一個頂層規則，而且選擇器就是 `tokens.scope`；問題的說明照實寫出選擇器。唯讀來源裡宣告在 `:root` 或 `tokens.scope` 的都算「根」宣告。
- 寫入：換 token 改寫的是 scope 規則裡的那一行；預覽與驗證找的也是 scope 規則。
- 檢視器：token 的值、鏈、換 token 時的色票，都在「最近一個符合 `tokens.scope` 的祖先元素」上讀（`:root` 時就是 `<html>`，和以前一樣）。元素與這個祖先之間的元素重新宣告 token 時照舊唯讀（`scoped-override`）；這個祖先上有別的規則（例如主題區塊）蓋過 token 時，照舊標成被主題覆寫、不能從「整個系統」換。選取的元素不在任何 scope 元素底下時，token 在那裡沒有定義，照「未定義的 token」顯示。
- 推導：每個 token 檔都只有一個頂層規則、而且這些規則用同一個不是 `:root` 的選擇器時，草稿寫出 `tokens.scope`，證據說明是從哪些檔讀到的；三層同檔的候選也接受這種檔。
- 版本 1.13.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Non-Goals

- 主題區塊（`.sv-theme.sv-theme--dark` 等）是 R3：本 change 之後，token 檔裡 scope 規則以外的頂層規則仍然讓 token 編輯停用並列出問題。所以 3d-storybook 的 `tokens.css`（有深色與 day 區塊）要到 R3 才建得出索引；本 change 的瀏覽器實測用一個只有 `.lw-theme` 區塊的 token 檔。
- 帶預設值的 `var()` 與 `--proto-*` 別名（R5）、Storybook 11 驗證（R6）：各自是後續的 change。
- 不支援多個 scope、含空白或組合符號的選擇器（`.app .theme`、`.a > .b`）、屬性選擇器與 `@media` 包起來的 token 區塊。
- R4 實測發現的「同一個預覽頁裡套用過的 token 草稿不再預覽」是 1.11.0 起就有的另一個問題，不在本 change 修。

## Capabilities

### New Capabilities

- `code-layer-token-scope`: token 宣告在 `:root` 以外的指定選擇器時，綁定的寫法、索引、寫入、檢視器讀值與覆寫判斷、預覽與驗證、推導。

### Modified Capabilities

（無。沒有寫 scope 的綁定行為與 1.12.0 相同；新規格描述指定選擇器時的行為。）

## Impact

- 設定：storybook-code-layer/template/code-layer/server/config.mjs
- 索引與寫入：storybook-code-layer/template/code-layer/server/token-index.mjs、storybook-code-layer/template/code-layer/server/operations.mjs、storybook-code-layer/template/code-layer/server/index-builder.mjs、storybook-code-layer/template/code-layer/shared/value-refs.mjs、storybook-code-layer/template/code-layer/shared/protocol.ts
- 檢視器：storybook-code-layer/template/code-layer/runtime/tokens.ts、storybook-code-layer/template/code-layer/runtime/tracer.ts、storybook-code-layer/template/code-layer/runtime/livePreview.ts、storybook-code-layer/template/code-layer/runtime/verify.ts、storybook-code-layer/template/code-layer/runtime/index.ts
- 推導：storybook-code-layer/scripts/derive_binding.mjs
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_token_scope.test.mjs；storybook-code-layer/test/test_derive_binding.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs、storybook-code-layer/test/run_combined_browser.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；既有綁定不用改。
