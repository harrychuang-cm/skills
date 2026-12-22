## Context

1.14.0 的檢視器（`runtime/tracer.ts` 的 `buildRow`）在宣告的值是 `var-with-fallback` 時直接回唯讀；值是 `var(--proto-accent)` 時，`--proto-accent` 不在 token 索引裡，鏈（`runtime/tokens.ts` 的 `TokenResolver.chain`）只有一環 `not-a-token`。`scopedOverride` 只往上找到 scope 元素「之前」，3d-storybook 的別名宣告在 scope 元素本身（根元素同時有 `cm-savings-bowl-prototype` 與 `sv-theme`），所以不會被當成 scoped override，而是落到「不是 token」。伺服器（`server/operations.mjs`）的 `rebind-declaration` 只接受 `single-var` 或 `var-list` 的值，期待的 after 值由 `replaceVarName` 算出；元件 CSS 只能引用自己元件的 comp token（`foreign-comp-token`）。同一個 after 值在四處各算一次：伺服器、`manager/drafts.ts`、`manager/apply.ts`、`runtime/livePreview.ts`。反向還原（`server/transaction.mjs` 的 `reverse`）從檔案現況與日誌算出相反的操作，宣告的那一段要求參照是 `single-var` 的元件。

3d-storybook 的 `savings-bowl-prototype.css`：別名區塊一條規則、選擇器清單 `.cm-savings-bowl-prototype, .cm-savings-bowl-prototype-flow-export`，125 個 `--proto-*`，沒有重複；90 個寫成 `var(--md-*, 預設值)`；`--proto-accent` 有 6 處引用、`--proto-title-large-size` 有 3 處。其他帶預設值的 `var()`（`var(--sv-bowl-r, 0px)` 等）是程式在行內設定的幾何變數，不是 token。`tokens.css` 裡沒有帶預設值的 token。

## Goals / Non-Goals

**Goals:**

- `var(--token, 預設值)` 可以換 token，預設值有固定、可預期的處理。
- 經過別名的列顯示實際綁定的 token，可以改寫別名、也可以照 R3 改 token 本身。
- 驗收第 2 步在 3d-storybook 可以做到（別名＋主題區塊）。

**Non-Goals:**

- token 檔裡帶預設值的宣告、多層別名、讓人自選預設值、移除預設值、改元件規則繞過別名層。
- R6 的 Storybook 11 驗證與 `localSettled` 既有問題。

## Decisions

### 預設值換成新 token 解出的值

換 token 時，`var()` 的預設值換成新 token 在索引裡解出的值（`TokenItem.resolvedValue`，基本區塊沿著別名鏈解到的字面值）。預設值只在 token 未定義時生效，也就是元素在所有 scope 元素外面，那裡沒有主題，所以基本區塊的值就是那時候該有的樣子；保留舊值會留下一個和 token 對不上的顏色，移除則改變了專案的寫法。需求文件允許「更新成新 token 的值，或明確說明不處理」，這裡選前者，面板在範圍選單下方先說明。預設值裡有 `var()` 的值維持唯讀，因為無法說清楚它在哪些情況生效。

### 一個共用函式算 after 值

`shared/value-refs.mjs` 新增 `literalFallbackOf(text, refIndex)`（回傳預設值的位置與文字；沒有預設值時是 null；預設值裡有 `var()` 時是 false）與 `rebindVarValue(text, refIndex, fromName, toName, fallback)`（換名稱；有字面預設值且給了 `fallback` 時一起換掉，前後空白不動）。伺服器、草稿、套用批次、即時預覽都用它，四處的 after 值一定相同。

### 別名在檢視器裡判斷，寫入沿用換宣告

別名的判斷放在 `TokenResolver.aliasOf(element, name)`：名稱不是 token、元素本身或最近宣告它的祖先從一條已建索引的元件規則拿到它（`EffectiveDecl` 多帶 CSSOM 規則的序號，以便對回索引的規則與宣告）、那條宣告不是 `!important`、規則裡沒有重複宣告、值是一個 token 的 `var()`（可帶字面預設值）。拿不到索引的（行內樣式、沒驗證的樣式表）回 `alias-not-indexed`；值指向另一個非 token 自訂屬性回 `alias-of-alias`。別名的改寫在伺服器就是對別名那條宣告的 `rebind-declaration`（屬性是自訂屬性名稱），所以 API、日誌、還原、反向還原、驗證都不用新的操作型別；草稿 id 也是那條宣告的 id。

