# 驗證紀錄：add-code-layer-version-line

日期：2026-12-21。分支 `feat/code-layer-version-footer`，從 main `c866f8e`（模板 1.8.0）開出。

## 自動測試

| 指令 | 結果 |
| --- | --- |
| `node --test storybook-code-layer/test/test_session_version.test.mjs`（模組還不存在時） | 失敗：`ERR_MODULE_NOT_FOUND manager/session.ts`，符合預期 |
| 同上（加入 `manager/session.ts` 後） | 3/3 通過；規格 Example 表的五列都在第一個測試裡 |
| `CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test storybook-code-layer/test/test_i18n.test.mjs` | 通過（兩份訊息目錄的鍵與佔位符一致） |
| `CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` | 260 項：256 通過、3 略過、1 失敗。失敗的是既有的 `test_patcher` real files，與基準（257 項、253 通過）相同；多出的 3 項是新測試 |
| `node storybook-code-layer/scripts/build_template_manifest.mjs --check` | current（126 個檔）；1.9.0 已記入 KNOWN_MANIFESTS.json |
| `spectra validate add-code-layer-version-line` | valid |

`test_installer_update` 的升級案例改成 1.8.0 → 1.9.0：更新 6 個改過的檔（`manager/Inspector.tsx`、`manager/api.ts`、`manager/styles.ts`、`package.json`、兩份訊息目錄），新增 `manager/session.ts`，綁定不變；使用者改過的檔會擋下更新。

## 型別檢查

在 3d-storybook 的複本裡用專案自己的 TypeScript 跑 `tsc -p .storybook/code-layer/tsconfig.json --noEmit`，與原本 1.8.0 的安裝比對：1.8.0 有 83 個錯誤，1.9.0 有 84 個。多出的一個是 `styles.ts` 新樣式的 `theme` 被當成 any，和原本 68 個同類錯誤一樣，原因是 Storybook 11 的型別裡找不到 `styled`。`session.ts` 與 `api.ts` 沒有錯誤。

## 實際畫面（任務 4.1）

試驗場 80sJP-Fable 停在 1.5.0，升到 1.9.0 會一次帶進 1.6–1.8 的改動，所以改用 3d-storybook 的複本（放在 scratchpad，`node_modules` 用符號連結；綁定的 `stateDir` 是相對路徑，所以複本有自己的狀態資料夾）。原本的 3d-storybook 與使用者開在 6007 的 Storybook 都沒有動。Chrome 擴充功能沒有連上，改用 `storybook-code-layer/test/cdp.mjs` 開無頭 Chrome。

1. 複本跑 `install --update`：1.8.0 → 1.9.0，寫入的正好是上面 7 個檔與收據。
2. 自己在 6017 啟動 Storybook，開 `library-website--page` 並打開工具：

| 檢查 | 結果 |
| --- | --- |
| 展開時 | 最後一個子元素是 `Code Layer 1.9.0`（`data-code-layer-version="1.9.0"`），11px，顏色 `rgb(149, 153, 157)`（主題的 muted），上框線 1px；`GET /session` 的 version 也是 1.9.0 |
| 收合 | 版本行不存在；再展開又出現 |
| 切到繁中 | 文字仍是 `Code Layer 1.9.0`，提示換成「這個頁面執行的 Code Layer 版本」；切回英文提示是 “The Code Layer version this page is running” |

3. 伺服器換版：頁面開著時停掉自己的 Storybook，把複本的 `package.json` 改成 9.9.9、在 `manager/session.ts` 加一行註解（讓管理端程式碼的指紋改變），再重新啟動。頁面上預先放的 `window.__marker` 不見了：Storybook 11 在伺服器重啟後會自己重新載入頁面，所以版本行直接是新版本（9.9.8／9.9.9），也沒有「需要重新整理」的提示。這是對的，因為頁面跑的已經是新程式。「保留載入時的版本並提示重新整理」只在頁面沒有重新載入時發生，這條路徑由 `test_session_version` 驗證。文件的說法也依此修正：「頁面通常會自己重新整理；沒有重新整理時才保留原本的版本並提示」。
4. 結束時停掉自己啟動的 Storybook（只停自己的 PID），刪除複本；原本專案的 `node_modules` 完好，6007 的 Storybook 還在。

截圖（scratchpad，會被清掉）：展開（英文、繁中）、收合、說明頁模擬器。

## 文件（任務 5.1）

- `storybook-code-layer/SKILL.md`：安裝後驗證第 4 步多一句「檢視器最後一行是 `Code Layer <version>`，等於 `INSTALL_RECEIPT.json` 的 version」。
- `storybook-code-layer/README.md`：〈更新與移除〉與〈使用〉各一條。
- `docs/code-layer-guide.html`：`GUIDE_VERSION` 1.9.0、`GUIDE_UPDATED` 2026-12-21、1.9.0 更新紀錄、常見問題「怎麼知道專案裝的是哪一版？」、模擬檢視器底部的版本行（`L.zh`／`L.en` 加 `versionTitle`，與 `shared/messages.*.ts` 一致）。無頭 Chrome 開啟：模擬器底部是 `Code Layer 1.9.0`，沒有 JavaScript 錯誤。
- 使用說明 artifact：原本停在 1.5.0（version `1796087227-5d93`，開頭的頁面框、`GUIDE_VERSION` 的行號與結尾都和 c30f2dd 的擷取一致，沒有另外的修改），這次整份換成 1.9.0 的擷取，所以 1.6–1.8 的說明也一起補上。更新後的版本 `1797832857-abfd`，第 968 行是 `GUIDE_VERSION = "1.9.0"`。

## 沒有驗證到的

- 沒有在 Storybook 10 的專案上實際看版本行（樣式只用 Storybook 主題的既有欄位）。
- `/spectra-verify` 與 `/spectra-review` 還沒跑，change 也還沒封存。
