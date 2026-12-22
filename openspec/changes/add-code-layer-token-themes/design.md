## Context

1.13.0 讓 token 宣告在 `tokens.scope` 的規則上，但每個 token 檔仍然只能有這一條頂層規則：`token-index.mjs` 看到第二條就停用 token 編輯；同一個 token 在別的規則再宣告一次會記成 `duplicate-token-declaration`。檢視器（`runtime/tokens.ts` 的 `TokenResolver.chain`）用索引裡的基本別名鏈逐環比對頁面上實際生效的規則，生效的不是 scope 規則就標成「被主題覆寫」，`runtime/tracer.ts` 的 `tokenProblem` 因此回報 `token-shadowed`，component token 與 system token 兩個範圍都不能用。寫入（`server/operations.mjs` 的 `findTokenDecl`）、預覽（`runtime/livePreview.ts`）、驗證（`runtime/verify.ts`）、探測（`tracer.ts` 的 `editTarget`）都只找 scope 規則。

3d-storybook 的 `src/savings/tokens.css`：`.sv-theme`（171 個 token）、`.sv-theme.sv-theme--dark`（31 個，含 `color-scheme: dark`）、`.sv-theme.sv-theme--day`（14 個，其中 `--md-sys-color-savings-figure` 只有日間有，另有一個 `color-mix(…)` 的值）。`SavingsBowlPrototype.tsx` 把 `sv-theme` 與 `sv-theme--dark` 或 `sv-theme--day` 掛在同一個根元素上，`--proto-*` 別名也宣告在這個根元素上。

## Goals / Non-Goals

**Goals:**

- 綁定可以列出主題區塊；不列時與 1.13.0 完全相同。
- 主題區塊建得出索引，檢視器照實際生效的區塊顯示鏈並標出作用中的主題。
- 換 token 寫進實際生效的區塊；寫回基本區塊時先說明哪些主題一起變（Harry 的決定）。
- 推導能從 token 檔讀出主題。

**Non-Goals:**

- `var()` 預設值與 `--proto-*` 別名（R5）、Storybook 11 驗證（R6）。
- 在主題區塊新增宣告；掛在祖先上的主題、`@media` 主題、屬性選擇器。
- 主題區塊的寫入不改元件規格、不做配對提示。

## Decisions

### 主題是 scope 元素本身的複合選擇器

`tokens.themes` 的每一項是 `{ name, selector }`。選擇器的檢查樣式 `^(?:[a-zA-Z][a-zA-Z0-9-]*|:root)?(?:[.#][A-Za-z_-][\w-]*)+$`：和 scope 一樣是複合選擇器（postcss、`findRootDeclaration` 的 prelude、CSSOM 的 `selectorText` 三處字串一致），但至少要有一個 class 或 id，可以 `:root` 開頭（`:root.dark`）。「作用中」的定義是 scope 元素 `matches(selector)`：主題 class 和 scope class 掛在同一個元素上，正是 3d-storybook 的寫法；掛在祖先上的主題（`.dark .sv-theme`）不是複合選擇器，不接受。名稱 `^[a-z][a-z0-9-]{0,31}$`，用在草稿 id 與 API 的 `theme` 欄位。

### 索引：基本規則之後每個主題最多一條規則

每個 token 檔要有一條 scope 規則，之後每個設定的主題最多一條規則；主題規則排在基本規則前面也算問題，因為選擇器特定度相同的主題（例如 scope `:root`、主題 `html.dark` 以外的寫法）只有排在後面才蓋得過基本規則，與其依特定度分情況，不如一律要求順序。沒有設定主題時，問題文字維持 1.13.0 的「must contain exactly one top-level <scope> rule」，R2、R4 的測試不用改；有主題時換成提到 `tokens.themes` 的文字。主題規則裡前綴的自訂屬性記在 token 的 `themes: [{ theme, line, rawValue, declaredValue, shape, alias, duplicate }]`，不是 `duplicate`；同一主題宣告兩次只把那一筆主題宣告標成 duplicate。只在主題規則裡有的 token 記成 `themeOnly: true`，基本的 `declaredValue`、`alias` 是 null，`resolution` 是 `undefined`（因此不會被當成換 token 的目標）。

### 鏈在頁面上照實際生效的區塊走

`TokenResolver.chain` 改成逐環走：每一環先用 `effectiveFrom` 找出在 scope 元素上生效的宣告，它的選擇器是 scope 就屬於基本區塊，是某個主題的選擇器就屬於那個主題（同時要求樣式表是 token 入口、宣告在 scope 元素上），都不是才是 overridden；下一環取「那個區塊的宣告」的別名，被 overridden 時照舊沿基本別名走。這樣不用另外決定兩個主題同時作用時誰優先：瀏覽器的層疊已經決定了。`ChainLink` 多一個 `theme`（基本區塊是 null），`line` 是那個區塊的宣告的行。

### 寫入目標跟著那一環的區塊

