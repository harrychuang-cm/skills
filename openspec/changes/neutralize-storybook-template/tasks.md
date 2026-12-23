## 1. 移除與中性化

- [x] 1.1 實作 spec「Neutral template content」的文件部分：依 design「移除清單」刪除設計文件、元件規格、產生的文件頁、簡報、審查狀態檔與圖示，新增 `example-card` 規格，範本內的說明文字不再指向已刪除的檔案。驗證：新增的 `node --test design-system-to-storybook/scripts/test_template_content.test.mjs` 在刪除前失敗、刪除後通過文件相關項目。
- [x] 1.2 [after: 1.1] 實作 design「重新定義一組中性 token，而不是逐條刪除」「主色用中性黑白」與 spec「Template references resolve」：三個 token 檔、範本樣式、範例卡片、範例原型與基礎指南只使用中性 token，且引用的 token 都有宣告。驗證：同一測試檔；`npm run check:tokens`、`npm run typecheck`；深淺主題截圖人工核對。
- [x] 1.3 實作 design「Inspector 的 token 改名，不留別名」與 spec「Neutral Inspector token names」：兩份 Inspector 副本同步改名並帶後備色。驗證：兩份副本逐位元組相同；`storybook-product-prototype` 的 Inspector 測試通過。
- [x] 1.4 測試資料與範例文字中性化：addon、importer 的測試資料與 README 範例，以及 skill 參考文件的 `cm-` 前綴範例改為中性名稱，不改程式與版本。驗證：importer 的 `verify-pure-functions.cjs`、addon 的 `run-visual-comment-store-test.mjs` 與 `check_figma_export_addon_mirrors.mjs` 通過。

## 2. 安裝與檢查

- [x] 2.1 [after: 1.1] 實作 spec「Template development records stay out of installs」與「Template checks need no extra tools」：安裝結果沒有 `openspec/`，`check:storybook-catalog` 不需要 `rg`。驗證：同一測試檔實際安裝到暫存資料夾後檢查；在沒有 `rg` 的環境執行 `npm run check` 通過。
- [x] 2.2 [after: 2.1] 實作 design「新專案必須能安裝並通過檢查」與 spec「New project passes its own checks」「Light theme takes effect」：鎖定檔對上附帶的 addon 版本、`check:figma-plugin` 檢查附帶的 importer、初始化設定欄位齊全、淺色主題生效。驗證：同一測試檔；安裝到暫存資料夾後 `npm install` 與 `npm run check` 通過；淺色主題截圖。
- [x] 2.3 [after: 1.2, 1.3, 1.4, 2.1, 2.2] 實作 design「以測試擋住再次夾帶」「連線標籤的文字在兩種主題都要看得清楚」並做完整驗證：安裝到暫存資料夾、初始化不同前綴後，`npm run check` 與 `npm run storybook:build` 通過，頁面清單與變更前相同。驗證：上述指令輸出與深淺主題截圖。
