## Why

需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R4（建議）：3d-storybook 存錢 App 原型的 M3 token 三層（ref、sys、comp）全寫在同一個檔 `src/savings/tokens.css`，而且這個檔是原型元件 `SavingsBowlPrototype.tsx` 自己 `import` 的，不是 Storybook preview 載入的入口。Code Layer 1.11.0 要求「三層各一個檔、由只有 `@import` 的入口依序匯入」，所以這種專案要先把 token 檔拆成三個才能用。Harry 2026-12-21 決定完整做 R1–R6，順序 R1 → R4 → R2 → R3 → R5 → R6；R1 已在 1.11.0 合併，這是第二步。

## What Changes

- 綁定可以寫成「三層同一個檔」：`tokens.entry.source` 是 token 檔本身，`tokens.tiers` 的每一層不寫 `source`（例如 `[{ "tier": "ref" }, { "tier": "sys" }, { "tier": "comp", "writable": true }]`）。每個 custom property 依名稱前綴 `--<prefix>-ref-`、`--<prefix>-sys-`、`--<prefix>-comp-` 歸到那一層。每層都寫 `source` 的綁定（三個檔）行為不變；有的寫有的不寫則設定無效。
- 同一個檔裡，可寫與否仍然逐層決定：ref 層永遠不可寫，sys 層只有綁定打開才可寫。寫入、預覽、驗證、還原都以這個檔為單位；同一批改到兩層時只寫一次檔。
- 建索引：這個檔照舊要只有一個頂層 `:root` 規則（其他選擇器是 R2、主題區塊是 R3）；名稱沒有層前綴的 custom property 記一個診斷、不當成 design token。
- AI 請求：這個檔在允許範圍內時，結果改到不可寫那幾層的宣告（例如 ref 的色值）整個被拒絕，原因碼 `tier-not-writable`；只改可寫層的宣告照常接受。
- 入口可以由元件模組匯入：工具本來就以 Vite 的 `data-vite-dev-id` 找入口的樣式；沒有匯入它的 story 照舊顯示「token 樣式表沒有載入」。推導腳本會找出三層同檔的 token 檔，包括由元件模組匯入的，並在證據裡寫出是誰匯入它。
- 版本 1.12.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Non-Goals

- token 宣告在 `:root` 以外的選擇器（R2）、主題區塊（R3）、帶預設值的 `var()` 與別名（R5）、Storybook 11 驗證（R6）：各自是後續的 change。所以 3d-storybook 的 `tokens.css`（宣告在 `.sv-theme`、有深色與 day 區塊）在這一步之後仍然建不出索引；本 change 的瀏覽器實測用一個 `:root`、三層同檔、由元件匯入的最小 token 檔。
- 不支援「兩層同檔、第三層另一個檔」這類混合寫法；也不支援一個綁定有兩個以上的 token 檔。
- 不改變 token 寫入本身的檢查（型別、層級規則、只換成既有 token）。

## Capabilities

### New Capabilities

- `code-layer-single-token-file`: 三層 token 寫在同一個檔時的綁定寫法、依前綴分層、逐層可寫、寫入與還原、AI 範圍關卡、由元件匯入的入口與推導。

### Modified Capabilities

（無。既有規格裡「三層各一個檔」的要求仍然適用於每層都寫檔名的綁定；新規格描述另一種寫法。）

## Impact

- 設定：storybook-code-layer/template/code-layer/server/config.mjs
- 索引：storybook-code-layer/template/code-layer/server/token-index.mjs
- 寫入與鏡像：storybook-code-layer/template/code-layer/server/transaction.mjs（同一個檔只列一次）
- AI 請求：storybook-code-layer/template/code-layer/server/agent/scope-gate.mjs
- 推導：storybook-code-layer/scripts/derive_binding.mjs
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_single_token_file.test.mjs；storybook-code-layer/test/test_derive_binding.test.mjs、storybook-code-layer/test/test_agent_scope_gate.test.mjs、storybook-code-layer/test/test_installer_update.test.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；既有綁定不用改。
