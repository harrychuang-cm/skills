## 1. 角色與團隊的規則

- [x] 1.1 新增 `uiux-director/references/roles.md`，對應規格 Team and decision areas、Knowing who is in the conversation、Speaking and recording by area、Answering design questions，以及設計決定「權限看「決定的範圍」，角色只是稱呼」「認人：對話中的自述，其次 git 使用者名稱，再來才問」「依角色調整說法，回覆的結構與長度不變」「每個人只能確認自己的範圍，範圍外的要求照做但不算定案」「設計問題直接回答，不對應模式」：章節為 The Three Areas（範圍、文件、預設對照表）、The Team Section（欄位、不記 email、離開填 Until、與 `Designer:` 那一行的關係、沒有 Team 的舊專案）、Who Is In The Conversation（三個來源的順序、什麼時候問、問法與選項、問不到時）、Speaking By Area（三種對象的說法對照與同一個結果的三種例句）、Confirming By Area（範圍內外的記法、`confirmed (engineering)`、會改到已確認條目時、會擋住的問題）、Answering Design Questions（不解析模式、指出依據、文件沒有答案時的順序、何時才寫文件）。完成時規格這四項需求的每個情境都能在這份檔案找到對應的規則
- [x] 1.2 `uiux-director/assets/DECISION_LOG.template.md` 在開頭幾行之後、Entries 之前加入 `## Team` 表（`Who | Role | Decides | Since | Until`）與註解說明；Entries 的 Mode 欄加入 `handoff`，Confirmed by 的範例加入角色與名字的寫法與 `confirmed (engineering)`。完成時 `project-memory.mjs status` 讀這份模板建立的文件能數出 Team 的列 [after: 1.1]
- [x] 1.3 `uiux-director/scripts/project-memory.mjs` 的 `status` 對應規格 Status reports the team and the person，依設計決定「狀態腳本回報 Team 與現在是誰」新增 `team`（有沒有段落、人數、三個範圍各由誰決定，Until 已填的列不算）與 `person`（`git config user.name`、是否對到 Team 的列、該列的角色與範圍），`due` 新增 `ask-role`；`uiux-director/scripts/test_project_memory.test.mjs` 新增對應案例：有 Team、沒有 Team、git 名稱對到、對不到、Until 已填的列不算、沒有 git 使用者名稱。完成時 `node --test uiux-director/scripts/test_project_memory.test.mjs` 全數通過，腳本仍不寫 Team [after: 1.2]

## 2. 交接

- [x] 2.1 新增 `uiux-director/assets/HANDOFF.template.md`，對應規格 Handoff mode 與設計決定「新模式 handoff：一頁交接，依角色寫」：九個固定段落（The Product、The Direction、Who Decides What、Waiting For You、What Is Settled、Recent Changes、For Your Role、Where To Look、Working With The Director）與各自的上限，註解寫明 PM 與工程師的 For Your Role 各放什麼。完成時一致性測試的連結與標題參照檢查通過
- [x] 2.2 `uiux-director/references/roles.md` 加入 Handoff 章節：什麼時候是 `handoff`、最多先問一件事、讀哪些文件、每個段落怎麼寫與上限、對話的人就是接手的人時先給五到七句的簡報、對方確認後更新 Team、交給設計師走 `designer-check`、沒有設計文件時改提議 `review` 或 `discover`。完成時規格 Handoff mode 的三個情境與 Mode resolution 的「A handoff without documents」都有對應的規則 [after: 1.1, 2.1]

## 3. SKILL.md、既有參考檔與說明

- [x] 3.1 `uiux-director/SKILL.md` 對應規格 Installable skill identity、Mode resolution、Designer on record，依設計決定「定位改成產品團隊的設計總監；「the PM」只定義一次」「SKILL.md 用 Proactive Use 段落換空間」修改：開頭與 description 改成產品團隊的設計總監（保留 without being named 與八個必要的詞，加入交接、接手，拿掉扮演使用者與交接給設計師）；Loading And Scope 定義「the PM」「the designer」並改寫說話規則；模式表加 `handoff`、解析表加 handoff 與設計問題兩列；新增 The Team 小節與 Handoff 段落；Proactive Use And The Instruction Block 改成一段摘要、Designer Check 的四個條目各縮成一句；Stops 與 Resource Map 補上角色與交接。完成時不超過 230 行、不超過 42,908 字元、description 不超過 1024 字元 [after: 1.1, 2.2]
- [x] 3.2 既有參考檔接上角色，對應規格 Speaking and recording by area 與 Knowing who is in the conversation：`uiux-director/references/build-rules.md` 的 The Reply 說明 Left out 清單依對象放寬、角色問題放在回覆的那一個問題，What A Build Records 的 Confirmed by 寫角色與名字、範圍外的要求記 `unconfirmed`；`uiux-director/references/designer-check.md` 的 Who Decides What 加入工程一列並指向 `roles.md`，When The Designer Works Directly 指向認人的規則；`uiux-director/references/discovery-interview.md` 在第一個問題加入角色；`uiux-director/references/proactive-use.md` 說明四選一那一則不問角色、下一則才問；`uiux-director/references/project-memory.md` 的 The Status Check 加入 `ask-role` 與 `person` 的用法、一次看完待確認改成「對話的人負責的列」。完成時各檔的說法與 `roles.md` 一致 [after: 1.1]
- [x] 3.3 `uiux-director/assets/agent-pointer.snippet.md` 加入：這個專案的設計文件服務整個團隊、Team 在 `DECISION_LOG.md`、只確認自己負責的範圍、設計問題從文件回答、交接用 `handoff`；版本行加到 3，並更新 `uiux-director/scripts/test_skill_consistency.test.mjs` 的版本號與雜湊、必要的詞加入交接、模式數改為七個。完成時 `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 全數通過 [after: 3.1, 3.2]
- [x] 3.4 說明文件：`uiux-director/README.md` 以繁體中文改寫開頭的定位（不只給 PM），新增「團隊裡的每個人怎麼用」（三種角色各會看到什麼、只確認自己負責的事、一人團隊怎麼回答）、「交接」與「直接問它設計問題」三段，模式表改成七個；`uiux-director/agents/openai.yaml`、repo 的 `README.md` 與 `docs/skills-usage.md` 的定位與模式同步。完成時一致性測試的連結檢查通過 [after: 3.1]

## 4. 驗證

- [x] 4.1 檔案層級檢查並把結果寫進 `openspec/changes/add-uiux-director-team-roles-and-handoff/verification-notes.md`：`node --test` 跑五個測試檔、`SKILL.md` 行數與字元數、description 的字元數與前後差異、`spectra validate`。完成時每一項有實際輸出的數字 [after: 3.3, 3.4]
- [x] 4.2 全新的 agent 在上一個 change 演練留下的測試專案演練，結果與沒驗證到的項目寫進 `verification-notes.md`：以工程師身分（Team 沒有這個人）提出一個畫面修改與一個設計問題，再以新 PM 身分要求交接。由主 session 檢查 Team 的記錄、回覆的用語是否依角色、範圍外的要求是否記成 `unconfirmed` 並開給負責的人、設計問題的回答有沒有指出依據且沒有改文件、交接頁的九個段落與上限。完成時演練回報的每個問題都有處理結果（已修、範圍外、不需要改） [after: 4.1]
- [x] 4.3 以 `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --force` 與 `--agent cursor` 重裝，`diff -rq` 比對 `uiux-director` 與兩個安裝位置為 0 個差異 [after: 4.2]
