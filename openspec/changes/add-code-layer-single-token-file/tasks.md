## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-single-token-file` 從 main（`e2d5345`，模板 1.11.0）開出；跑 Code Layer 全部測試記下基準（預期 276 項、272 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 伺服器

- [x] 2.1 A binding SHALL accept one token file for all tiers：依設計「綁定寫法：tier 不寫 source 就代表在入口檔裡」，`server/config.mjs` 接受每層都不寫 `source` 的 `tokens.tiers`，正規化成每層的 `source`／`mirror` 等於入口的，並記 `config.tokens.layout`；混合寫法與「tier 有 mirror 沒 source」拒絕。驗證：新測試 `storybook-code-layer/test/test_single_token_file.test.mjs` 的「tier shapes」Example 表五列先失敗再通過。
- [x] 2.2 [after: 2.1] Tiers in one file SHALL be told apart by name prefix：依設計「建索引：single-file 時用名稱前綴決定層」，`server/token-index.mjs` 在 single-file 時只解析入口檔一次、依前綴分層、沒有層前綴的記 `token-without-tier`，`files` 與 `entry` 照設計的形狀。驗證：`test_single_token_file` 的「tier by prefix」Example 表與「A second top-level rule」情境通過。
- [x] 2.3 [after: 2.2] Writes to one file SHALL keep each tier's writability：依設計「逐層列檔的地方去重」，`server/transaction.mjs` 的寫入集合、鏡像清單、`buildCandidateTree`、`syncMirror` 以路徑去重。驗證：`test_single_token_file` 的「which re-binds are accepted」Example 表四列與「Two tiers in one batch」（寫一次、鏡像相同、還原逐位元組回復）通過；`test_transaction`、`test_write_routes` 不變而通過。
- [x] 2.4 [after: 2.1] The AI scope gate SHALL keep closed tiers of one file unchanged：依設計「AI 範圍關卡逐層比對宣告」，`server/agent/scope-gate.mjs` 的 `allowedSet` 以路徑去重，`judgeWorkCopy` 在 single-file 時對值改變、層不可寫的宣告記 `tier-not-writable`。驗證：`storybook-code-layer/test/test_agent_scope_gate.test.mjs` 新增「gate decisions」Example 表四列的案例，先失敗再通過；既有案例不變而通過。

## 3. 推導

- [x] 3.1 [after: 2.2] The token file SHALL work when a component module imports it（推導部分）：依設計「推導：找三層同檔的 token 檔」，`storybook-code-layer/scripts/derive_binding.mjs` 新增 `findSingleFiles`，草稿的 tiers 不寫 `source`，證據列出匯入它的模組。驗證：`storybook-code-layer/test/test_derive_binding.test.mjs` 新增「The proposal for a single file」情境（`src/tokens/all.css` 由 `src/pages/Landing.tsx` 匯入），草稿通過 `resolveConfig`；既有推導案例不變而通過。

## 4. 版本

- [x] 4.1 [after: 2.3, 2.4, 3.1] 版本 1.12.0：`template/code-layer/package.json` 改成 1.12.0，`node storybook-code-layer/scripts/build_template_manifest.mjs --record-release` 後 `--check` 是 current；`storybook-code-layer/test/test_installer_update.test.mjs` 的升級案例改成 1.11.0 → 1.12.0（列出這次改到的模板檔）。驗證：全套測試與基準相比只多新測試，失敗仍只有 `test_patcher` real files；在 3d-storybook 的複本裡 `tsc -p .storybook/code-layer/tsconfig.json --noEmit` 錯誤數與 1.11.0 相同。

## 5. 瀏覽器實測

- [x] 5.1 [after: 4.1] The token file SHALL work when a component module imports it（瀏覽器部分）：在 3d-storybook 的複本（scratchpad，`node_modules` 用連結）`install --update` 到 1.12.0，加一個三層同檔、只有一個 `:root` 的 token 檔，由 `src/site/Landing.tsx` 匯入（不經 preview），一個元件樣式表以 `var(--…)` 引用 comp token；綁定的 tiers 不寫 `source`，加 `tokens`、`components`、`checks: []`，保留 `scene` 與 `agent`。自己在另一個 port 開 Storybook，用 `storybook-code-layer/test/run_combined_browser.mjs`（`CODE_LAYER_COMBINED_TOKEN_FILE` 指向單檔）跑完全部檢查；另外在一則沒有匯入它的 story 確認 token 換綁會說樣式表沒有載入。結束後停掉自己的 Storybook、刪除複本。驗證：讀值與結果記在 `verification-notes.md`。

## 6. 文件

- [x] 6.1 [after: 4.1] 文件說明三層同檔：`storybook-code-layer/SKILL.md`（需求、推導的 `tokens.entry` 說明、輸出的診斷）、`storybook-code-layer/README.md`（需求、綁定寫法、1.11.0 → 1.12.0 升級說明、已知限制）、`docs/code-layer-guide.html`（常見問題、1.12.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都說明 tier 不寫 `source` 的寫法與 ref 層仍不可寫，artifact 的 `GUIDE_VERSION` 是 1.12.0。
