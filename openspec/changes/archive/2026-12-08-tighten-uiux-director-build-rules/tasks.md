## 1. 回覆的形狀與做畫面時的記錄

- [x] 1.1 新增 `uiux-director/references/build-rules.md`，對應規格 Build reply shape、Build record of confirmation、Controls that need missing data：寫出回覆的四個部分與各自的上限、每個 session 說一次的提醒、一次一個問題、不寫進回覆的內容、放不下時的優先順序與一則繁體中文的回覆範例；哪些內容記 `confirmed`、哪些記 `unconfirmed`、PM 明確同意後怎麼改、Open Questions 的合併列與三種另開一列的情況；缺資料的控制項的三步做法；以及一張「情況 → 規則在哪個檔案」的表。依設計決定「build 的回覆分成四個部分，各有上限」「一次回覆最多一個問題」「PM 開口要求的是 confirmed，AI 自己選的是 unconfirmed」「一次要求新增的未確認內容在 Open Questions 合成一列」「缺資料的控制項：先用既有資料，再用標明的範例資料，不做假的成功」。完成時檔案裡的相對連結全部有效，規格這三項需求的每個 SHALL 在檔案裡找得到對應的句子
- [x] 1.2 `uiux-director/assets/DECISION_LOG.template.md` 說明 Open Questions 的合併列與 Owner `engineering`，並說明開頭的 `Instruction block:` 那一行；`uiux-director/assets/EXPERIENCE_MAP.template.md` 把「每個 unconfirmed 條目都列在 Open Questions」改成被某一列涵蓋，並把 `planned` 的定義放寬為已同意、還沒做（有 change 時 Notes 才記名稱）。依設計決定「一次要求新增的未確認內容在 Open Questions 合成一列」「已登記為 planned 的功能用 build 做」「沒有指示檔時，build 做完再問一次，拒絕會被記住」。完成時兩個模板裡找不到和 `build-rules.md` 矛盾的句子（以 `grep -n "Open Questions\|planned"` 逐句檢查） [after: 1.1]

## 2. 四個沒寫明的情況

- [x] 2.1 `uiux-director/references/feature-change.md` 新增「Building A Planned Feature」段落，對應規格 Planned features are built in build mode：以 `build` 建置、動手前重數步數、結果不同時的處理、Notes 有 change 名稱時的處理、沒有規格資料夾時的處理。依設計決定「已登記為 planned 的功能用 build 做」。完成時 `uiux-director/references/spec-changes.md` 裡關於 `planned` 的句子和新段落沒有矛盾（以 `grep -n planned` 逐句檢查） [after: 1.2]
- [x] 2.2 `uiux-director/references/md3-token-method.md` 的 Using Tokens In UI 寫明尺寸 token 與兩個可以寫數值的例外，新增「Changing Tokens While Building」段落（四種情況各自的做法），Review Checks 多兩項回報，對應規格 Token changes while building。依設計決定「尺寸也是 token；1px 髮線與斷點可以寫數值」「做畫面時改 token 分四種情況」。完成時段落裡用到的 token 名稱都符合 Three Tiers 的命名，而且 `uiux-director/assets/direction-comparison.template.html` 既有的寫法沒有違反新規則（以 `grep -n "px" ` 檢查示範畫面的 CSS，違反的地方改掉或在驗證紀錄說明） [after: 1.1]
- [x] 2.3 `uiux-director/references/proactive-use.md` 的 Writing The Block 寫明沒有指示檔時各模式的詢問時機、`build` 等四個模式在結果之後問且每個 session 一次、拒絕時寫 `Instruction block: declined <YYYY-MM-DD>` 之後不再問、只有一個檔案存在時不問另一個，對應規格 Instruction file question while building。依設計決定「沒有指示檔時，build 做完再問一次，拒絕會被記住」。完成時這一段和 Enabling The Skill For A Project、First Touch 的 Recording 沒有矛盾（逐句對照） [after: 1.2]
- [x] 2.4 `uiux-director/references/visual-craft.md` 寫明識別點的內容不存在的狀態下 V12 前半不適用、後半照常，並把 Look At The Result 的回報句改成回覆裡的檢查那一句（畫面與動效合在一起）；`uiux-director/references/motion-design.md` 的 Check The Motion 同步改成同一句，對應規格 Signature check on states without content 與 Build reply shape。依設計決定「識別點的內容不存在的狀態，V12 的「要出現」不適用」「build 的回覆分成四個部分，各有上限」。完成時 V1–V13 的編號與 MO1–MO10 的編號沒有變動 [after: 1.1]

## 3. SKILL.md 與說明

- [x] 3.1 `uiux-director/SKILL.md` 只改既有的行：Mark what is not confirmed、The block、Build 的開場句、Feature Change 的開場句、Resource Map，依設計決定「SKILL.md 只改既有的行」。完成時 `wc -l` 是 230 行、`description` 與 Modes 的兩張表和修改前逐字相同（`git diff` 檢查） [after: 2.1, 2.2, 2.3, 2.4]
- [x] 3.2 `uiux-director/README.md` 以繁體中文說明做畫面的回覆長什麼樣、哪些記為已確認、四個情況怎麼處理；repo 的 `README.md` 補上 `build-rules.md` 的一句說明。完成時兩份 README 的說法和 `build-rules.md` 一致，連結檢查 0 個失效 [after: 3.1]

## 4. 驗證

- [x] 4.1 檔案層級檢查並把結果寫進 `openspec/changes/tighten-uiux-director-build-rules/verification-notes.md`：連結檢查、`SKILL.md` 行數與 `description` 字元數、`node --test scripts/test_install_agent_skills.mjs` 與 `node --test uiux-director/scripts/test_color_check.test.mjs`、`spectra validate`、其他 skill 沒有變動（`git status` 檢查） [after: 3.2]
- [x] 4.2 用全新的 agent 在測試專案（有設計方向與設計原則、沒有指示檔、Feature Registry 有一列 `planned`）依序演練三個要求：一個需要產品沒有的資料的控制項、把已登記的功能做出來、只針對一頁的字級調整。由主 session 數每個回覆各部分的句數、讀 `DECISION_LOG.md` 開頭的幾行與 Open Questions、讀 token 檔的 diff，確認規格七項需求的情境；結果與沒驗證到的項目寫進 `verification-notes.md` [after: 4.1]
