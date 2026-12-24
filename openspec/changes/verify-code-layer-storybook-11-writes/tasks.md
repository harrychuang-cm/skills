## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-storybook-11` 從 `feat/code-layer-token-aliases`（`0c2f297`，模板 1.15.0）開出；沿用 R5 結束時的全套結果當基準（306 項、302 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 安裝器與預覽頁

- [x] 2.1 The installer SHALL report no version warning for Storybook 10.x and 11.x：依設計「10 與 11 都不警告，代碼只留一個」，`scripts/lib/plan.mjs` 的 `platformIssues` 對主版本 10 與 11 不提出版本問題，其他主版本與讀不到版本提出 `storybook-version-unverified`（訊息寫 10.x 與 11.x），移除 `storybook-version-partly-verified`；`test/installer_helpers.mjs` 的問題代碼整理不再濾掉已移除的代碼。驗證：`test/test_installer.test.mjs` 的版本測試改成「version issues」Example 表四列（`10.1.4`、`11.0.5` 沒有問題；`12.0.0` 與讀不到是 `storybook-version-unverified`），先失敗再通過；其他安裝測試照舊通過。
- [x] 2.2 A change staged again after an apply SHALL be previewed：依設計「暫停預覽記住是哪一次暫存」，`runtime/livePreview.ts` 的 `localSettled` 改成 id 對 `createdAt` 的對照，`settleLocal` 記下當時同 id 修改的建立時間（找不到記 `null`），`effectiveDrafts` 只扣掉建立時間相同的修改，`unsettleLocal` 照舊整筆拿掉。先在 `test/run_combined_browser.mjs` 加 B21（新的預覽頁裡對 `ELEMENT` 的 comp token 暫存、套用、還原，同一個預覽頁再暫存同一個修改：變更清單是預覽中、元素畫成 `TO_RGB`，最後移除修改、token 檔不變），在模板 1.15.0 的 3d-storybook 複本上跑，看到 B21 失敗（再暫存的修改沒有狀態或不是預覽中）；修正後在同一個複本同步模板再跑，B21 通過。驗證：上述先失敗後通過的紀錄；複本裡 `tsc -p .storybook/code-layer/tsconfig.json --noEmit` 錯誤數維持 84。

## 3. 版本與 Storybook 11.0.5 實測

- [x] 3.1 [after: 2.1, 2.2] 版本 1.16.0：`template/code-layer/package.json` 改成 1.16.0，`build_template_manifest.mjs --record-release` 後 `--check` 通過；`test/test_installer_update.test.mjs` 的升級案例改成 1.15.0 → 1.16.0（列出這次改到的模板檔）。驗證：全套測試與基準相比失敗仍只有 `test_patcher` real files。
- [x] 3.2 [after: 3.1, 3.3] CSS writes SHALL be verified on Storybook 11.0.5：依設計「驗證放在 combined 腳本，選用、以環境變數開啟」，`test/run_combined_browser.mjs` 新增 B18（`CODE_LAYER_COMBINED_LITERAL`：寫死的顏色換成 `TO`，只改那一行、套用結果 verified、還原逐位元組）、B19 與 B20（`CODE_LAYER_COMBINED_FLEX`：`justify-content` 換成另一個關鍵字、新增 `align-items`，各自只改或只加一行、verified、還原逐位元組）、B22（comp token 套用後在 token 檔尾端手動加一行註解，面板的還原被拒為 `undo-conflict` 並提供反向還原，反向還原後 token 檔等於原檔加上那行註解；最後拿掉註解）；`CODE_LAYER_COMBINED_EDITS_FILE` 指定 B18–B20 的樣式表；B9、B11、B14 換預覽頁的註解改成「讓檢查不依賴前一項」。在 3d-storybook 的複本（scratchpad，`node_modules` 用連結，Storybook 11.0.5，自己的 port 6029）照 R5 的準備，再加 `src/site/code-layer-demo/edits.css`（`.lw-literal { color: #2a2420; }`、多行的 `.lw-row { display: flex; justify-content: center; }`）與首頁開場區塊裡對應的兩個元素，`install --update` 到 1.16.0 後跑 B1–B22。結束後停掉自己開的 Storybook、刪除複本。驗證：B1–B22 全數通過，複本檔案雜湊與開始時相同，讀值與結果記在 `verification-notes.md`。
- [x] 3.3 [after: 3.1] Verification SHALL read flow-start and flow-end as flex-start and flex-end（R6 驗證時發現，Chrome 159）：依設計「驗證把 flow-start／flow-end 當成 flex-start／flex-end」，`shared/layout.mjs` 新增 `sameKeyword`、`shared/layout.d.mts` 補型別，`runtime/verify.ts` 的 `sameValue` 在字串不相等時用它比；`test/run_combined_browser.mjs` 讀版面計算值時同樣把兩種寫法視為相同。版本仍是 1.16.0：重建清單，`test_installer_update` 的 1.15.0 → 1.16.0 案例補上這三個檔。驗證：`test/test_layout.test.mjs` 的「keyword serializations」Example 表先失敗再通過；`tsc` 錯誤數維持 84；`build_template_manifest.mjs --check` 通過；全套失敗仍只有 `test_patcher` real files。

## 4. 文件

- [x] 4.1 [after: 3.2] 文件改寫 Storybook 版本需求：`storybook-code-layer/SKILL.md`（需求一節改成 Storybook 10 或 11、寫入在 11.0.5 驗證過；問題代碼清單拿掉 `storybook-version-partly-verified`、加上 `storybook-version-unverified` 的說明）、`storybook-code-layer/README.md`（需求、1.15.0 → 1.16.0 升級說明、瀏覽器腳本的新環境變數）、`docs/code-layer-guide.html`（1.16.0 更新紀錄、`GUIDE_VERSION`）；使用說明 artifact 換成新的擷取。驗證：三份文件都不再出現 `storybook-version-partly-verified`（`grep` 為 0），都寫出 Storybook 11.0.5 的寫入已驗證；artifact 的 `GUIDE_VERSION` 是 1.16.0。
