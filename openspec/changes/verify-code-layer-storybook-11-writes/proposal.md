## Why

需求文件 https://claude.ai/artifact/2oWm8BK3XXEaGJSqUy6F56 的 R6：3d-storybook 用的是 Storybook 11.0.5，但 Code Layer 寫入 token 只在 Storybook 10 驗證過，安裝與 `--check` 對 11 版一律提出 `storybook-version-partly-verified` 警告（選取與檢視已在 11 驗證，寫入沒有）。需求文件要求在 Storybook 11.0.5 跑完寫入、驗證、還原，然後拿掉這個警告。Harry 2026-12-21 決定完整做 R1–R6（順序 R1 → R4 → R2 → R3 → R5 → R6），這是最後一步。

R2–R5 的瀏覽器驗證已經在 3d-storybook 的複本（Storybook 11.0.5）跑過 token 改寫（元件 token、系統 token、主題區塊）、宣告與別名改寫，以及它們的套用、驗證、還原；還沒在 11 跑過的寫入是「寫死的值換成 token」、「換版面關鍵字」、「新增一行版面宣告」與「整檔還原被拒後的反向還原」。

R4 的驗證另外找到一個既有問題（1.11.0 就有）：同一個預覽頁裡，一個修改套用過（即使已經還原）之後，再暫存同一個修改（同一個 token 或同一條宣告），預覽頁不會預覽它、也不回報狀態，要重新整理才恢復。原因是預覽頁為了套用中的修改記下的「暫停預覽」名單，只有取消套用時才清掉。R2–R5 的瀏覽器測試都靠換一個新的預覽頁避開它。

## What Changes

- 安裝器的版本檢查：Storybook 10.x 與 11.x 都不再提出警告；其他主版本或找不到 `node_modules/storybook` 時照舊提出 `storybook-version-unverified`，訊息改成「只在 10.x 與 11.x 驗證過」。移除 `storybook-version-partly-verified`。
- 預覽頁的「暫停預覽」名單改成記住暫停的是哪一次暫存（以修改的建立時間區分）：套用中的修改照舊不預覽；套用結束後再暫存同一個修改，就是新的一次暫存，預覽頁照常預覽並回報狀態，不用重新整理。
- 驗證比對版面關鍵字：Chrome 159 把 `flex-start`、`flex-end` 的計算值回報成 `flow-start`、`flow-end`（R6 在 Storybook 11.0.5 驗證時發現）。Code Layer 驗證寫入時比對量到的計算值與預期的關鍵字，兩種寫法視為相同；否則在「套用時元素不在頁面上、回到那一頁再驗證」時，正確的寫入會被判成不一致。
- 瀏覽器驗證：`test/run_combined_browser.mjs` 新增五項選用檢查（3d-storybook 複本、Storybook 11.0.5）：寫死的顏色換成 token、換一個版面關鍵字、新增一行版面宣告，各自套用、驗證、還原；同一個預覽頁裡套用並還原一個 token 修改後再暫存同一個修改，要看到預覽；套用後手動改了同一個檔，整檔還原被拒，反向還原只改回這次的引用、保留手動修改。整套 B1–B22 在 11.0.5 全數通過。
- 版本 1.16.0；文件：SKILL.md、README.md、docs/code-layer-guide.html 與使用說明 artifact 改寫 Storybook 版本需求與問題代碼清單。

## Non-Goals

- 請 AI 修改（元素或 3D 物件）在 Storybook 11 的實際執行：瀏覽器驗證只確認 AI 按鈕可用，不送出請求（會用掉額度，且 AI 請求的驗證腳本綁在 Storybook 10 的實驗專案）。AI 修改寫檔走的是伺服器端與 Storybook 版本無關的同一套套用流程。
- 元件規格表（Markdown）的改寫：在伺服器端進行，與 Storybook 版本無關；3d-storybook 沒有規格表。
- 把實驗專案（cm-ds-extractor-lab，Storybook 10.4.1）升到 11，或改寫綁在實驗專案上的 core loop 驗證腳本。
- Storybook 12 或更新版本的支援。

## Capabilities

### New Capabilities

- `code-layer-storybook-11`: Storybook 版本檢查（10.x 與 11.x 不警告）、套用結束後再暫存同一個修改時的預覽、驗證時版面關鍵字兩種計算值寫法的比對，以及在 Storybook 11.0.5 驗證過的寫入種類。

### Modified Capabilities

（無。版本警告原本不在任何規格裡；其他寫入行為不變。）

## Impact

- 安裝器：storybook-code-layer/scripts/lib/plan.mjs
- 預覽頁：storybook-code-layer/template/code-layer/runtime/livePreview.ts、storybook-code-layer/template/code-layer/runtime/verify.ts
- 共用：storybook-code-layer/template/code-layer/shared/layout.mjs、storybook-code-layer/template/code-layer/shared/layout.d.mts
- 版本與清單：storybook-code-layer/template/code-layer/package.json、storybook-code-layer/template/TEMPLATE_MANIFEST.json、storybook-code-layer/template/KNOWN_MANIFESTS.json
- 測試：storybook-code-layer/test/test_layout.test.mjs、storybook-code-layer/test/test_installer.test.mjs、storybook-code-layer/test/installer_helpers.mjs、storybook-code-layer/test/test_installer_update.test.mjs、storybook-code-layer/test/run_combined_browser.mjs
- 文件：storybook-code-layer/SKILL.md、storybook-code-layer/README.md、docs/code-layer-guide.html、使用說明 artifact
- 已安裝的專案要跑 `install --update`；綁定不用改。
