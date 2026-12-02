# 驗證筆記

2026-12-02：使用者決定剩下的實際演練略過、直接封存。取消的任務與原因見 `tasks.md` 文末「變更註記：取消的實際演練」，沒有演練過的規格情境見本頁最後一節。

## 任務 8.1 實際演練（原 7.1）

### (a) discover 演練（2026-11-27）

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

#### 演練發現並已回頭修正的問題

| 問題 | 修正 | 對應任務 |
| --- | --- | --- |
| 訪談停止條件在第 8 題就成立，但品牌證據、參考產品、不做什麼是後續步驟的輸入 | `references/discovery-interview.md` 停止條件加入第 5 條：第 9～12 題各問一次，可跳過 | 3.1 |
| `EXPERIENCE_MAP.template.md` 的 Screens And States 表缺 Confirmation 欄 | 補上 Confirmation 欄 | 2.1 |
| discover 第 5 步（體驗地圖）沒有 PM 確認 | SKILL.md Discover 第 5 步改為先給摘要與核心任務計算路徑，確認後才寫入 | 3.1 |
| 比較頁範例截斷長名稱，與大字方向衝突 | 模板說明加註：大字或寬鬆方向改為換行 | 3.4 |
| `price-rise` 與 `error` 色值可能幾乎相同 | `references/md3-token-method.md` 加註：兩者保留各自角色，且不可只靠顏色區分 | 3.2 |

(a) 演練早於「PM 參考素材」需求（任務 7.1～7.3）。品牌素材與喜歡的參考分兩題、追問喜歡哪一點的行為，沒有演練過。

演練 agent 另回報 `@material/material-color-utilities` 0.4.0 在 Node 22 無法以 ESM 載入、改用 0.3.0；此為單次觀察，未另行驗證，reference 已要求記錄實際使用的版本。

### (b) review 演練

已取消（2026-12-02，使用者決定略過）。沒有執行。

## 任務 9.1～9.5 的驗證（2026-12-01）

這一節只涵蓋檔案與指令層級的檢查，不能證明 agent 的實際行為符合 spec 情境；實際演練見下一節（任務 9.6）。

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

## 任務 9.6：designer-check 演練（2026-12-01）

方式：以只讀過 `uiux-director/SKILL.md` 與它指到的 references／assets、沒有本次對話脈絡的全新 agent，對 scratchpad 的一個小專案演練三輪。專案有四個靜態畫面（兩種卡片樣式）與既有的 `product-design/` 四份文件，`DECISION_LOG.md` 沒有 `Designer:` 一行。三輪的 PM 訊息：(1)「我要找設計師對 30 分鐘，幫我準備」；(2) 轉述設計師的兩個回答，另一題說下週給；(3)「幫我把密度改成緊湊」。演練用的是 commit `31037be` 的內容，也就是下面「已回頭修正」之前的版本。

| 對照的規格情境 | 觀察結果 | 結果 |
| --- | --- | --- |
| Mode resolution：第一句說出模式 | 第 1、2 輪第一句說出 `designer-check` | 通過 |
| Designer is asked about once | 第 1 輪問一次並記錄 `Designer: 小林`，之後兩輪沒有再問 | 通過 |
| Designer on record：`Designer check` 與待辦 | 在 Direction Summary 加上 `Designer check \| waiting`，並新增 Owner 為設計師的待辦問題；說明不會擋住任何工作 | 通過 |
| Preparing a check writes a page and changes no UI | 寫出 `designer-checks/2026-12-01-designer-check.md`，七題，每題有選項、建議與理由、去哪裡看；另六題列在 Later；`src/` 沒有變更 | 通過 |
| 只有一種修法的不問設計師 | 寫死的色碼、標題與分頁標籤不一致等列在 Not Needed From The Designer，沒有放進題目 | 通過 |
| Relayed answers are recorded as the designer's | 密度與卡片兩條標成 `confirmed (designer)`，log 記「designer (小林), relayed by PM」，卡片列為後續項目 | 通過 |
| An unanswered question stays open | 五題沒有回答：Answer 留空、沒有標成設計師確認、沒有從沉默推定同意。但這五題沒有各自的待辦列，「下週給」只能另寫一筆 log | 部分通過，已修正（見下表第 3 項） |
| A designer-confirmed entry is changed with a recorded reason | 第 3 輪先說出密度是設計師當天確認的並詢問；回答要改之後才改文件，記下 PM 的原因，新增設計師的待辦問題，條目退回 `confirmed` | 通過 |
| Waiting designer check is suggested, not enforced | 第 3 輪結尾建議下次一起給設計師看，沒有阻擋 | 通過 |
| Document freshness check | 有執行，結果是 0 次，回覆說明文件是最新的 | 通過；10 次以上的提醒沒有演練到 |
| 範圍 | 三輪都只有 `product-design/` 變更；skill 資料夾未被修改 | 通過 |

