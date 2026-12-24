## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-token-aliases` 從 `feat/code-layer-token-themes`（`1219e0e`，模板 1.14.0）開出；沿用 R3 5.1 之後的全套結果當基準（301 項、297 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 共用與伺服器

- [x] 2.1 A var() with a literal fallback SHALL be re-bindable（共用函式）：依設計「一個共用函式算 after 值」，`shared/value-refs.mjs` 新增 `literalFallbackOf` 與 `rebindVarValue`，`shared/value-refs.d.mts` 補型別。驗證：新測試 `storybook-code-layer/test/test_token_aliases.test.mjs` 的「fallback values」Example 表四列（含沒有空白的 `#6750a4`、沒有預設值、巢狀預設值）先失敗再通過。
- [x] 2.2 [after: 2.1] An alias rewrite SHALL be applied as a re-bind of the alias declaration（伺服器）與 A var() with a literal fallback SHALL be re-bindable（伺服器部分）：依設計「伺服器的兩個放寬」，`server/operations.mjs` 的 `rebind-declaration` 接受字面預設值、用 `rebindVarValue` 與新 token 的 `resolvedValue` 算期待值、`internal` 時可放回日誌的字面預設值、自訂屬性宣告不套用 `foreign-comp-token`；`server/transaction.mjs` 的結果與日誌帶 `fallback: { from, to }`，反向還原用它放回原本的預設值。驗證：`test_token_aliases` 的「An alias rewrite through the API」情境（只改那一行、還原逐位元組、反向還原放回原值）、「Another fallback in the request」（`after-value-mismatch`、檔案不變）、巢狀預設值是 `unsupported-value-shape`、規則屬性引用別的元件 comp token 仍是 `foreign-comp-token`，先失敗再通過；`test_transaction`、`test_write_routes`、`test_governance` 不變而通過。

## 3. 檢視器與面板

- [x] 3.1 [after: 2.1] An alias SHALL be followed to its token、The alias scope SHALL rewrite the alias definition and say what it reaches、Preview and verify of an alias rewrite SHALL use the alias declaration（檢視器）：依設計「別名在檢視器裡判斷，寫入沿用換宣告」與「別名列的範圍」，`runtime/tokens.ts` 的 `EffectiveDecl` 帶規則序號、新增 `aliasOf`；`runtime/tracer.ts` 的 `buildRow` 認得字面預設值、別名列的 token 與鏈（第一環 `alias`）、`alias` 範圍與影響、拿掉 `declaration` 範圍、`alias-of-alias`／`alias-not-indexed`；`runtime/livePreview.ts` 用 `rebindVarValue` 與新 token 的 `resolvedValue`；`shared/protocol.ts` 的 `ScopeId`、`RowScope`、`ChainLink` 加上欄位。驗證：3d-storybook 複本裡 `tsc -p .storybook/code-layer/tsconfig.json --noEmit` 的錯誤數維持 84；行為由 4.1 的瀏覽器實測驗證。
- [x] 3.2 [after: 3.1] 面板顯示別名與預設值：`manager/drafts.ts` 與 `manager/apply.ts` 用 `rebindVarValue` 算 after 值；`manager/components/RowPopover.tsx` 在範圍選單下方顯示別名的影響說明與「預設值會換成所選 token 的值」；`shared/messages.en.ts`、`shared/messages.zh-Hant.ts`、`shared/labels.ts` 加上 `alias` 範圍、鏈的 `alias` 狀態、兩個唯讀原因與說明文字。驗證：`tsc` 錯誤數維持 84；`test_i18n` 通過（兩份訊息的鍵一致）；畫面由 4.1 驗證。

## 4. 版本與瀏覽器實測

- [x] 4.1 [after: 2.2, 3.2] 版本 1.15.0：`template/code-layer/package.json` 改成 1.15.0，`build_template_manifest.mjs --record-release` 後 `--check` 是 current；`storybook-code-layer/test/test_installer_update.test.mjs` 的升級案例改成 1.14.0 → 1.15.0（列出這次改到的模板檔）；全套測試與基準相比只多新測試，失敗仍只有 `test_patcher` real files。瀏覽器：在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）照 R3 的準備，再加一個元件樣式表 `alias.css`：`.lw-alias-host { --demo-accent: var(--lw-sys-color-on-surface-variant, #6b5f58); }`、`.lw-note { color: var(--demo-accent); }`，首頁開場區塊掛 `lw-alias-host`、區塊裡兩個元素用 `lw-note`；`storybook-code-layer/test/run_combined_browser.mjs` 新增選用的別名檢查：別名列的 token 與鏈第一環、範圍（`alias` 預設、沒有 `declaration`）、別名說明（2 處、每個主題）與預設值說明；改寫別名為 `--lw-sys-color-primary` 只改那一行而且預設值變成 `#3d6fb4`、元素變色、還原逐位元組；深色時經過別名選「全域 system token」只改深色區塊那一行、還原逐位元組；R3 的 B1–B13 照舊通過。自己在另一個 port 開 Storybook，結束後停掉、刪除複本。驗證：全部通過，讀值與結果記在 `verification-notes.md`。

## 5. 文件

- [x] 5.1 [after: 4.1] 文件說明別名與預設值：`storybook-code-layer/SKILL.md`（需求、行為、限制）、`storybook-code-layer/README.md`（需求、別名與預設值的說明、1.14.0 → 1.15.0 升級說明、已知限制）、`docs/code-layer-guide.html`（常見問題、1.15.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都寫出別名的條件、別名範圍與影響、預設值換成新 token 的值、多層別名唯讀，artifact 的 `GUIDE_VERSION` 是 1.15.0。
