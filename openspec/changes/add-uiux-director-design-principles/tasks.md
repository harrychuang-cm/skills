## 1. 原則的方法與記錄位置

- [x] 1.1 新增 `uiux-director/references/design-principles.md`，對應規格 Product design principles、Deciding with design principles 與 Design principle checks in review：寫出什麼是設計原則、和概念／決策／識別點／不做的事／基本規則的差別、五項測試與好壞對照、從哪裡找、怎麼起草與排序、怎麼用原則做決定、沒有原則時怎麼辦、健檢怎麼檢查。依設計決定「每條原則要通過五項測試，三到五條並依優先順序排列」「文件沒回答時才用原則，已確認的具體決定優先」「沒有原則時不自己編，只提議一次」「既有的 design-system/DESIGN_PRINCIPLES.md 當成設計證據」「健檢以原則為依據，未確認的原則只產生 P2」。完成時檔案裡的相對連結全部有效（連結檢查 0 個失效），而且規格三項需求的每個 SHALL 在檔案裡找得到對應的句子
- [x] 1.2 `uiux-director/assets/DESIGN_DIRECTION.template.md` 在 Concept And Signature 之後、Design Decisions 之前新增 Design Principles 段落（編號、名稱、選什麼放掉什麼、理由、實例、確認狀態），依設計決定「設計原則是「怎麼選」的規則，放在 DESIGN_DIRECTION.md 自己的段落」。完成時模板的 Design Decisions 表仍是八列、名稱與編號不變 [after: 1.1]

## 2. 定方向時起草並讓 PM 確認

- [x] 2.1 `uiux-director/references/design-direction.md` 寫明：候選方向之前先起草原則、所有候選遵守同一組、提出比較頁時一併詢問、PM 回答後才是 `confirmed`、只選方向時記為 `unconfirmed` 並列入 Open Questions、選定後寫進 Design Principles 段落。依設計決定「原則屬於產品不屬於候選方向，起草在候選之前」。完成時文件裡 The Eight Decisions 表格沒有變動 [after: 1.2]
- [x] 2.2 `uiux-director/assets/direction-comparison.template.html` 在第一個候選之前加上設計原則區塊（待填欄位：名稱、選什麼放掉什麼、理由、在示範畫面上看得到的地方），「怎麼選」加一句請 PM 指出不對或缺少的原則，依設計決定「比較頁在候選之前列出原則，PM 回答後才算確認」。完成時 `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` 為 0 筆，並以無頭 Chrome 看過寬版、`#no-color` 與窄版的截圖，區塊沒有外框、沒有漸層、字不小於 12px，示範畫面的動效照常（靜止時 0 個動畫） [after: 2.1]
- [x] 2.3 把比較頁範本的設計原則區塊移到候選方向之後、「怎麼選」之前，頁首加一行連到它，並讓 `design-direction.md`、`design-principles.md`、`SKILL.md`、兩份 README 的說法一致，依修訂後的設計決定「比較頁在候選方向之後列出原則，PM 回答後才算確認」（2.2 完成時放在候選之前，截圖顯示示範畫面被推出第一屏）。完成時 1440 寬的頁面上候選方向的起點在 330px 以內（頁首多一行連結，比原本的約 290px 多一行的高度）、頁首的連結能跳到原則區塊、掃描仍為 0 筆、`uiux-director/` 裡不再有「above the candidates」或「列在最上面」這類舊說法 [after: 2.2]

## 3. 各模式使用原則

- [x] 3.1 `uiux-director/SKILL.md` 把設計原則寫進既有的行（Principles、文件表、Discover 第 4 步、Build 第 1 步、Review 第 5 步、Fix 第 2 步、Feature Change 的 Add、Resource Map），description 加入 principles 與觸發詞「設計原則」並拿掉觸發詞清單裡的 `design director`，依設計決定「SKILL.md 不增加行數，description 用 design director 換取字數」與「模式對照表不改」。完成時 `SKILL.md` 不超過 230 行、description 不超過 1024 字元、仍含規格要求的八個觸發詞與「不點名也適用」那一句，Modes 的兩張表沒有變動 [after: 1.1]
- [x] 3.2 更新其他參考檔與專案指示區塊，讓各處說法一致：`visual-craft.md`（做完看一輪時對照原則）、`review-report-template.md`（Basis 新增 Design principle 一列與 Limits 的說法）、`proactive-use.md`（沒有方向時沒有原則、不編）、`designer-check.md`（原則屬於設計師決定的範圍並排在影響每個畫面的問題裡）、`feature-change.md`（新增功能時對照原則）、`assets/agent-pointer.snippet.md` 與 `assets/DESIGNER_CHECK.template.md`。完成時 `uiux-director/` 的 Markdown 相對連結檢查為 0 個失效，`node --test scripts/test_install_agent_skills.mjs` 全數通過 [after: 3.1]

## 4. 使用者看得到的說明

- [x] 4.1 更新 `uiux-director/README.md`（能力清單、設計原則怎麼來的段落與好壞對照、文件表、限制）、repo 的 `README.md` 與 `uiux-director/agents/openai.yaml`，讓使用者知道 skill 會起草設計原則、什麼時候用到、沒有原則時會怎樣。完成時 `uiux-director/README.md` 有「設計原則」段落，連結檢查為 0 個失效 [after: 3.2]

## 5. 驗證

- [x] 5.1 檔案層級檢查並把結果寫進 `openspec/changes/add-uiux-director-design-principles/verification-notes.md`：連結檢查、`SKILL.md` 行數與 description 字元數、`node --test scripts/test_install_agent_skills.mjs` 與 `node --test uiux-director/scripts/test_color_check.test.mjs`、`spectra validate`、比較頁範本的掃描與截圖 [after: 4.1]
- [x] 5.2 用全新的 agent 在測試專案（有已確認的設計方向、沒有設計原則）演練兩件事：請它補上設計原則，以及做一個文件沒回答的畫面選擇。由主 session 逐條對照五項測試檢查它起草的原則，並確認回覆在說明結果的那一句點名原則、沒有自編的原則被寫進文件以外的地方；結果與沒驗證到的項目寫進 `verification-notes.md` [after: 5.1]
