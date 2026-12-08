## 1. 動效的方法與記錄位置

- [x] 1.0 查證 Material Design 3 的動效 token 數值（時間 short1 到 extra-long4、easing 各組曲線），來源是 material-web 的 `_md-sys-motion.scss`，結果記在 design.md
- [x] 1.1 新增 `uiux-director/references/motion-design.md`，對應規格 Motion design direction 與 Motion check after building：寫出動效的五種工作、用四個面向描述的動效性格與感覺詞對照表、動效計畫的欄位、常用做法、工藝規則、reduce-motion 與安全、怎麼做與三種檢查深度、MO1 到 MO10 的檢查清單、review 的嚴重度。依設計決定「動效有自己的參考文件與檢查清單（MO1–MO10），不併進視覺工藝清單」、「每個動效都要有五種工作之一」與「檢查方式分三層，並且要說清楚做到哪一層」。完成時 `check_links.py uiux-director` 回報 0 個失效連結，檔案中 MO1 到 MO10 各出現一次定義
- [x] 1.2 擴充 `uiux-director/references/md3-token-method.md` 的 Motion 段落（已查證的 token 名稱與數值、進場／離場／畫面上變化各用哪一組 easing、對應既有動效 token、起始組合包含動效 token、review 檢查寫死的時間與曲線）與 `uiux-director/assets/DESIGN_DIRECTION.template.md` 的 Motion 段落（性格、招牌動效、不動的東西、token 表、動效表含工作、移動的東西、reduce-motion 欄位）。依設計決定「動效計畫放在既有的第八項決策底下，不新增文件」。完成時模板的第 8 項決策名稱與編號不變，舊的三欄動效表仍能照新欄位補齊 [after: 1.1]

## 2. 設計方向比較頁會動

- [x] 2.1 `uiux-director/assets/direction-comparison.template.html` 每個候選在自己的 token 區塊定義動效時間與 easing token，按下範例畫面的主要按鈕會以該候選的動效開啟一個面板並可關閉；沒有操作時頁面上沒有任何動畫或轉場在跑；reduce-motion 時改用淡入或直接切換；每個候選列出動效性格。對應規格 Motion design direction 的三個情境，依設計決定「比較頁的示範畫面可以操作一個變化來看動效」。完成時 `node anti-ai-style/scripts/scan_ai_tells.mjs` 對模板回報 0 個候選，無頭瀏覽器在 1440 寬、`#no-color`、375 寬 iframe 三種情況下都能渲染出關閉與開啟兩種狀態 [after: 1.2]
- [x] 2.2 `uiux-director/references/design-direction.md` 寫明候選要有動效性格、範例畫面要能播放一個核心任務的變化、PM 的選擇確認了哪些動效項目、沒展示的列為 `unconfirmed`；第 8 項決策的問題改成對應動效計畫。完成時文件裡第 8 項的名稱與編號不變 [after: 2.1]

## 3. 各模式的動效步驟

- [x] 3.1 `uiux-director/SKILL.md` 加入動效設計師的角色、`discover` 的候選動效性格、`build` 的動效步驟、`review` 的動效檢查、`fix` 的範圍、配套 skill 表格中 `storybook-product-prototype` 的動效欄位、Stops 的「不為動畫延後操作」、Resource Map 的新檔案，description 加入動效觸發詞。對應規格 Motion in build and fix 與 Motion checks in review，依設計決定「先用專案現有的動畫方法，不擅自加套件，不為動畫改邏輯」與「模式對照表不改」（Mode resolution 表格維持原樣）。完成時 `wc -l` 不超過 230 行、description 不超過 1024 字元且仍包含規格 Installable skill identity 要求的八個詞 [after: 1.1]
- [x] 3.2 更新其他參考檔與指示區塊：`visual-craft.md`（Motion Character 段落與「動效不在清單」的句子改成指向 `motion-design.md`）、`proactive-use.md`、`designer-check.md`、`review-report-template.md`、`feature-change.md`、`assets/agent-pointer.snippet.md`。完成時 `grep -rn "Motion is not in the checklist" uiux-director` 沒有結果，`check_links.py uiux-director` 回報 0 個失效連結 [after: 3.1]

## 4. 說明文件

- [x] 4.1 更新 `uiux-director/README.md`（能力清單、動效段落、限制）、repo 的 `README.md` 與 `uiux-director/agents/openai.yaml`，讓使用者知道 skill 會設計動效、怎麼檢查、哪些情況看不到動效播放。完成時 `uiux-director/README.md` 不再出現「動態效果不在清單內」 [after: 3.2]

## 5. 驗證

- [x] 5.1 檔案層級檢查並把結果寫進 `openspec/changes/add-uiux-director-motion-design/verification-notes.md`：連結檢查、行數與字元數、`node --test scripts/test_install_agent_skills.mjs` 與顏色測試、`spectra validate`、比較頁模板的渲染截圖（關閉、開啟、reduce-motion、開啟過程的中間影格）與掃描結果 [after: 4.1]
- [x] 5.2 用全新的 agent 在測試專案跑一次 `build`（專案的 `DESIGN_DIRECTION.md` 有動效計畫，要求做一個底部面板），確認產出的程式用動效 token、寫明屬性、離場不比進場慢、有 reduce-motion 規則、沒有新增相依套件，回覆裡用一句話說明動效檢查做到哪一級；結果與沒驗證到的項目寫進 `verification-notes.md` [after: 5.1]