### 別名列的範圍

範圍多一個 `alias`：目標是別名宣告的 `rebind-declaration`、`targetTier` 是別名指向的 token 那一層（換成同一層的 token）、影響是索引裡引用這個別名的宣告數與它們所屬的元件數。token 本身的範圍照 `buildScopes` 產生，但拿掉 `declaration`：改元素自己那條宣告會繞過別名層（3d-storybook 的別名區塊註解明寫所有規則只用別名）。預設範圍是 `alias`（最窄、可寫時）。`RowScope` 多選用的 `alias: { name, file, uses, components, themes }` 給說明用，`fallback: string` 給「預設值會換掉」的說明用（宣告範圍與別名範圍都可能有）。鏈的第一環是 `{ name: 別名, status: "alias", file, line, value }`。

### 伺服器的兩個放寬

`rebind-declaration` 的值可以是 `var-with-fallback`（只要預設值是字面值），期待的 after 值用 `rebindVarValue` 加上新 token 的 `resolvedValue`；伺服器自己的反向還原（`internal`）可以把預設值放回日誌記下的字面值。日誌的結果多記 `fallback: { from, to }`。宣告的屬性是自訂屬性（`--` 開頭）時不套用 `foreign-comp-token`：別名區塊本來就是把別的元件或系統的 token 對照進來的地方。

## Implementation Contract

- **行為**：存錢 App 這類「規則用 `var(--proto-x)`、別名區塊寫 `--proto-x: var(--md-…, 預設值)`」的元件，選取元素時列出實際綁定的 token，鏈第一環是別名；預設範圍「別名」改寫別名定義、預設值換成新 token 的值，並先說明影響幾處、每個主題都會變；改 token 本身的範圍照 R3。直接寫 `var(--token, 預設值)` 的宣告也可以換，預設值同樣換掉。沒有預設值、沒有別名的列與 1.14.0 相同。
- **介面**：`shared/value-refs.mjs` 的 `literalFallbackOf`、`rebindVarValue`（與 `.d.mts`）；`ScopeId` 多 `"alias"`；`RowScope.alias?`、`RowScope.fallback?`；`ChainLink.status` 多 `"alias"`；讀取原因 `alias-of-alias`、`alias-not-indexed`；訊息鍵 `scope.alias`、`reach.alias`、`reach.alias.impact`、`reach.alias.themes`、`reach.fallback`、`chain.status.alias`（實際鍵名依既有訊息命名）；日誌結果 `fallback: { from, to }`。
- **失敗**：別的預設值是 `after-value-mismatch`；預設值裡有 `var()` 是 `unsupported-value-shape`；宣告現在的值和 `before` 不同是 `stale-before`；規則裡的屬性（不是自訂屬性）引用別的元件的 comp token 照舊是 `foreign-comp-token`。
- **驗收**：新的 `test_token_aliases.test.mjs`（`literalFallbackOf`／`rebindVarValue` 的表、API 改寫別名與還原、別的預設值被拒、巢狀預設值被拒、自訂屬性可引用別的元件的 comp token、規則屬性照舊被拒、反向還原放回原本的預設值）；全套只剩既有的 `test_patcher` 失敗；`tsc` 錯誤數維持 84；瀏覽器在 3d-storybook 複本上：別名列的 token、鏈、範圍與說明；改寫別名只改那一行（含預設值）、還原逐位元組；深色時經過別名改 system token 寫進深色區塊。
- **範圍**：包含上面列的共用、伺服器、檢視器、面板、文件；不含 token 檔的預設值、多層別名、R6、`localSettled`。

## Risks / Trade-offs

- `resolvedValue` 是基本區塊解出的值：深色時改寫別名，預設值仍是淺色的值。這是刻意的（預設值只在 scope 外生效），文件要寫清楚。
- 別名的判斷依頁面上實際生效的規則（heuristic 的層疊順序），與元素其他列一樣由探測確認；探測沒過時範圍不能用。
- 別名範圍的影響只算已建索引的樣式表裡的引用；行內樣式或沒建索引的樣式表裡的 `var(--proto-x)` 不在數字裡。
