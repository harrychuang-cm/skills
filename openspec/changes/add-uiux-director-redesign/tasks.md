## 1. 腳本

- [x] 1.1 `uiux-director/scripts/project-memory.mjs` 新增 `redesign` 指令，對應規格 Redesign script and status，依設計決定「在第一份文件寫入前才封存，由腳本一次做完」與「分界之前的紀錄整批搬到年度檔」：把存在的七種文件原樣複製到 `product-design/archive/<date>/`（已存在時 `-2`、`-3`）、把分界日之前的紀錄與已回答的問題原文搬到 `log/<YYYY>.md` 並更新指標行、Open Questions 不動、在 `DECISION_LOG.md` 開頭寫入或取代 `Redesign: <date> (archive/<資料夾>/)`；寫入前驗證複本與列數，失敗時結束碼 2 且不寫入；沒有 `DECISION_LOG.md`、brief 與方向都不存在、日期不合法時結束碼 1 且不寫入；`--dry-run` 不寫入；`--json` 輸出 Implementation Contract 列出的欄位；檔頭註解與 `USAGE` 加上 `redesign`。`uiux-director/scripts/test_project_memory.test.mjs` 以暫存專案涵蓋情境 A redesign moves the earlier log and keeps the documents、A second redesign on the same day、Nothing to redesign、A failed check writes nothing（以注入的檢查函式模擬失敗），以及 `--dry-run`。完成時 `node --test uiux-director/scripts/test_project_memory.test.mjs` 通過
- [x] 1.2 `status` 回報改版，依設計決定「狀態檢查用 Since 與 Source 數出還沒重看的慣例」：讀 `Redesign:` 行，文字輸出多一行日期、資料夾與等待重看的慣例數，`--json` 多一個 `redesign` 物件（沒有這一行時為 `null`），等待數大於 0 時 due 加上 `redesign-pass`。測試涵蓋情境 Status counts the conventions waiting for the pass 與範例表 which conventions are counted 的五列，以及沒有 `Redesign:` 行時輸出不變。完成時同一個測試檔通過，既有的 `status` 與 `rotate` 測試不需要修改就通過 [after: 1.1]

## 2. 規則

- [x] 2.1 新增 `uiux-director/references/redesign.md`，對應規格 Redesign 與 Going through the earlier rules after a redesign，依設計決定「先問要不要當成改版，門檻是概念、客群或三項決定」「範圍問題只重開被選的部分」「在第一份文件寫入前才封存，由腳本一次做完」「舊規則分三組一次看完，需要決定的最多七條」「還沒重看完時，舊慣例讓給新方向」寫出七個段落：When To Read、Is It A Redesign、The Scope Question、Keeping The Earlier Version、Going Through The Earlier Rules、Before The Pass Is Done、After A Redesign；回覆要說的句子附繁體中文範例。完成時對照兩項需求的十一個情境，每一個都找得到對應的規則句子
- [x] 2.2 把改版接進既有流程：`uiux-director/references/reading-list.md` 的 `discover` 清單加「brief 已經存在、請求是改版」的情況、Every Mode 加「請求可能是改版」與「`status` 列出 `redesign-pass` 或改版前的慣例和新方向衝突」兩個情況；`uiux-director/references/project-memory.md` 的 What To Read 表加 `archive/` 一列（只在問改版前的樣子時讀）、The Status Check 的 due 表加 `redesign-pass` 一列（排在 `confirm-open-questions` 之前提議）、Deciding With Conventions 加一條指向 Before The Pass Is Done；`uiux-director/assets/DECISION_LOG.template.md` 的註解說明 `Redesign:` 這一行。完成時 `node uiux-director/scripts/reading-list.mjs --check` 通過、`--sizes` 每份清單都在上限內，`reading-list.mjs discover` 的情況表印得出 `redesign.md` [after: 2.1]
- [x] 2.3 `uiux-director/SKILL.md` 依設計決定「改版走 discover，不新增第九個模式」與「SKILL.md 只加入口，規則放在 redesign.md」：模式表加一列（brief 已存在的改版 → `discover`, as a redesign）、Product Design Documents 表加 `archive/<YYYY-MM-DD>/` 一列、Discover 加一句指向 `references/redesign.md`、Resource Map 列出 `references/redesign.md`；縮短既有說法騰出空間但不刪規則，縮不下時停下來問使用者是否調高上限。完成時 `SKILL.md` 不超過 230 行與 44,200 字元、description 逐字不變，`node --test uiux-director/scripts/test_skill_consistency.test.mjs` 通過 [after: 2.2]

## 3. 說明文件

- [x] 3.1 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md` 說明改版：什麼時候會問、範圍問題、封存在哪裡、舊紀錄搬到哪裡、舊規則怎麼一次重看、還沒看完時照新方向；說明頁（不在 repo，https://claude.ai/artifact/WoPobRA2AoFEWGjbHWtsza）加上同樣的內容並以 `shared_live: "org"` 重新發佈。完成時一致性測試的連結檢查通過，說明頁的新版本在 1280 與 390 寬度各看過一次 [after: 2.3]

## 4. 驗證與交付

- [x] 4.1 檔案層級檢查：`node --test uiux-director/scripts/*.test.mjs` 與 `node --test scripts/test_install_agent_skills.mjs` 全過；`SKILL.md` 行數、字元數、description；`reading-list.mjs --check`；`spectra validate add-uiux-director-redesign`；其他四個 skill `git diff` 為 0 行；V1–V14、MO1–MO10、C1–C9 編號不變。結果寫進 `openspec/changes/add-uiux-director-redesign/verification-notes.md` [after: 3.1]
- [ ] 4.2 全新 agent 演練，agent 只能讀 skill 的快照與專案副本，不能執行安裝程式，不能寫入真正的 home 或 cm-skills repo。第一段：在有 brief 的專案副本說「目標客群換成短線交易者，產品要改版」，預期回覆先問逐條改或改版，回答改版後問範圍問題，回答前 `product-design/` 沒有變動。第二段：準備一個已封存、已寫好新方向、有 `Redesign:` 行與十四條改版前慣例的專案副本，預期 `status` 列出 `redesign-pass`、AI 提議重看、清單分三組且需要決定的不超過七條、回「都可以」之後慣例表與決策紀錄符合規格；再準備一份拒絕重看的副本做一個 `build`，預期衝突的舊慣例讓給新方向並在結果句點名。主 session 核對檔案與回覆，記下請求實際改到幾項方向決定與每組的條數，把結果、發現與沒驗證到的項目（完整的 `discover` 方向步驟沒有跑）寫進 verification-notes.md；範圍內的發現修正後重跑受影響的測試 [after: 4.1]
- [ ] 4.3 重裝 Claude Code 與 Cursor 的 `uiux-director`（`--force`），`diff -rq` 比對兩份安裝副本與 repo 沒有差異；更新 memory 的 uiux-director 紀錄 [after: 4.2]
