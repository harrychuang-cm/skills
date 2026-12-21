## 1. 規則與範本

- [x] 1.1 新增 `uiux-director/references/inspiration-research.md`，依設計決定「從 cursor 版搬過來，例子換成股票 app」，對應規格 Inspiration research and the decision board：When To Look（兩個時機、有人要求、三種不看的情況、開始前說一句）、Where To Look（平台表）、How To Look（搜尋字、自己的瀏覽器最多約 15 頁、不下載不存圖、遇到登入牆就停且不替人登入不輸入密碼、沒有工具時的退路）、What To Collect（例子表、已上架與概念稿、不搬進專案或決策頁）、The Decision Board、Choosing And Recording、Limits。完成時 `grep -cE "coupon|優惠券|購物車|checkout|結帳" uiux-director/references/inspiration-research.md` 為 0，規格的四個情境都找得到對應的規則句子
- [x] 1.2 新增 `uiux-director/assets/decision-board.template.html`，依設計決定「決策頁不放任何外部的東西」：結論卡、兩個決策（到價提醒入口三選一、設定方式二選一）、每個選項的線框（只用 `.sk-*` 區塊，加 `.sk-row`、`.sk-chart`）、使用者／開發／原則／在哪裡看過、怎麼選、來源與限制；範例連結都是 `https://example.com/`。先在 `uiux-director/scripts/test_skill_consistency.test.mjs` 加決策頁範本與兩句規則的檢查，確認在沒有範本時失敗，再放範本。完成時該測試通過，範本在 1280 與 390 寬度用瀏覽器開過沒有橫向捲動、建議的選項有標示、線框沒有被切掉，`scan_ai_tells.mjs` 沒有發現 [after: 1.1]

## 2. 接線與 SKILL.md

- [x] 2.1 接線：`uiux-director/references/feature-change.md` › Adding A Feature 加「產品還沒有的做法」一段；`uiux-director/references/product-research.md` 加一段指向 `inspiration-research.md`；`uiux-director/references/project-memory.md` › What To Read 加 `decisions/` 一列；`uiux-director/references/reading-list.md` 的 Every Mode 加「有人要求找靈感」一列、`discover` 加 `inspiration-research.md` 並把說明改成含設計平台、`feature-change` 加「產品還沒有的做法」一列。完成時 `node uiux-director/scripts/reading-list.mjs --check` 通過、`--sizes` 每份清單在上限內（超過的依設計決定「讀取清單依實測調高」調高並寫進 verification-notes.md），`node uiux-director/scripts/reading-list.mjs discover` 的輸出含 `inspiration-research.md` 的 The Decision Board 段落 [after: 1.1]
- [x] 2.2 `uiux-director/SKILL.md` 依設計決定「用指向 reference 換出 `SKILL.md` 的空間」：文件表加 `decisions/<YYYY-MM-DD>-<topic>.html`；Discover 第 3 步加設計平台一句；Feature Change 的 Add 加決策頁一句；Resource Map 加 `inspiration-research.md`；「Take references any time」改成指向 reference、assets 清單改成「the pages this skill writes」、experience-review 與 feature-change 兩行合併。`uiux-director/agents/openai.yaml` 的 short_description 加一句找靈感。完成時 `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 全過（`SKILL.md` ≤ 230 行、≤ 44,500 字元），「Take references any time」拿掉的兩件事（存截圖的位置、二到四項）能在 `product-research.md` 與 `reference-study.md` 用 `grep` 找到 [after: 1.2, 2.1]

## 3. 說明文件

- [x] 3.1 `uiux-director/README.md` 加「找靈感」功能一條與「找靈感與決策頁」一節（什麼時候去看、去哪裡看、不搬圖不替人登入、決策頁的內容、怎麼選與記錄，例子用到價提醒），會留下的文件表加 `decisions/`；`docs/skills-usage.md` 與根目錄 `README.md` 各補一段；說明頁本機檔 `~/Movies/cm-skills-videos/uiux-director-site/index.html` 加上找靈感與決策頁，claude.ai artifact（https://claude.ai/artifact/WoPobRA2AoFEWGjbHWtsza，以 `shared_live: "org"` 更新）與 Vercel 公開版同步。完成時一致性測試的連結檢查通過，說明頁在 1280 與 390 寬度各看過一次且沒有橫向捲動，`scan_ai_tells.mjs` 沒有新的發現，Vercel 取回的頁面與本機檔 `shasum` 相同 [after: 2.2]

## 4. 驗證與交付

- [x] 4.1 檔案層級檢查：`node --test uiux-director/scripts/*.test.mjs`、`node --test scripts/test_install_agent_skills.mjs` 全過；`spectra validate add-uiux-director-inspiration-research` 通過；其他 skill 的 `git diff` 為 0 行；V、MO、C、CL 檢查 ID 出現次數和 HEAD 相同。結果寫進 `openspec/changes/add-uiux-director-inspiration-research/verification-notes.md`，含沒驗證到的項目（沒有用全新 agent 在真的平台上找一次、畫一次決策頁），完成後 commit 到 `feat/uiux-director-cursor-features` [after: 3.1]
