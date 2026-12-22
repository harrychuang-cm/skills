## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-token-scope` 從 `feat/code-layer-single-token-file`（`47caf0a`，模板 1.12.0）開出；跑 Code Layer 全部測試記下基準（預期 286 項、282 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 伺服器

- [x] 2.1 A binding SHALL accept a token scope selector：依設計「scope 只接受複合選擇器，以字串比對」，`server/config.mjs` 接受選用的 `tokens.scope`、預設 `:root`、不合法的拒絕並寫出規格的訊息。驗證：新測試 `storybook-code-layer/test/test_token_scope.test.mjs` 的「scope values」Example 表七列先失敗再通過；`test_index` 的綁定測試只多 `scope: ":root"` 而通過。
- [x] 2.2 [after: 2.1] Token files SHALL be indexed from their scope rule：依設計「每個 token 檔仍然只有一個頂層規則，選擇器就是 scope」，`server/token-index.mjs` 的單一規則檢查、`inRoot` 與唯讀來源的根宣告跟著 scope；`server/index-builder.mjs` 把 `tokens.scope` 帶進 `GET /index`，`shared/protocol.ts` 的 `IndexJson` 加上這個欄位。驗證：`test_token_scope` 的「index under a scope」Example 表三列，以及唯讀來源在 `:root` 與 scope 的宣告都算根宣告的案例，先失敗再通過。
- [x] 2.3 [after: 2.2] A re-bind SHALL rewrite the declaration in the scope rule：`server/operations.mjs` 的 `findTokenDecl` 與 `shared/value-refs.mjs` 的 `findRootDeclaration`（第三個參數，預設 `:root`）找 scope 規則。驗證：`test_token_scope` 的「Re-bind under a scope」情境（只改一行、還原逐位元組回復），以及 `findRootDeclaration` 帶 scope 時找到、不帶時找不到 `.sv-theme` 裡的宣告，先失敗再通過；`test_single_token_file`、`test_transaction`、`test_write_routes` 不變而通過。

## 3. 檢視器

- [x] 3.1 [after: 2.2] The inspector SHALL resolve tokens at the nearest scope element、Live preview and verification SHALL use the scope：依設計「檢視器在『最近的 scope 元素』上讀 token」，`runtime/tokens.ts` 新增 `scopeElementOf`、`chain(name, element)` 與 `scopedOverride` 跟著 scope 元素、快取以元素為鍵；`runtime/tracer.ts` 的 `chain` 呼叫與 `editTarget`、`runtime/livePreview.ts` 的 `locate` 與 CSSOM 過濾、`runtime/verify.ts` 的 `expectedFromTokens`、`runtime/index.ts` 的 `emitTokenValues`（選取改變時重送）都用 scope。驗證：在 3d-storybook 複本裡 `tsc -p .storybook/code-layer/tsconfig.json --noEmit` 的錯誤數與 1.12.0 相同；行為由 5.1 的瀏覽器實測驗證。

## 4. 推導

- [x] 4.1 [after: 2.2] Derivation SHALL propose a scope found in the token files：依設計「推導從頂層規則讀出 scope」，`storybook-code-layer/scripts/derive_binding.mjs` 的三層同檔候選接受合法 scope 的單一頂層規則，草稿在所有 token 檔共用一個非 `:root` 的選擇器時寫出 `tokens.scope` 並附證據。驗證：`storybook-code-layer/test/test_derive_binding.test.mjs` 新增「A scoped single file」情境，草稿通過 `resolveConfig`；既有推導案例不變而通過。

## 5. 版本與瀏覽器實測

- [x] 5.1 [after: 2.3, 3.1, 4.1] 版本 1.13.0：`template/code-layer/package.json` 改成 1.13.0，`build_template_manifest.mjs --record-release` 後 `--check` 是 current；`storybook-code-layer/test/test_installer_update.test.mjs` 的升級案例改成 1.12.0 → 1.13.0（列出這次改到的模板檔）；全套測試與基準相比只多新測試，失敗仍只有 `test_patcher` real files。瀏覽器：在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）`install --update` 到 1.13.0，先用 `:root` 的單檔 token（R4 的設定）跑 `storybook-code-layer/test/run_combined_browser.mjs` 當回歸，再把 token 檔改成 `.lw-theme { … }`、綁定加 `tokens.scope: ".lw-theme"`、首頁一個祖先元素掛 `lw-theme`，再跑一次；另外確認 `.lw-theme` 外的元素讀同一個 token 時顯示未定義。自己在另一個 port 開 Storybook，結束後停掉、刪除複本。驗證：兩次都全部通過，讀值與結果記在 `verification-notes.md`。

## 6. 文件

- [x] 6.1 [after: 5.1] 文件說明 `tokens.scope`：`storybook-code-layer/SKILL.md`（需求、推導、選用鍵）、`storybook-code-layer/README.md`（需求、選用鍵、1.12.0 → 1.13.0 升級說明、已知限制）、`docs/code-layer-guide.html`（常見問題、1.13.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都寫出 scope 的寫法、合法的選擇器、主題區塊要等下一版，artifact 的 `GUIDE_VERSION` 是 1.13.0。
