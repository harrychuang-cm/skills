## 1. 腳本

- [x] 1.1 `uiux-director/scripts/screen-history.mjs` 的 `add` 對應規格 Screen history script，依設計決定「截圖放在 product-design/history/，索引是一份 Markdown 表」與「存檔、去重、記 commit 由腳本做，AI 不讀索引」：給專案根目錄、畫面名稱、PNG 與一句改變，就把圖複製到 `history/<資料夾>/<YYYY-MM-DD>-<n>.png`、在 `history/INDEX.md` 加一列（日期、畫面、狀態、功能、模式、改變、像素尺寸、commit、檔案），索引不存在時建立並回報 `first`；和同畫面同狀態的最新一張相同時回報 `unchanged`、`DECISION_LOG.md` 有 `Screen history: declined` 時回報 `declined`，兩者都不寫入；不是 PNG、缺必要參數、資料夾名稱或模式或日期不合法、沒有 `product-design/` 時結束碼 1 且不寫入。`uiux-director/scripts/test_screen_history.test.mjs` 以暫存專案涵蓋規格範例「what add reports」的六列與情境 The first snapshot creates the index、An identical image is not stored twice、A declined project keeps nothing、A file that is not a PNG，並在測試結束時刪除暫存資料夾。完成時 `node --test uiux-director/scripts/test_screen_history.test.mjs` 通過
- [x] 1.2 `screen-history.mjs` 的 `list` 與 `check` 對應規格 Screen history script：`list` 依日期由舊到新列出，可用 `--screen` 或 `--feature` 篩選、`--json` 輸出，沒有索引時印 `no screen history yet`；`check` 列出索引有而檔案不存在的列、資料夾裡有而索引沒有的 PNG 與總計，有問題時結束碼 1。測試涵蓋情境 The history of one feature 與 A row without its file，以及經捷徑路徑執行腳本。完成時同一個測試檔通過 [after: 1.1]

## 2. 規則

- [x] 2.1 `uiux-director/references/screen-history.md` 對應規格 Screen history，依設計決定「做完看過畫面之後才留，改動前沒有紀錄的先留一張」「要操作才看得到的變化在那個狀態下拍」「預設會留，說一次，可以拒絕」「『為什麼』留在決策紀錄，索引只寫看得出來的改變」寫出四個段落：Keeping A Snapshot（哪些模式、做完看過之後、先用 `list --screen` 看有沒有紀錄再決定要不要拍改動前、變化在哪個狀態就拍哪個狀態、一個請求最多六張且核心任務優先、沿用上一張的像素尺寸、只用範例資料、跑不出來不留、Change 欄怎麼寫、`add` 的指令與三種結果）、Saying It Once、Declining、Reading The History。完成時對照規格 Screen history 的六個情境，每一個都找得到對應的規則句子 [after: 1.2]
- [x] 2.2 把規則接進流程，依設計決定「索引不是核心文件」：`uiux-director/references/visual-craft.md` › Look At The Result 加一步指到 Keeping A Snapshot，並把「`build` 的截圖存到專案外的暫存位置」改成渲染用的暫存檔之後交給腳本；`uiux-director/references/reading-list.md` 把 `screen-history.md` 的段落放進 `build`、`fix`、`review`、`feature-change` 的清單與「遇到才讀」的情況；`uiux-director/references/project-memory.md` › What To Read 的表加上 `history/INDEX.md` 一列；`uiux-director/assets/DECISION_LOG.template.md` 的說明加上 `Screen history:` 這一行。完成時 `node uiux-director/scripts/reading-list.mjs --check` 通過、`--sizes` 顯示 `build` 不超過 90,000 字元且每個清單在上限內 [after: 2.1]
- [x] 2.3 `uiux-director/SKILL.md` 的 Product Design Documents 表加上 `history/` 一列、Resource Map 列出 `references/screen-history.md` 與 `scripts/screen-history.mjs`，必要時縮短既有的說明文字騰出空間。完成時 `SKILL.md` 不超過 230 行與 42,908 字元、description 逐字不變，`node --test uiux-director/scripts/test_skill_consistency.test.mjs` 通過 [after: 2.2]

## 3. 說明文件

- [ ] 3.1 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md` 說明畫面歷史：留在哪裡、什麼時候留、怎麼拒絕、三個指令、圖檔會進專案的 git 與可以自行設定 LFS；說明頁（不在 repo）加上同樣的內容並重新發佈。完成時一致性測試的連結檢查通過，說明頁的新版本在 1280 與 390 寬度各看過一次 [after: 2.3]

## 4. 驗證與交付

- [ ] 4.1 檔案層級檢查：七個測試檔全數通過；`SKILL.md` 行數、字元數、description；`reading-list.mjs --check`；`spectra validate add-uiux-director-screen-history`；其他四個 skill `git diff` 為 0 行；V1–V14、MO1–MO10、C1–C9 編號不變。結果寫進 `openspec/changes/add-uiux-director-screen-history/verification-notes.md` [after: 3.1]
- [ ] 4.2 全新 agent 的演練，依設計的驗收條件：在已有畫面的專案副本做一個 `build`（預期 `baseline` 與 `build` 各一張、索引兩列、回覆有第一次的那一句）、再改一次面板裡的內容（預期留的是面板打開的狀態）、再說不要留截圖（預期 `DECISION_LOG.md` 有 `Screen history: declined`，之後的請求沒有新的列）；agent 只能讀 skill 的快照與專案副本，不能執行安裝程式，不能寫入真正的 home 或 cm-skills repo。主 session 核對 `history/` 的檔案、索引與回覆，量每張圖的大小與一個請求留了幾張，把結果、發現與沒驗證到的項目寫進 verification-notes.md；範圍內的發現修正後重跑受影響的測試 [after: 4.1]
- [ ] 4.3 重裝 Claude Code 與 Cursor 的 `uiux-director`（`--force`），`diff -rq` 比對兩份安裝副本與 repo 沒有差異；更新 memory 的 uiux-director 紀錄 [after: 4.2]
