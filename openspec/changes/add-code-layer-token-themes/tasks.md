## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-token-themes` 從 `feat/code-layer-token-scope`（`9d9411f`，模板 1.13.0）開出；沿用 R2 5.1 之後的全套結果當基準（293 項、289 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 伺服器

- [x] 2.1 A binding SHALL accept theme blocks：依設計「主題是 scope 元素本身的複合選擇器」，`server/config.mjs` 接受選用的 `tokens.themes`，名稱、選擇器、數量、與 scope 相同、重複都照規格的訊息拒絕，輸出 `themes`（沒有時是空陣列）。驗證：新測試 `storybook-code-layer/test/test_token_themes.test.mjs` 的「theme values」Example 表八列先失敗再通過；`test_index` 的綁定測試只多 `themes: []` 而通過。
- [x] 2.2 [after: 2.1] Token files SHALL be indexed with their theme blocks：依設計「索引：基本規則之後每個主題最多一條規則」，`server/token-index.mjs` 接受設定好的主題規則、把主題宣告記在 token 的 `themes`、標出 `themeOnly`、忽略一般屬性，其他頂層規則照舊停用並寫出規格的問題文字；`server/index-builder.mjs` 把 `tokens.themes`、`themes`、`themeOnly` 帶進 `GET /index`，`shared/protocol.ts` 加上型別。驗證：`test_token_themes` 的「index with themes」Example 表四列先失敗再通過；`test_token_scope`、`test_single_token_file` 不變而通過。
- [x] 2.3 [after: 2.2] A re-bind SHALL write the block that sets the token（API 部分）與 Preview, verify and undo SHALL use the same block（伺服器部分）：依設計「API 與草稿帶主題」，`server/operations.mjs` 的 `rebind-token` 接受選用的 `theme`，用該主題的宣告檢查並寫入、只在主題裡有的 token 寫基本區塊時拒絕；`server/transaction.mjs` 的結果、日誌摘要、`expect.tokens` 帶 `theme`，反向還原用同一個區塊，元件規格的改寫跳過主題結果；`server/pairing.mjs` 跳過主題結果。驗證：`test_token_themes` 的「A theme block re-bind through the API」情境（只改深色那一行、還原逐位元組、`stale-before`、`locator-mismatch`）、反向還原與 `expect.tokens` 帶主題的案例先失敗再通過；`test_transaction`、`test_write_routes`、`test_governance` 不變而通過。
- [x] 2.4 [after: 2.2] The AI result check SHALL compare token declarations per block：依設計「AI 結果按區塊比對」，`server/agent/scope-gate.mjs` 的 `customProperties` 以「頂層規則選擇器＋名稱」為鍵。驗證：`storybook-code-layer/test/test_agent_scope_gate.test.mjs` 新增「A change hidden by a theme block」情境先失敗再通過，既有案例不變而通過。

## 3. 檢視器與面板

- [x] 3.1 [after: 2.2] The inspector SHALL name the active theme and follow the blocks that are in effect、A re-bind SHALL write the block that sets the token（範圍部分）、Preview, verify and undo SHALL use the same block（預覽部分）：依設計「鏈在頁面上照實際生效的區塊走」「寫入目標跟著那一環的區塊」，`runtime/tokens.ts` 的 `chain` 逐環照生效的區塊走並帶 `theme`、新增作用中主題的判斷；`runtime/tracer.ts` 的範圍用那一環的宣告、帶 `block`、`editTarget` 找主題規則、追蹤結果帶 `theme`；`runtime/livePreview.ts` 與 `runtime/verify.ts` 用區塊的選擇器；`shared/protocol.ts` 的 `ChainLink`、`ScopeTarget`、`DraftOp`、`RowScope`、`ElementTrace` 與草稿 id 帶主題。驗證：3d-storybook 複本裡 `tsc -p .storybook/code-layer/tsconfig.json --noEmit` 的錯誤數維持 84；行為由 5.1 的瀏覽器實測驗證。
- [x] 3.2 [after: 3.1] 面板顯示主題與寫入區塊：`manager/drafts.ts` 的草稿帶 `theme`，`manager/apply.ts` 的批次帶 `theme` 並用該區塊的宣告值；`manager/Inspector.tsx` 的元素資訊列顯示「主題：…」；`manager/components/RowPopover.tsx` 在範圍選單下方顯示寫入區塊的說明、開發者資訊的鏈標出區塊；`shared/messages.en.ts` 與 `shared/messages.zh-Hant.ts` 加上設計列出的訊息鍵。驗證：`tsc` 錯誤數維持 84；`test_i18n` 通過（兩份訊息的鍵一致）；畫面由 5.1 驗證。

## 4. 推導

- [x] 4.1 [after: 2.2] Derivation SHALL propose theme blocks：依設計「推導從頂層規則讀主題」，`storybook-code-layer/scripts/derive_binding.mjs` 的三層同檔候選、`sharedScope` 看第一條頂層規則，之後的主題規則寫成 `tokens.themes` 並附證據，不符合的留說明。驗證：`storybook-code-layer/test/test_derive_binding.test.mjs` 新增「A file with dark and day blocks」情境（草稿通過 `resolveConfig`）與「不符合的規則只留說明」案例先失敗再通過；既有推導案例不變而通過。

## 5. 版本與瀏覽器實測

- [x] 5.1 [after: 2.3, 2.4, 3.2, 4.1] 版本 1.14.0：`template/code-layer/package.json` 改成 1.14.0，`build_template_manifest.mjs --record-release` 後 `--check` 是 current；`storybook-code-layer/test/test_installer_update.test.mjs` 的升級案例改成 1.13.0 → 1.14.0（列出這次改到的模板檔）；全套測試與基準相比只多新測試，失敗仍只有 `test_patcher` real files。瀏覽器：在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）`install --update` 到 1.14.0，用 R2 的 `.lw-theme` 單檔 token 加一個 `.lw-theme.lw-theme--dark` 區塊（覆寫一個 sys token），綁定加 `tokens.themes`；`storybook-code-layer/test/run_combined_browser.mjs` 新增選用的主題檢查：深色時面板顯示「Theme: dark」、換深色覆寫的 token 只改深色區塊那一行、換深色沒有覆寫的 token 寫回基本區塊而且範圍說明列出會一起變的主題、淺色時寫基本區塊、每次還原都逐位元組回復；R2 的 B1–B10 照舊通過。自己在另一個 port 開 Storybook，結束後停掉、刪除複本。驗證：全部通過，讀值與結果記在 `verification-notes.md`。

## 6. 文件

- [x] 6.1 [after: 5.1] 文件說明 `tokens.themes`：`storybook-code-layer/SKILL.md`（需求、推導、選用鍵）、`storybook-code-layer/README.md`（需求、選用鍵、推導範例、1.13.0 → 1.14.0 升級說明、已知限制）、`docs/code-layer-guide.html`（常見問題、1.14.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都寫出主題的寫法、寫進哪個區塊、寫回基本區塊的提示、`var()` 預設值要等下一版，artifact 的 `GUIDE_VERSION` 是 1.14.0。
