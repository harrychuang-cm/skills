# 驗證筆記：任務 8.1 實際演練（原 7.1）

## (a) discover 演練（2026-11-27）

方式：以只讀過 `uiux-director/SKILL.md` 與其 references／assets、沒有本次對話脈絡的全新 agent，在 scratchpad 的空 git repo 觸發 `/uiux-director 我想做一個給退休族看存股的 App`。第一輪回覆讓它停下等待；之後提供預先寫好的 PM 回答清單，清單以外的問題要求它停下來問。

| 對照的規格情境 | 觀察結果 | 結果 |
| --- | --- | --- |
| Mode resolution：第一句說出模式 | 第一句為「這次用 `discover`（探索）模式」 | 通過 |
| Document language selection：先問語言、繁中為第一個推薦預設 | 第一輪只問語言，選項順序為繁體中文（建議預設）、English、其他；記錄 `Document Language: zh-Hant (繁體中文)` | 通過 |
| Heading form：英文正規標題加全形括號註記 | 例如 `## Direction Summary（方向摘要）` | 通過 |
| Discovery interview：一次一題 | 第 2～10 則訊息各只問一題，每題附建議答案；已被回答的題目會說明採用哪個答案後跳過 | 通過 |
| 摘要確認後才寫入 | 摘要經「確認」後才寫 `PRODUCT_BRIEF.md`；研究經確認後才補研究摘要 | 通過 |
| Research：來源連結、不捏造、打不開的不引用 | 使用 WebSearch／WebFetch，所有參考產品與慣例附 URL；403 的來源未引用並列入研究限制 | 通過 |
| Design direction comparison：2～3 個候選、同一畫面、每個至少兩個參考產品 | 三個候選，皆以「持股總覽」示範並附參考產品；anti-ai-style 掃描 0 個候選 | 通過 |
| Density profile：由 TA 推導、有數值 | 選定方向 C：內文 20px、全產品最小字 18px；首屏可見項目以 headless Chrome 實測 | 通過 |
| Material Design 3 token method：不沿用 baseline | 主色 `#155A8F`，由受眾與台股慣例推導；`#6750A4` 只出現在 Not Doing；palette 來源記錄為 `@material/material-color-utilities`（版本已記錄） | 通過 |
| Durable documents：四份文件、未確認標示 | 四份文件與比較頁皆產生；推論內容標 `unconfirmed` 並列入 Open Questions | 通過 |
| Agent instruction pointer：兩個檔都不存在時先問 | 停在「要建立 `AGENTS.md`、`CLAUDE.md` 還是兩個都建？」，未寫入任何指引檔 | 通過 |
| 範圍 | 所有產出都在演練 repo 的 `product-design/` 內，cm-skills 未被修改 | 通過 |

### 演練發現並已回頭修正的問題

| 問題 | 修正 | 對應任務 |
| --- | --- | --- |
| 訪談停止條件在第 8 題就成立，但品牌證據、參考產品、不做什麼是後續步驟的輸入 | `references/discovery-interview.md` 停止條件加入第 5 條：第 9～12 題各問一次，可跳過 | 3.1 |
| `EXPERIENCE_MAP.template.md` 的 Screens And States 表缺 Confirmation 欄 | 補上 Confirmation 欄 | 2.1 |
| discover 第 5 步（體驗地圖）沒有 PM 確認 | SKILL.md Discover 第 5 步改為先給摘要與核心任務計算路徑，確認後才寫入 | 3.1 |
| 比較頁範例截斷長名稱，與大字方向衝突 | 模板說明加註：大字或寬鬆方向改為換行 | 3.4 |
| `price-rise` 與 `error` 色值可能幾乎相同 | `references/md3-token-method.md` 加註：兩者保留各自角色，且不可只靠顏色區分 | 3.2 |

(a) 演練早於「PM 參考素材」需求（任務 7.1～7.3）。品牌素材與喜歡的參考分兩題、追問喜歡哪一點的行為，要在 (b) 或下一次 discover 演練時確認。

演練 agent 另回報 `@material/material-color-utilities` 0.4.0 在 Node 22 無法以 ESM 載入、改用 0.3.0；此為單次觀察，未另行驗證，reference 已要求記錄實際使用的版本。

## (b) review 演練

待使用者提供 Vibe Coding 做到一半的專案路徑。除了原本的對照項目，也要確認交回報告時會詢問參考素材，且確認問題仍不超過三題。

## 任務 9.1～9.5 的驗證（2026-12-01）

這一節只涵蓋檔案與指令層級的檢查。`designer-check` 還沒有以新 session 實際演練（任務 9.6），下表沒有任何一項能證明 agent 的實際行為符合 spec 情境。

| 檢查 | 做法 | 結果 |
| --- | --- | --- |
| 模板都寫明 `confirmed (designer)` | `grep -c "confirmed (designer)" uiux-director/assets/*.template.md` | 五份模板各 1 處；`agent-pointer.snippet.md` 1 處 |
| 相對連結 | node 指令掃描 `uiux-director/` 內 16 份 Markdown 與 repo `README.md` 的 uiux-director 段落 | 44 個連結，0 個失效 |
| 安裝腳本 | `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run`，以及同指令換成 `anti-ai-style` | 兩者都印出安裝目的地，無錯誤 |
| 安裝腳本測試 | `node --test scripts/test_install_agent_skills.mjs` | 35 個測試全數通過 |
| change 結構 | `spectra validate add-uiux-director-skill` | valid |
| 路由表與 spec 一致 | 人工比對 SKILL.md 路由表新增的一列與 spec 的 default mode selection 範例 | 文字相同 |
| SKILL.md 長度 | `wc -l uiux-director/SKILL.md` | 226 行，在 230 行內 |
| `agents/openai.yaml` 的鍵 | 與 `anti-ai-style/agents/openai.yaml` 的鍵逐行比對 | 相同 |
| managed block 新內容不重複 | 在 scratchpad 建含既有內容的 `AGENTS.md`，依 SKILL.md 的規則套用 snippet 兩次 | START 與 END 標記各 1 個，原內容未變 |
| 文件過期檢查的兩個 git 指令 | 在一個真實 repo 的 main 上執行，以該 repo 的規格資料夾代入 `product-design` | 得到最後一次更新的 commit 與日期（2026-09-18），以及之後 156 次非 merge commit；依規則會觸發一句提醒 |

### 尚未驗證

- `designer-check` 的三個情境（準備確認單、記錄轉述的回答、沒回答的題目維持未決）與 Designer-confirmed entries 的情境，待任務 9.6 演練。
- `Designer:` 只問一次、`none` 不提醒、`build` 在三個以上畫面時提醒，待演練。
- 三個數字門檻（七題、三個畫面、10 次 commit）是估計值，沒有量測依據，待使用者確認或試用後調整。
