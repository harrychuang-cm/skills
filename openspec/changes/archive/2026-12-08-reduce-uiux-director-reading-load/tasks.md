## 1. 閱讀清單與腳本

- [x] 1.1 `uiux-director/scripts/reading-list.mjs` 對應規格 Reading list by mode，依設計決定「腳本印出段落原文，不另存精簡版」與「所有模式共用的段落只列一次，--after 略過已印的」：給清單名稱就印出說明、情況與指令、各段落原文（模式的清單先印 Every Mode）；`--after` 略過並列出已印的段落；`--section` 只印指名的段落；`--sizes` 印出每個清單的段落數、字元數、所屬檔案整份的字元數與上限；不認得的清單、不存在的段落、沒有參數時 stdout 沒有輸出、結束碼 1；不寫任何檔案。`uiux-director/scripts/test_reading_list.test.mjs` 以測試內建的小型清單與參考文字涵蓋規格範例「what each command prints」的五列，以及 `###` 段落的擷取、同名標題在不同檔案、經由捷徑路徑執行。完成時 `node --test uiux-director/scripts/test_reading_list.test.mjs` 全數通過
- [x] 1.2 `uiux-director/references/reading-list.md` 依設計決定「閱讀清單是一份 Markdown 參考檔，腳本從它讀」與「discover 分三段載入」寫出 14 個清單（Every Mode、discover、direction、map、build、review、fix、feature-change、designer-check、handoff、question、route、first-touch、enable），每個清單有 Limit、一定要讀的段落與「遇到才讀」的情況表；開頭依設計決定「沒有 Node 時照清單讀段落」說明不能執行腳本時怎麼讀。需要把同一個段落裡「每次都讀」與「遇到才讀」分開時，只在參考檔加小標題，不改寫規則文字。完成時 `node uiux-director/scripts/reading-list.mjs --sizes` 每個清單都算得出來、都不超過自己的上限，`build` 不超過 90,000 字元 [after: 1.1]
- [x] 1.3 `uiux-director/scripts/test_skill_consistency.test.mjs` 依設計決定「上限寫在清單裡，由測試檢查；每個段落都要被列到」新增三項：清單的每個 `檔名 › 標題` 都解析得到、每個清單不超過 Limit、每份參考檔的每個 `##` 段落（When To Read 除外）都被某個清單或情況列到。完成時 `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 全數通過；在 scratch 副本的某份參考檔多加一個 `##` 段落時第三項失敗並指出檔名與標題，把 `build` 的 Limit 改成 1,000 時第二項失敗並指出清單、大小與上限 [after: 1.2]

## 2. SKILL.md 與說明

- [x] 2.1 `uiux-director/SKILL.md` 依設計決定「SKILL.md 的步驟留著，連結改成說明規則在哪裡」在 Loading And Scope 加入載入規則（決定模式後跑一次腳本、連結不是要求打開整份檔案、清單沒有而步驟指到的段落用 `--section`、不能執行時照清單讀），Discover 的步驟 4 與步驟 5 註明 `direction` 與 `map` 兩個清單，Resource Map 列出 `reading-list.md` 與腳本並縮短各項說明。完成時 `SKILL.md` 不超過 230 行與 42,908 字元、description 逐字不變，一致性測試（含 Resource Map 列出每份參考檔與每支腳本）通過 [after: 1.2]
- [x] 2.2 `uiux-director/README.md` 加一段說明這個 skill 每個模式只載入需要的段落、怎麼量（`--sizes`）、新增參考檔段落時要把它放進清單；`uiux-director/references/project-memory.md` › What To Read 指出 skill 自己的參考檔由閱讀清單決定讀哪些。完成時一致性測試的連結與標題檢查通過 [after: 2.1]

## 3. 狀態腳本回報過長的紀錄

- [x] 3.1 `uiux-director/scripts/project-memory.mjs` 對應規格 Project memory status script，依設計決定「狀態腳本只回報過長的紀錄，不列為待辦」讓 `status` 回報最新十筆紀錄的平均字元數與超過 400 字元的筆數（表格取 Change 與 Reason 兩格，條列取整筆），文字輸出加一行，`due` 不變；`uiux-director/references/project-memory.md` › Keeping The Log Small 加一句說明看到這個數字時接下來的紀錄怎麼寫。`uiux-director/scripts/test_project_memory.test.mjs` 新增規格情境 Status reports entries that run long 的案例（三筆 450、七筆 200，平均 275、超過 3 筆）與條列格式、沒有紀錄各一。完成時 `node --test uiux-director/scripts/test_project_memory.test.mjs` 全數通過

## 4. 文件讀取規格的同步

- [x] 4.1 對應規格 Reading the documents by need：確認 `uiux-director/references/project-memory.md` › What To Read 的表已列出 `handoff` 讀最新的健檢報告與設計師確認頁、`handoffs/` 的頁面只在有人問當初交接了什麼時讀，`uiux-director/references/roles.md` › Handoff 的 Read 一句與它一致。完成時兩處文字對照規格情境 A handoff reads the latest review and designer check 沒有出入

## 5. 驗證與交付

- [x] 5.1 檔案層級檢查：六個測試檔全數通過；`SKILL.md` 行數、字元數、description；`spectra validate reduce-uiux-director-reading-load`；其他四個 skill `git diff` 為 0 行；V1–V14、MO1–MO10、C1–C9 編號不變。把 `--sizes` 的輸出與「同一批檔案整份讀」的對照寫進 `openspec/changes/reduce-uiux-director-reading-load/verification-notes.md` [after: 1.3, 2.2, 3.1, 4.1]
- [x] 5.2 全新 agent 的演練，依設計的驗收條件：以演練 B 的起點與同一個請求做一次 `build`，再給「工程師說明一項限制」與「新來的工程師要求簡報」兩個請求；agent 只能讀 skill 的快照與專案副本，不能執行安裝程式，不能寫入真正的 home 或 cm-skills repo。主 session 依它的讀檔與指令紀錄計算讀進來的 `uiux-director` 字元數並和 197,705 比較，核對三個請求的結果檔案，把數字、發現與沒驗證到的項目寫進 verification-notes.md；範圍內的發現修正後重跑受影響的測試 [after: 5.1]
- [x] 5.3 重裝 Claude Code 與 Cursor 的 `uiux-director`（`--force`），`diff -rq` 比對兩份安裝副本與 repo 沒有差異；更新 memory 的 uiux-director 紀錄 [after: 5.2]
