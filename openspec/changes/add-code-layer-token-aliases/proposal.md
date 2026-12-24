## Why

需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R5（建議）：3d-storybook 存錢 App 原型的元件 CSS 不直接引用 token，而是經過一層 `--proto-*` 別名。`savings-bowl-prototype.css` 開頭的別名區塊（選擇器 `.cm-savings-bowl-prototype, .cm-savings-bowl-prototype-flow-export`，掛在同時有 `.sv-theme` 的根元素上）宣告 125 個別名，其中 90 個寫成 `var(--md-*, 預設值)`；規則裡 458 處 `var(--proto-*)`，直接引用 `--md-*` 的是 0 處。Code Layer 1.14.0 遇到這種列時，`--proto-accent` 不是 token，鏈只有一環「不是 token」，沒有可用的範圍；就算引用的是 token，帶預設值的 `var()` 也一律唯讀（`var-with-fallback`）。需求文件的驗收第 2 步（深色版 D 的「計畫」按鈕 color 經過 `--proto-accent` 接到 `--md-sys-color-primary`、標題 font-size 經過 `--proto-title-large-size` 接到字級 token）因此驗不過。Harry 2026-12-21 決定完整做 R1–R6（順序 R1 → R4 → R2 → R3 → R5 → R6）；驗收第 2 步的決定：在「整個系統」範圍改深色區塊裡 token 的值只動深色；改成換另一個 sys token 就是改寫 `--proto-accent`，深淺色一起變，套用前提示。R1、R4、R2、R3 已完成，這是第五步。

## What Changes

- 帶預設值的 `var()`：值剛好是一個 `var(--token, 預設值)`、預設值裡沒有 `var()` 時，和沒有預設值的 `var(--token)` 一樣可以換 token。換的時候預設值改成新 token 的值（索引裡基本區塊解出來的值，例如 `#3d6fb4`），範圍選單下方先說明預設值會換掉。預設值裡還有 `var()` 的（`var(--a, var(--b))`）照舊唯讀。
- 別名：元素的宣告引用一個不是 token 的自訂屬性（例如 `color: var(--proto-accent)`），而元素本身或祖先從一個已建索引的元件樣式表拿到它，值是一個 `var(--token)` 或 `var(--token, 預設值)` 時，這個自訂屬性是「別名」。這一列顯示實際綁定的 token（`--md-sys-color-primary`），鏈的第一環是別名（檔案、行號、值），接著是 token 的鏈（含 R3 的主題區塊）。
- 別名列的範圍：新的「別名」範圍改寫別名的定義（`--proto-accent: var(--md-sys-color-primary, …)` 換成另一個同層 token），先說明會影響幾處用到這個別名的宣告、在幾個元件裡，有主題時說明每個主題都會變；token 本身的「元件 token」「全域 system token」範圍照舊（R3 的寫進哪個區塊照舊）。不提供改元素自己那條宣告的範圍：那會繞過別名層。預設範圍是別名。
- 別名指向另一個別名（`--a: var(--b)`、`--b: var(--token)`）只追一層：這種列唯讀，說明是別名的別名。
- 寫入走既有的「換宣告裡的 token」操作，對象是別名那條宣告（屬性是自訂屬性名稱）：伺服器接受帶預設值的值、算出新的預設值；別名定義改成別的元件的 comp token 不受「只能引用自己元件的 comp token」限制（別名區塊本來就是對照層）。換宣告裡的 token 本來就不改元件規格、不做配對提示，別名也一樣。預覽、驗證、還原、反向還原照舊；反向還原把預設值放回原樣。
- 版本 1.15.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact。

## Non-Goals

- token 檔裡帶預設值的 token 宣告（3d-storybook 的 `tokens.css` 沒有這種寫法）。
- 多層別名、在主題區塊或 `@media` 裡重新宣告的別名的特別處理：寫的是元素實際拿到的那條宣告。
- 預設值的寫法：不保留原本的預設值、不讓人自己選預設值；也不移除預設值。
- 把元件規則改成直接引用 token（繞過別名層）。
- Storybook 11 的寫入驗證與 `storybook-version-partly-verified`（R6），以及 R4 記下的 `localSettled` 既有問題。

## Capabilities

### New Capabilities

- `code-layer-token-aliases`: 帶預設值的 `var()` 換 token 時的預設值處理，以及沿著元件樣式表裡的別名找到 token：鏈、別名範圍與影響說明、寫入、預覽驗證還原。

### Modified Capabilities

（無。沒有預設值、沒有別名的宣告行為與 1.14.0 相同；新規格描述這兩種情況。）

## Impact

- 共用：storybook-code-layer/template/code-layer/shared/value-refs.mjs、storybook-code-layer/template/code-layer/shared/value-refs.d.mts、storybook-code-layer/template/code-layer/shared/protocol.ts、storybook-code-layer/template/code-layer/shared/messages.en.ts、storybook-code-layer/template/code-layer/shared/messages.zh-Hant.ts、storybook-code-layer/template/code-layer/shared/labels.ts
- 伺服器：storybook-code-layer/template/code-layer/server/operations.mjs、storybook-code-layer/template/code-layer/server/transaction.mjs
- 檢視器：storybook-code-layer/template/code-layer/runtime/tokens.ts、storybook-code-layer/template/code-layer/runtime/tracer.ts、storybook-code-layer/template/code-layer/runtime/livePreview.ts
- 面板：storybook-code-layer/template/code-layer/manager/drafts.ts、storybook-code-layer/template/code-layer/manager/apply.ts、storybook-code-layer/template/code-layer/manager/components/RowPopover.tsx
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：新檔 storybook-code-layer/test/test_token_aliases.test.mjs；storybook-code-layer/test/test_installer_update.test.mjs、storybook-code-layer/test/run_combined_browser.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；既有綁定不用改。
