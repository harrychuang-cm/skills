## Context

1.12.0 以前，token 的宣告位置在三個地方被寫死成 `:root`：伺服器建索引（`token-index.mjs` 檢查頂層規則、`inRoot`、唯讀來源的 `isRoot`）、寫入（`operations.mjs` 的 `findTokenDecl`）、預覽與探測（`shared/value-refs.mjs` 的 `findRootDeclaration`，`runtime/livePreview.ts` 與 `runtime/tracer.ts` 的 `editTarget` 過濾 `selectorText === ":root"`）。讀值的元素在四個地方被寫死成 `<html>`：`runtime/tokens.ts` 的 `TokenResolver`（`effectiveOnRoot`、`chain` 的 `getComputedStyle(document.documentElement)`、`scopedOverride` 走到 `<html>` 為止）、`runtime/index.ts` 的 `emitTokenValues`（換 token 時的色票）、`runtime/verify.ts` 的 `expectedFromTokens`。

3d-storybook 的 `src/savings/tokens.css` 把三層寫在 `.sv-theme { … }`，`.sv-theme` 掛在原型的根元素上；同一個檔還有 `.sv-theme.sv-theme--dark` 與 `.sv-theme.sv-theme--day` 兩個主題區塊（R3）。

## Goals / Non-Goals

**Goals:**

- 綁定可以指定 token 的宣告選擇器；不指定時與 1.12.0 完全相同。
- 伺服器與檢視器的每一處 `:root`／`<html>` 都改成跟著 scope 走。
- 推導能從 token 檔讀出 scope。

**Non-Goals:**

- 主題區塊（R3）：token 檔仍然只能有一個頂層規則。
- 多個 scope、複雜選擇器、`@media` 裡的 token 區塊。
- 帶預設值的 `var()`、別名（R5）。

## Decisions

### scope 只接受複合選擇器，以字串比對

`tokens.scope` 必須是 `:root`，或「可選的元素名稱＋若干 class／id」（例如 `.sv-theme`、`main.app#root`）。檢查用的樣式：`^(?::root|[a-zA-Z][a-zA-Z0-9-]*(?:[.#][A-Za-z_-][\w-]*)*|(?:[.#][A-Za-z_-][\w-]*)+)$`。這類選擇器在 postcss 的 `rule.selector`（去掉頭尾空白）、`scanDeclarations` 的 `prelude`、瀏覽器 CSSOM 的 `selectorText` 三處寫法都一樣，所以三處都直接用字串相等比對，不必各自正規化；含空白、組合符號或屬性值的選擇器在 CSSOM 會被改寫（例如引號），所以不接受。其他寫法（含空字串）是 `config-invalid`。

替代方案：接受任意選擇器並在每處正規化。會在伺服器與瀏覽器之間留下難察覺的不一致，不採用。

### 每個 token 檔仍然只有一個頂層規則，選擇器就是 scope

索引的單一規則檢查從 `:root` 改成 scope（問題文字 `must contain exactly one top-level <scope> rule`，`:root` 時與 1.12.0 相同）。主題區塊在 R3 由 `tokens.themes` 列出後才允許；在那之前多出的頂層規則照舊讓 token 編輯停用，R4 的規格（第二個頂層規則）不受影響。唯讀來源的「根宣告」接受 `:root` 與 scope 兩種選擇器：唯讀來源（例如 Storybook 外框的樣式）多半宣告在 `:root`，而 `:root` 的值也會繼承到 scope 元素。

### 檢視器在「最近的 scope 元素」上讀 token

新的 `scopeElementOf(element)`：`:root` 時回傳 `document.documentElement`；否則回傳 `element.closest(scope)`，沒有就是 `null`。

