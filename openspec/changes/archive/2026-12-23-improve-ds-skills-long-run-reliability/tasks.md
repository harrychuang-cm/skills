## 1. queue 紀錄不再遺失

- [x] 1.1 實作 spec「Queue rewrite preserves records」與 design「規劃腳本以「合併」取代「覆寫」」：重跑 `plan_component_batches.mjs --write --queue` 後，State Coverage、Context 人工值、自訂段落、計畫外元件列都還在，連跑兩次結果相同；queue 範本與腳本產生的預設段落一致。驗證：`node --test design-system-to-storybook/scripts/test_planner_queue.test.mjs`，其中保留紀錄的測試在修改前失敗；80sJP-Fable 暫存副本重跑後仍有 41 列與狀態清單段落。
- [x] 1.2 [after: 1.1] 實作 spec「Summary output when writing files」與 design「寫檔時標準輸出只印摘要」：`trace_sources.mjs`、`plan_component_batches.mjs` 加 `--write` 時只印摘要，`--full` 印全文，其他輸出不變。驗證：同一測試檔比對三種旗標組合的輸出。

## 2. gate 檢查與續跑摘要

- [x] 2.1 [after: 1.1] 實作 spec「Completion gate audit」與 design「可機器判斷的 gate 由腳本檢查」：`audit_storybook_gates.mjs` 依 design 的代碼、證據判斷與結束碼回報。驗證：`node --test design-system-to-storybook/scripts/test_storybook_gates.test.mjs` 涵蓋每個 Issue 代碼與 spec 範例表；在 80sJP-Fable 副本上列出 cassette-deck、poster-sheet 缺比對報告。
- [x] 2.2 [after: 2.1] 實作 spec「Resume brief」與 design「續跑改讀單一元件摘要」：`next_component.mjs` 依 design 的選取順序與輸出內容。驗證：同一測試檔涵蓋進行中、等待依賴、沒有可做的元件三種情況。

## 3. to-storybook 的 SKILL.md 重排

- [x] 3.1 [after: 1.2, 2.2] 實作 spec「Standing rules come first」「Skill file fits one read」「Re-read rule」「Stable gate and pass names」與 design「必守規則集中在檔案開頭，並以標記劃界」「全檔上限 500 行、36,000 字元」「寫明何時重讀，並給可自我判斷的條件」：`design-system-to-storybook/SKILL.md` 常駐規則在前，細節移到 `references/`，流程改用新的檢查與續跑腳本。驗證：`node --test design-system-to-storybook/scripts/test_skill_layout.test.mjs`；逐句比對舊版，找不到的句子都確認為刻意改寫。

## 4. extractor 的 SKILL.md 重排

- [x] 4.1 對 `design-system-extractor/SKILL.md` 實作同一組版面規則，post-checkpoint 流程與原生 App 截圖步驟的細節移到 `references/`，流程名稱不變。驗證：`node --test design-system-extractor/scripts/test_skill_layout.test.mjs`；`test_review_core.test.mjs` 與 `test_review_page.test.mjs` 仍通過；逐句比對舊版。

## 5. 收尾

- [x] 5.1 [after: 3.1, 4.1] 說明文件與實作一致：`docs/skills-usage.md` 與 `design-system-extractor/README.md` 提到的檔案清單與指令包含新增的參考檔與腳本。驗證：以 `git grep` 查新增檔名，並人工核對描述。

## 6. review 後的修正

- [x] 6.1 [after: 2.2] 實作 spec「Components that need each other do not stop the queue」與 design「互相依賴的元件照 queue 順序做，不互相等待」。驗證：`test_storybook_gates.test.mjs` 的循環測試在修改前失敗；用 19 個真實專案的 queue 模擬從頭做到完，每個元件都做得到。
- [x] 6.2 [after: 1.1] 實作 spec「Confirmed dependencies win」「Queue tables are read in full」與 design「人工更正的依賴另開一欄」「讀表格時不默默漏列」。驗證：`test_planner_queue.test.mjs` 與 `test_storybook_gates.test.mjs` 的對應測試在修改前失敗；4 個真實專案的副本連續重寫兩次，結果相同。
- [x] 6.3 [after: 2.1] 收緊「Completion gate audit」的判斷：story、狀態清單與 implementation map 不再借用別的元件的紀錄，接受 `.mdx` 文件頁。驗證：同一測試檔；真實專案修改前後的差異逐項核對。