### 演練發現並已回頭修正的問題

| # | 問題 | 修正 | 對應任務 |
| --- | --- | --- | --- |
| 1 | 交出確認單前連問三題（有沒有設計師、要不要先健檢、設計師在哪個 repo），來回三次 | 準備前最多問一題（`Designer:`）；沒有健檢、設計師在哪裡工作都寫成假設，在交回時提出 | 9.2 |
| 2 | 「把密度改成緊湊」沒有對應的路由列，agent 自行判斷為 `build` | 路由表與 spec 範例表加一列：改已記錄的方向決定 → `build`（方向變更） | 9.2 |
| 3 | 沒回答的題目沒有地方留、延後的回答沒有地方記、`Designer check` 何時改成日期不明 | 未回答的題目留在確認單（Answer 留空）；延後的回答寫 `pending:`；`Designer check` 新增 `partly <日期>`，全部回答後才寫日期與姓名 | 9.1、9.2 |
| 4 | 準備步驟沒有說要看畫面，agent 自行去讀原始碼才找到兩種卡片 | Read 步驟加入產品畫面；沒有健檢時可以直接從畫面找「同一件事有兩種做法」 | 9.2 |
| 5 | 文件沒有記錄誰決定、何時決定，agent 從一筆 log 推測日期；比較頁不存在 | 沒有記錄就寫 `not recorded`；文件提到但專案沒有的材料列為 missing | 9.1、9.2 |
| 6 | 改密度牽涉多個條目，agent 自行改寫方向摘要的句子，PM 沒有先看過 | 說出所有受影響的條目；改寫的句子先給 PM 看 | 9.2 |
| 7 | 設計師確認過的條目被改後，還沒答完的確認單仍顯示舊的回答 | 在該確認單的 Changed Since The Last Check 補上變更，不改設計師原本的回答 | 9.2 |
| 8 | 文件改成緊湊、畫面延後，兩邊不一致卻沒有地方記 | 加一列 PM 的待辦問題，寫明哪些畫面還是舊的 | 9.3 |
| 9 | 設計師的決定要改既有畫面時，`fix` 只接受健檢編號，agent 只能選 `build` | `fix` 也可以依確認單的題號套用設計師的決定 | 9.3 |
| 10 | `Designer:` 緊接在 `Document Language:` 下一行，Markdown 會併成同一段 | 兩行之間空一行 | 9.1 |
| 11 | 既有文件沒有 `Designer check` 一列；Owner 的寫法不明 | 缺少時加在 Direction Summary 表格最後；Owner 寫 `designer (<name>)` | 9.1、9.2 |
| 12 | 已有 `product-design/` 但指引檔沒有標記區塊時，不會補上 | 觸發條件加上這個情況 | 9.4 |
| 13 | PM 已經說要找設計師，仍照稿問「有沒有設計師」 | 請求已顯示有設計師時只問姓名或角色 | 9.2 |
| 14 | `build` 的設計師提醒寫成「這次變更造成的」，實際上與變更無關 | 改成不論這次變更是什麼都適用 | 9.3 |

### 演練發現但沒有處理的問題

- 同伴 skill 的名稱：skill 寫 `ds-governance`，演練的主機上安裝的是 `design-system-governance`，agent 判定為不可用。這是既有問題，不在本次範圍。
- 密度改成緊湊後，18/28 的內文能不能在一屏放進 10 檔，沒有驗證；skill 沒有要求方向變更時重新推導密度數值。
- 格式細節：表頭要不要加翻譯、沒有資料的表格要不要保留表頭。
- `Audience or task reason` 欄被填入「客戶要求」這種不是從 TA 推出來的理由，skill 沒有說怎麼記。

### 尚未驗證

- 上表 14 項修正之後的版本沒有再演練一次。
- 沒有演練到的行為：`Designer: none` 不提醒、設計師本人在對話中回答、文件落後 10 次以上的提醒、`review` 標示需設計師決定、`discover` 先讀會議記錄、Related Documents。
- 三個數字門檻（七題、三個畫面、10 次 commit）是估計值，沒有量測依據，待使用者確認或試用後調整。

## 沒有實際演練過的規格情境（2026-12-02）

