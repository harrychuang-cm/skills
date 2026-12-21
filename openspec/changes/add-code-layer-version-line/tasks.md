## 1. 基準

- [x] 1.1 基準：分支 `feat/code-layer-version-footer` 從 main（`c866f8e`，模板 1.8.0）開出；記下 `CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` 的結果（2026-12-21 合併時為 257 個、253 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。

## 2. 版本行（Version line at the bottom of the inspector）

- [x] 2.1 頁面要顯示的 session：新模組 `manager/session.ts` 匯出純函式 `renewedSession(previous, next)`，回傳 `{ session, outdated }`；管理端程式碼不同（兩邊都有 build 且不相等）時 `outdated` 為 true，且保留載入時的 `build` 與 `version`；其他情況保留既有的 build 規則（有舊 build 就沿用），`version` 取新的。`manager/api.ts` 的 `renewSession` 改用它，`reloadRequired` 的行為不變。驗證：新測試 `storybook-code-layer/test/test_session_version.test.mjs` 涵蓋規格 Example 表的五列，先失敗（模組不存在）再通過。
- [x] 2.2 [after: 2.1] Version line at the bottom of the inspector：檢視器展開時，變更列下方固定一行淡色 11px 文字「Code Layer <version>」（`data-code-layer-version`），不是按鈕；收合時、還沒有 session 時都不出現；提示文字用新訊息鍵 `inspector.versionTitle`（繁中「這個頁面執行的 Code Layer 版本」、英文「The Code Layer version this page is running」），行內文字用 `inspector.version`（兩種語言都是 `Code Layer {version}`）。樣式用 Storybook 主題的 `textMutedColor` 與 `appBorderColor`，不寫死顏色。驗證：`test_i18n` 通過（兩份目錄鍵與佔位符一致）；第 4 節的瀏覽器確認。

## 3. 版本 1.9.0

- [x] 3.1 [after: 2.2] `template/code-layer/package.json` 升為 1.9.0，跑 `node storybook-code-layer/scripts/build_template_manifest.mjs --record-release`；`test_installer_update` 的升級案例改成 1.8.0 → 1.9.0（CHANGED 列出這次改到的檔、ADDED 是 `manager/session.ts`）。驗證：`build_template_manifest.mjs --check` 回報 current；全部 Code Layer 測試只剩基準那一個失敗。

## 4. 實際畫面確認

- [x] 4.1 [after: 3.1] 在試驗場（80sJP-Fable/storybook）以 `install --update` 裝上 1.9.0，自己啟動 Storybook（不碰別人開的 Storybook），打開工具：展開時底部是「Code Layer 1.9.0」、收合後不見、切換語言後文字不變而提示換語言；結束後停掉自己啟動的 Storybook。驗證：瀏覽器截圖與 DOM 讀值，記在 `verification-notes.md`；無法操作瀏覽器時寫明原因並改用原始碼檢查。

## 5. 文件

- [x] 5.1 [after: 3.1] 文件說明版本行：`storybook-code-layer/SKILL.md` 安裝後驗證多一步「面板底部的版本等於收據版本」；`storybook-code-layer/README.md` 提到面板底部的版本；`docs/code-layer-guide.html` 的常見問題（怎麼確認版本）、面板示意加上底部版本行、1.9.0 更新紀錄、`GUIDE_VERSION`／`GUIDE_UPDATED`；使用說明 artifact 依記憶中的做法同步（`<!-- artifact:start -->` 到 `<!-- artifact:end -->`）。驗證：`grep` 三份文件都有 1.9.0 的說明；artifact 的版本與文件的版本相同。