- `TokenResolver.chain(name, element)`：鏈的每一環在 scope 元素上找生效的宣告（`effectiveOn(scopeElement, name)`），以 token 樣式表的 dev id 與 scope 選擇器判斷是不是 token 本身；值用 `getComputedStyle(scopeElement)`。scope 元素是 `null` 時鏈的第一環是 `undefined`。快取以 scope 元素為鍵（`WeakMap`），`:root` 時就是原本的 `<html>` 快取。
- `scopedOverride(element, name)`：從元素往上走到 scope 元素為止（不含 scope 元素）；沒有 scope 元素時走到 `<html>` 為止，與以前相同。
- `tracer.ts`：`chain` 傳入被選元素；`editTarget` 與 `livePreview.ts` 的 CSSOM 過濾改成 `selectorText === scope`；`findRootDeclaration(text, name, scope)` 的第三個參數預設 `:root`。
- 色票（`emitTokenValues`）：在目前選取元素的 scope 元素上讀；沒有選取時用文件裡第一個符合 scope 的元素，都沒有就用 `<html>`。選取改變時也重送一次，讓色票跟著選取所在的 scope。
- 驗證（`expectedFromTokens`）：在 witness 元素的 scope 元素上讀目標 token 的值。

scope 由索引送到檢視器：`IndexJson.tokens.scope`（`index-builder.mjs` 從設定帶入，沒有 token 系統時是 `:root`）。

### 推導從頂層規則讀出 scope

`derive_binding.mjs` 的三層同檔候選從「頂層 `:root`」放寬成「只有一個頂層規則，選擇器是合法的 scope」。選定的 token 來源（三層同檔或每層一個檔）每個檔都只有一個頂層規則、選擇器相同而且不是 `:root` 時，草稿寫 `tokens.scope`，證據列出讀到的檔；選擇器不同或不合法時不寫 scope，並在 notes 說明（索引會因此停用 token 編輯，人要決定）。

## Implementation Contract

- 行為：寫了 `tokens.scope` 的綁定，token 檔只有一個 scope 頂層規則時能建索引、在檢視器顯示鏈與值、換 token、預覽、套用、驗證、還原；中間元素重新宣告是 `scoped-override`；scope 元素外的元素看到未定義的 token。沒寫 scope 的綁定與 1.12.0 相同。
- 介面：綁定新鍵 `tokens.scope`（字串，選用）；`config.tokens.scope`（預設 `":root"`）；`IndexJson.tokens.scope`；`findRootDeclaration(text, name, prelude = ":root")`；`TokenResolver.chain(name, element)`；`scopeElementOf(element, scope)`。
- 失敗：不合法的 scope 是 `config-invalid`；token 檔的頂層規則不是唯一的 scope 規則時 token 編輯停用並列出問題，不寫任何檔。
- 驗收：新測試檔 `test_token_scope.test.mjs` 涵蓋 scope 值、索引、寫入與還原、唯讀來源；`test_derive_binding` 加有 scope 的單檔；全套測試除了既有的 `test_patcher` real files 之外全過；3d-storybook 複本上 `run_combined_browser.mjs` 用 `:root`（回歸）與 `.lw-theme` 各跑一次通過，另外確認 scope 元素外的元素 token 是未定義。
- 範圍：伺服器的設定、索引、寫入，共用的 `value-refs.mjs` 與 `protocol.ts`，檢視器的 `tokens.ts`、`tracer.ts`、`livePreview.ts`、`verify.ts`、`index.ts`，推導腳本與文件；manager 不改。

## Risks / Trade-offs

- [scope 元素有很多個（例如每張卡片都掛 `.sv-theme`）] → 每個元素各自找最近的 scope 元素，結果正確；快取以元素為鍵，數量就是畫面上 scope 元素的數量。
- [色票只代表一個 scope 元素] → 選取改變時重送；同一頁有兩個不同主題的 scope 元素時，色票跟著目前選取。
- [3d-storybook 在本 change 之後仍不能編輯] → 預期中；它的 `tokens.css` 有主題區塊（R3），元件經過 `--proto-*` 別名（R5）。