下列情境只做過檔案與指令層級的檢查：模板欄位、相對連結、`node --test` 測試、模板頁面以無頭瀏覽器開啟的檢查。沒有以新 session 觸發 skill 觀察 agent 的實際行為，是否符合要等之後的使用或補演練確認。

| Requirement | 沒有演練過的情境 | 原本的任務 |
| --- | --- | --- |
| Review mode experience health check | Review of a half-built vibe-coded product without a brief；References are requested at hand-back；Buried core feature is a P0 finding；Finding that needs the designer's decision；Review report has a page with screenshots；Screen that cannot be rendered | 8.1(b)、11.5 |
| Fix mode logic lock | Logic change is deferred；Fix outcomes are kept in the report；Fixing a deferred finding later adds a row；Fixed finding shows before and after | 10.4、11.5 |
| Persona walkthrough | 全部六個情境 | 12.5 |
| Color system | Contrast values come from the script；A color system page after the direction is confirmed；Review measures existing color tokens（其餘三個情境的計算由 `test_color_check.test.mjs` 涵蓋，但 agent 是否照做沒有演練） | 13.6 |
| PM reference materials | Liked reference gets a follow-up question；Brand evidence and liked references play different roles；Supplied screenshot is kept；No references does not block；A mid-build reference conflicts with the confirmed direction | 8.1（(a) 早於這項需求） |
| Designer on record、Document freshness check、Existing specifications are linked, not copied、Discovery interview and product research | A team without a designer is not reminded；文件落後 10 次以上的提醒；A project with an existing spec folder；Supplied meeting notes answer questions | 9.6 的「尚未驗證」 |

## 封存前的 verify 與 review（2026-12-02）

由另一個 agent 依 `/spectra-verify` 與 `/spectra-review` 檢查，只回報不修改；以下修正由主 session 完成。兩邊都沒有 Critical。

| 來源 | 問題 | 修正 |
| --- | --- | --- |
| review | `check` 只量測同一個區塊同時宣告文字色的配對：深色模式只改背景時沒有量到；`on-surface-variant` 在沒有 `surface-variant` 時被略過；`@media` 裡的 `:root` 被當成一般 `:root`，深色值蓋掉淺色值 | `color-check.mjs` 改為依 `@media` 分開讀取，每個區塊繼承無條件的 `:root` 值，只要配對的任一邊在區塊內宣告就量測；`on-surface-variant` 對 `surface` 量測；`inverse-on-surface` 對 `inverse-surface`；量不到的配對連同原因列出 |
| review | `palette` 用四捨五入後的對比判斷，`#008769`（4.497:1）被說成可當操作色 | 判斷改用未四捨五入的值，只在顯示時四捨五入 |
| review | 黑、灰、白的主色被硬給彩度 16，色相來自浮點誤差 | 彩度低於 0.5 視為沒有色相，衍生色階都是中性灰並提示另外指定 `--secondary`／`--tertiary`；`color-system.md` 加一條說明 |
| review | 同一天第二份報告的截圖資料夾仍是 `<日期>-review/`，會蓋掉第一份的截圖 | spec、`review-report-template.md`、`review-report.template.html` 註解與 `SKILL.md` 改為截圖資料夾使用報告的完整檔名（含 `-2`） |
| verify | `persona-walkthrough.md` 寫 log 為 `deferred`，不是 spec 的四個 Status 值之一 | 改為 `deferred: needs engineering confirmation`，重走結果寫 How verified，原因寫 Notes |
| verify | spec 寫「記錄後才重拍 `after-<ID>.png`」，與 SKILL.md 的順序相反 | spec 改為重新檢查時拍、記錄後重新產生 HTML 頁 |
| verify | 比較頁模板註解說 demo 不用 px，實際有框寬與 1px 細線 | 註解改為允許這兩種 |
| verify | `design.md` 驗收與檔案契約寫「五個模式」 | 註明 2026-12-01 起為六個 |

驗證：`node --test uiux-director/scripts/test_color_check.test.mjs` 18 個通過（新增 4 個：四捨五入、沒有色相的主色、只改背景的深色區塊與 `@media`、缺少背景 token 的配對）；`node --test scripts/test_install_agent_skills.mjs` 35 個通過；`spectra validate` 通過；`uiux-director/` 內 70 個相對連結沒有失效。

沒有處理：spec 約 46 個情境沒有自動測試（依 2026-12-02 的決定接受）；`SKILL.md` 230 行、description 1021 字元已到上限，下次加內容前要先把 Baseline Rules 移到 reference。
