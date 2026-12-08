## 1. 對照表與安裝規則

- [x] 1.1 新增 `uiux-director/references/skill-routing.md`，對應規格 Routing to repository skills 與設計決定「對照表放在新的參考檔，SKILL.md 只留一句指向它」「交接時說清楚誰接手、什麼時候回到設計總監」「不在 repo 的 skill 與不是設計工作的 skill 都明列」：四個固定段落（Companions、On Demand、Not In cm-skills、Not Routed），主表欄位 `Skill | Use it when | Hand it | It returns | The director picks up`，涵蓋 repo 裡每個有 `SKILL.md` 的 skill；寫每一列之前先讀那個 skill 的 `SKILL.md` 開頭與輸出，確認用途、輸入與產出的說法正確。完成時規格的範例表每一列都能在對照表找到對應的 skill
- [x] 1.2 `uiux-director/references/skill-routing.md` 加入 Using A Routed Skill 與 Installing On Demand 兩節，對應規格 Installing a routed skill on demand 與設計決定「三種處理方式，依「請求要的是不是這個 skill 做的事」分」；`uiux-director/references/companion-skills.md` 的 Adding What Is Missing 依設計決定「安裝步驟與搭配 skill 共用，不寫第二套」把安裝指令寫成可帶 `<name>` 的形式並說明兩種用法的差別（搭配：每個 session 檢查一次、三個一起；按需：用到才看、一次一個）。完成時兩份文件對「找 cm-skills 資料夾、執行、告知、不能安裝」的說法只有一處定義 [after: 1.1]

## 2. SKILL.md、接點與說明

- [x] 2.1 `uiux-director/SKILL.md` 的 Companion Skills 段落加一段指向對照表與三種處理方式的摘要，Loading And Scope 的「不擁有什麼」改成指向對照表，`discover` 的 Next step、`review` 的 Context、Handoff、Stops、Resource Map 各補上接點；`uiux-director/references/roles.md` 的 Handoff（工程師）、`uiux-director/references/build-rules.md` 的 A Control That Needs Missing Data、`uiux-director/references/experience-review.md` 的 Walk The Product 各加一句指向對照表裡對應的 skill。完成時 `SKILL.md` 不超過 230 行、不超過 42,908 字元 [after: 1.2]
  - 實際位置（2026-12-08 驗證後補記）：`SKILL.md` 只加了 `discover` 的 Next step、Companion Skills 的一段與 Resource Map；`review` 的接點在 `experience-review.md` › Walk The Product，`handoff` 的在 `roles.md` › Handoff，禁止事項寫在 Companion Skills 段落而沒有加進 Stops。原因是 `SKILL.md` 離字元上限只剩個位數。
- [x] 2.2 `uiux-director/scripts/test_skill_consistency.test.mjs` 依設計決定「測試檢查對照表與 repo 一致」新增一項：在 cm-skills 裡執行時，每個有 `SKILL.md` 的資料夾都出現在 `skill-routing.md`，對照表 Companions 與 On Demand 與 Not Routed 裡的名稱都有資料夾；找不到 repo 時略過。完成時 `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 全數通過，且在 scratch 副本的 repo 根目錄多放一個含 `SKILL.md` 的資料夾時這一項會失敗 [after: 2.1]
- [x] 2.3 說明文件：`uiux-director/README.md` 的「和其他 skill 的關係」改寫成依階段的對照（什麼時候它會交給別的 skill、什麼時候會幫你裝、什麼時候只會提一句），並在限制裡寫明對照表的內容要在其他 skill 改版時人工更新；repo 的 `README.md` 與 `docs/skills-usage.md` 補上一句。完成時一致性測試的連結檢查通過 [after: 2.1]

## 3. 驗證

- [x] 3.1 檔案層級檢查並把結果寫進 `openspec/changes/add-uiux-director-skill-routing/verification-notes.md`：`node --test` 跑五個測試檔、`SKILL.md` 行數與字元數、`spectra validate`。完成時每一項有實際輸出的數字 [after: 2.2, 2.3]
- [x] 3.2 全新的 agent 在暫存的 HOME 與 scratch 專案演練三個請求（整理既有產品的設計系統且該 skill 已裝；做 Storybook 原型而該 skill 沒裝；普通的做畫面），不碰真正的安裝位置與 repo。由主 session 檢查暫存 HOME 的 skills 資料夾前後差異（只多出被需要的那個 skill 與它登記的相依）、三則回覆裡交接與安裝的那一句、第三個請求沒有執行安裝。結果與沒驗證到的項目寫進 `verification-notes.md`，演練回報的每個問題都有處理結果 [after: 3.1]
- [x] 3.3 以 `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --force` 與 `--agent cursor` 重裝，`diff -rq` 比對 `uiux-director` 與兩個安裝位置為 0 個差異 [after: 3.2]