`buildScopes` 的 component token 與 system token 範圍用「鏈上那一環的區塊」的宣告：`target.theme`、`fromToken`、`before`、`line` 都取那筆宣告；system token 是 component token 那一環的別名所指的 token。`RowScope` 多一個 `block: { theme, active, alsoChanges }`：`theme` 是寫入的區塊，`active` 是作用中的主題名稱，`alsoChanges` 是寫基本區塊時沒有覆寫這個 token 的主題。面板在範圍選單下方顯示一句：寫主題區塊時「只有 dark 會變」；寫基本區塊而有作用中主題時「dark 沒有覆寫這個 token：改動寫回基本區塊，基本、dark 都會變」；沒有作用中主題時列出 `alsoChanges`，空的就說「每個主題都覆寫了它，只有基本的樣子會變」。這句在挑 token 之前就看得到，滿足「套用前提示」。

### API 與草稿帶主題

`rebind-token` 操作多一個選用的 `theme`。伺服器用該主題的宣告做所有檢查（tier、單一別名、重複、`stale-before`），用主題的選擇器找宣告寫入；沒有這個主題或主題沒有宣告這個 token 是 `locator-mismatch`；沒寫 `theme` 而 token 只在主題裡有，也是 `locator-mismatch`。結果、日誌摘要、驗證的 `expect.tokens` 都帶 `theme`；反向還原用同一個區塊的別名。草稿 id 是 `token:<名稱>@<主題>`（基本區塊維持 `token:<名稱>`，舊草稿不受影響）。主題區塊的結果不送進元件規格的改寫與配對提示。

### AI 結果按區塊比對

`scope-gate.mjs` 的 `customProperties` 改用「頂層規則選擇器＋名稱」當鍵，`token-set-changed` 比的是這組鍵，`closedTierChanges` 從鍵取出名稱判斷層。這樣基本區塊裡被主題蓋過的宣告被改了也看得到（原本同名的後者會蓋掉前者）。

### 推導從頂層規則讀主題

token 檔第一條頂層規則是 scope（或 `:root`）、之後每一條都是「scope 選擇器開頭再加 class／id」的複合選擇器時，草稿寫出 `tokens.themes`。名稱取多出的最後一個 class：以 scope 的 class 加 `--` 開頭就去掉（`sv-theme--dark` → `dark`），轉成小寫、不合法的字元換成連字號，重複時加 `-2`。三層同檔候選與 `sharedScope` 都改成看第一條規則。之後有不符合的規則時不寫 `tokens.themes`，留一則說明。

## Implementation Contract

- **行為**：綁定加上 `tokens.themes` 後，3d-storybook 這類「基本區塊＋主題區塊」的 token 檔建得出索引、可以編輯；選取元素時面板的元素資訊列顯示「主題：dark」或「主題：基本」；深色時換一個深色有覆寫的 token 只改深色區塊那一行，換一個深色沒有覆寫的 token 寫回基本區塊，範圍選單下方先說明哪些主題會一起變。沒有 `tokens.themes` 的綁定與 1.13.0 完全相同。
- **介面**：綁定 `tokens.themes: Array<{ name: string; selector: string }>`；索引 `tokens.themes`（同樣的陣列，沒有時是空陣列）、`TokenItem.themes: Array<{ theme; line; declaredValue; shape; alias; duplicate }>`、`TokenItem.themeOnly: boolean`；`ChainLink.theme: string | null`；`ElementTrace.theme: { active: string[] } | null`（沒有主題設定或不在 scope 裡時是 null）；`RowScope.block?: { theme: string | null; active: string[]; alsoChanges: string[] }`；`ScopeTarget`／`DraftOp` 的 `rebind-token` 多選用 `theme`；API `rebind-token` 多選用 `theme`；訊息鍵 `header.theme`、`header.themeBase`、`reach.block.theme`、`reach.block.baseActive`、`reach.block.base`、`reach.block.baseOnly`、`chain.theme`。
- **失敗**：設定錯誤是 `config-invalid` 並附上 spec 列出的文字；索引問題停用 token 編輯並列出；API 的未知主題、主題沒有這個宣告、只在主題裡有的 token 寫基本區塊，都是 `locator-mismatch`；主題宣告的值和 `before` 不同是 `stale-before`。
- **驗收**：新的 `test_token_themes.test.mjs`（設定、索引、API 寫入與還原、反向還原、驗證期待值帶主題）；`test_agent_scope_gate` 新案例；`test_derive_binding` 新案例；全套只剩既有的 `test_patcher` 失敗；`tsc` 錯誤數維持 84；瀏覽器在 3d-storybook 複本上：深色時寫深色區塊、寫回基本區塊的提示、淺色時寫基本區塊、還原逐位元組。
- **範圍**：包含上面列的伺服器、檢視器、面板、推導、文件；不含 R5、R6、元件規格與配對的主題版本、`localSettled` 的既有問題。

## Risks / Trade-offs

- 同一個 token 在基本區塊與主題區塊都有時，`TokenItem` 的基本欄位仍是基本區塊的值：舊的程式（例如色票的 `resolvedValue`、配對提示）看到的是基本的樣子。色票本來就用頁面上的即時值，所以畫面正確；配對提示在主題區塊不出現，記在 Non-Goals。
- 主題規則必須排在基本規則後面是比瀏覽器更嚴的限制；專案若把主題寫在前面，會看到問題而不是錯誤的寫入。
- 「作用中」用 `matches` 判斷，頁面切換主題時要重新選取元素（每次選取都會重新追蹤），面板不會自己更新。
