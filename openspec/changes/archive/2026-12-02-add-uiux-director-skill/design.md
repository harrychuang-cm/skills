## Context

`uiux-director/` 目前只有一份未進 git 的 `SKILL.md` 草稿：frontmatter 為 `name: design-director-avatar`，內容是三種模式加上去 AI 味禁止清單、柔性護欄、自我審查與寫死的占位 Tokens／元件清單。它有三個結構性問題：

1. 安裝腳本 `scripts/install_agent_skills.mjs` 在列舉 skill 時要求 frontmatter `name` 等於資料夾名稱，不符就整體失敗；目前裝任何 skill 都會報錯 `SKILL.md name "design-director-avatar" must match folder name "uiux-director".`
2. 「背景追蹤變更」與「匯出規格」只存在對話中，換 session 就消失，無法讓之後的 AI 依同一份方向設計與開發。
3. 去 AI 味與 token／元件治理和 repo 既有的 `anti-ai-style`、`ds-governance` 重疊，且以寫死清單取代從專案偵測。

使用者（PM 與設計主管）要的兩個情境：0→1 探索時逐步釐清 TA、產品目的、設計風格與呼吸感並寫成文件；以及 vibe coding 做到一半時，由「設計總監」健檢體驗，特別是不讓使用者迷路、不把重點功能藏太深，同時保留隨時增刪功能的彈性。

已確認的使用者決定：文件放目標專案 `product-design/`；文件語言第一次詢問、預設繁體中文；設計方向比較頁放第一階段，且要提供參考案例與 demo；design token 採用 Google Material Design 3 的方法（實作前補充）；過程中要詢問 PM 想參考的品牌網站、App 或截圖，review 不加第四題、改在交回報告時詢問（實作後補充）。

2026-12-01 補充：使用者要求依現有專案看到的協作問題優化這個 skill。問題有三個：設計師不在做決定的流程裡（所有確認都由 PM 完成）；設計師調過的地方被改掉時沒有紀錄也沒有告知；「先改文件再改產品」只靠約定，文件落後時沒有提醒。下面「設計師確認是第六個模式」起的五個決定是 AI 依這個要求提出的做法，其中的數字門檻（七題、三個畫面、10 次 commit）都是估計值，尚未由使用者逐項確認，列在 Open Questions。

repo 內既有的 MD3 慣例：`design-system-extractor/references/token-architecture.md` 已使用 `--md-ref-*`／`--md-sys-*`／`--md-comp-*` 三層命名；使用者本機另裝有 `figma-m3-variables`（不在本 repo），以 `ref/`／`sys/`／`comp/` 管理 Figma Variables，並提供 M3 色彩角色、typescale、shape scale、spacing ladder、elevation 與 state layer 的詞彙。

## Goals / Non-Goals

**Goals:**

- 讓 PM 能用五個模式完成「釐清 → 定方向 → 做畫面 → 健檢 → 修正 → 增刪功能」的循環。
- 所有決定落在 `product-design/` 四份文件，之後任何 agent（Claude Code、Codex、Cursor）都能接手。
- 把「不迷路」與「功能深度」變成可逐項檢查、可量化的規則。
- 把「呼吸感」變成由 TA 推導、有具體數值的密度設定。
- 提供附真實參考案例與自家畫面 demo 的方向比較頁，讓 PM 用看的選。
- 修復安裝腳本因名稱不符而全部失敗的問題。
- PM 手上的參考素材（品牌素材、喜歡的網站／App／截圖）能被主動問到、被理解成具體決策，並留在專案裡。
- 設計 token 決策以 MD3 三層方法記錄，命名與 extractor、figma-m3-variables 一致，讓設計方向可以直接接到 token 實作。
- 團隊有設計師時，設計師在方向還能改的時候就看到、能做決定，決定和 PM 的一樣被記錄；設計師確認過的地方被改動時留下原因，設計師看得到。
- 文件落後產品時會被說出來，不靠人記得更新。

**Non-Goals:**

- 不把設計師確認做成閘門：等待設計師確認不阻擋任何模式。
- 不做 pre-commit hook 或 CI 檢查來強制更新文件（列為後續）。
- 不通知設計師（不寄信、不發訊息）；設計師從確認單與 `DECISION_LOG.md` 的待辦問題得知變更。

- 不做自動計算功能深度的腳本（從 routes 推算步數需依框架處理，列為第二階段）。
- 不重做 `anti-ai-style` 的 tell 目錄或掃描器，也不重做 `ds-governance` 的 token／元件閘門；只呼叫並在缺席時提供精簡底線。
- 不產生 Storybook 原型、PRD、UI Flow 或 Production Handoff；這些交給 `storybook-product-prototype`。
- 不串接真實資料、不修改資料流、state 管理、API 呼叫或事件邏輯。
- 不建立任何特定產品的 token 或元件清單。
- （已被「配色由色彩系統方法與檢查腳本負責」取代，2026-12-02）原為：不內附 tonal palette 產生腳本。現在內附零依賴的 `scripts/color-check.mjs`；Material Theme Builder、`@material/material-color-utilities` 或設計師提供的 palette 仍可使用並記錄來源。
- 不在 Token Gate 核准前寫入任何 token 檔；不把既有的非 MD3 token 系統遷移成 MD3。
- 不要求畫面使用 Material 元件庫或呈現 Google 產品外觀。

## Decisions

### 文件放在目標專案 product-design/ 四份文件

決定：在目標專案建立 `product-design/PRODUCT_BRIEF.md`、`DESIGN_DIRECTION.md`、`EXPERIENCE_MAP.md`、`DECISION_LOG.md`，另有 `direction-comparison.html` 與 `reviews/` 子資料夾。

理由：與 `design-system-extractor` 的 `design-system/` 並列、分工清楚——一個記「產品要什麼」，一個記「元件長怎樣」。拆成四份是因為讀者與更新頻率不同：brief 很少變、direction 偶爾變、experience map 每次增刪功能都變、log 只追加。

替代方案：單一 `PRODUCT_DESIGN.md`——檔案會快速膨脹，增刪功能時容易誤改方向段落；放進 `design-system/`——會與 extractor 的稽核腳本與檔案契約混在一起。

### 文件語言首次詢問並記錄在 DECISION_LOG

決定：第一次建立 `product-design/` 前詢問一次，選項順序為繁體中文（預設推薦）、English、其他；記錄為 `Document Language: zh-Hant (繁體中文)` 一行於 `DECISION_LOG.md` 開頭，存在且可辨識就不再問。

理由：使用者明確要求先問、預設中文。沿用 `design-system-extractor` 的 Report Language 模式（記錄格式、缺漏或無法辨識視為首次、切換要記錄且不重寫既有段落），讓 repo 內行為一致。預設不跟隨對話語言，因為使用者指定中文為預設。

### 標題沿用英文正規名稱加語言註記

決定：文件的章節標題與表頭固定英文正規名稱，非英文時在後面加全形括號註記（例如 `## Target Users（目標使用者）`），內文用文件語言。

理由：第二階段的步數檢查腳本與其他 agent 需要穩定的錨點；PM 仍能直接讀懂。與 extractor 的雙語標題規則一致。

替代方案：全中文標題——之後的腳本需要多語系對照表，且切換語言會讓錨點失效。

### 五個模式與預設路由

決定：`discover`、`build`、`review`、`fix`、`feature-change`。使用者明講的模式優先；沒講時依請求意圖、`PRODUCT_BRIEF.md` 是否存在、目標是否已有 UI 判定（見 spec 的範例表），並在第一句回覆說出所選模式。

理由：對應使用者的兩個情境（0→1 用 discover／build、做到一半用 review／fix）與共用的增刪功能需求。把 review 與 fix 分開，延續原草稿「先出健檢報告、PM 確認再動手」的精神，並讓 review 可以保證不改程式碼。

替代方案：保留原草稿的探索／收斂／健檢三模式——「收斂模式」實質是交接到設計系統與 Storybook，已有專責 skill，且不涵蓋 0→1 的 TA 釐清與增刪功能。

### 步數計算定義與預設門檻

決定：一步 = 從產品入口畫面起，一次導航動作（點擊、輕觸、開啟選單、選取列表項目），算到「任務主要操作出現的畫面」為止。核心任務 ≤2 步、次要功能 ≤3 步，可在 `EXPERIENCE_MAP.md` 覆寫並寫明原因。核心任務若只能從溢出選單（⋯／更多）、設定頁或僅 hover 才出現的控制項進入，不論步數一律不通過。

理由：「功能藏太深」需要可重複的計算方式，否則每次健檢結論不同。算到「主要操作出現」而非「任務完成」，是為了不把表單填寫步驟算進導航深度。門檻是常見的產品經驗值（估計值，非量測），因此允許覆寫；之後可用真實使用數據或易用性測試驗證後調整。

### 呼吸感用密度檔位與數值表達

決定：`DESIGN_DIRECTION.md` 用密度檔位（compact／regular／spacious）加六個數值表達呼吸感：間距階層、相關元素間距、區塊間距、內文字級與行高、內容最大寬度、首屏可見主要項目數；每個數值寫出服務的 TA 或任務理由。只用「高級、現代、乾淨」等外觀詞辯護的選擇一律退回重推。每個密度檔位同時寫成 MD3 用語：元件高度的 M3 density scale、spacing ladder 標籤（`gap-stack-xs`、`md` 等）、內文用的 typescale role，以及依 window size class 的版面邊距（寬度小於 600px 用 16px，其餘 24px，除非方向寫明理由）。

理由：`anti-ai-style` 把「虛胖留白」列為 AI 味；呼吸感若等於「多留白」會與它衝突。從 TA 與任務推導（例如年長投資人偏寬鬆、專業交易員偏緊湊），才能同時讓畫面有呼吸感又不像模板。六個數值可被之後的 AI 照做、也可被健檢核對。`DESIGN_DIRECTION.md` 的其他段落沿用 `anti-ai-style/references/decisions.md` 的八項決策格式，讓 anti-ai-style 直接把它當作已記錄的 Design Direction。

### 設計方向比較頁：參考案例加自家畫面 demo

決定：提供 `assets/direction-comparison.template.html`，單檔、無外部網路依賴、寬螢幕並排、窄螢幕堆疊。每個候選方向一欄：一句話摘要、密度數值、key color 與主要 MD3 sys 選擇（色彩角色、typescale role、shape scale、density scale）、至少兩個真實參考產品（名稱、來源連結、借什麼、不借什麼）、以及同一個產品畫面在該方向下的 demo。demo 優先用 PM 自己的畫面；0→1 沒有畫面時，用 brief 的核心任務畫面加擬真領域內容。參考案例只放連結，不嵌入第三方截圖，除非是 PM 提供的。每個候選是一組 `--md-sys-*` 值加上指向它們的 `--md-comp-*` 槽位（例如列表列距用哪一級間距、主按鈕用哪一級圓角——這類「選哪一級」的決定在 MD3 屬於 comp 層），套在該欄的外層 class 上；demo 的 markup 與樣式只用 `var(--md-sys-*)` 與 `var(--md-comp-*)`，同一份 markup 換一組值就呈現另一個方向。

理由：使用者要求給 PM reference 與 demo。呼吸感與風格用文字很難對齊，同一個畫面並排比較最直接；用 PM 自己的畫面才看得出對自家產品的影響。只放連結避免散布第三方素材。比較頁本身也必須遵守去 AI 味規則，否則示範會自相矛盾。

替代方案：產生 Figma frame——需要 Figma 權限且 PM 不一定會用；只用文字 moodboard——無法傳達密度差異。

### 設計 token 採用 Material Design 3 三層方法

決定：`DESIGN_DIRECTION.md` 新增 `Material Design 3 Token Plan` 段落，以 Ref → Sys → Comp 三層記錄 token 決策。程式碼命名 `--md-ref-*`／`--md-sys-*`／`--md-comp-*`（key color 的 palette 預設 `--md-ref-palette-{key}-{tone}`，其他顏色沿用 extractor 的 `--md-ref-color-{hue}-{tone}`；目標專案已有命名慣例時從之），Figma 命名 `ref/`／`sys/`／`comp/`。色彩：由證據選 key color → tonal palette → M3 sys color roles；M3 沒有的領域語意（例如台股紅漲綠跌）用具名 extension role（`--md-sys-color-price-rise`），不挪用 `error`。字級用 M3 typescale roles、圓角用 shape scale、層次用 surface-container 與 elevation level、互動用 state layer opacity、密度用 density scale 與 spacing ladder。細節寫在新的 `references/md3-token-method.md`。

理由：使用者指定 design token 採 MD3 方法。repo 的 extractor 已用 `--md-*` 三層命名，figma-m3-variables 用同一套詞彙管理 Figma，三者對齊後，PM 定下的方向可以直接交給 extractor、ds-governance 或設計師的 Figma 流程，不需要再翻譯一次。MD3 的角色詞彙（primary／surface-container／on-surface-variant 等）也比「主色、背景、次要文字」更精確，讓之後的 AI 不會各自發明名稱。

替代方案：自訂兩層 token（primitive + semantic）——與 repo 其他 skill 的三層命名不一致，交接時要重新對應。

### MD3 是方法不是外觀

決定：只採用 MD3 的 token 結構與角色詞彙，不採用它的預設外觀。M3 baseline 主色 `#6750A4` 與 Roboto 只有在證據或 PM 明確選擇時才使用，且記錄來源；不要求使用 Material 元件庫。

理由：`anti-ai-style` 把未經選擇的靛紫色系列為 AI 味，M3 baseline 紫色正好落在這一類；照單全收會讓所有產品長得像 Google 範例。把「方法」和「外觀」分開，產品仍能依 TA 有自己的樣子。

### 既有 token 系統優先對應，沒有時經 Token Gate 提議 MD3 起始 token

決定：目標專案已有非 MD3 token 系統時，在 `DESIGN_DIRECTION.md` 寫一張 MD3 角色 → 既有 token 的對應表，不另建 `--md-sys-*` 平行系統；完全沒有 token 系統時，build 需要 token 時依 `ds-governance` Token Gate 列出最小的 MD3 起始 sys token 清單與值，核准後才寫檔。build 與 fix 產出的 UI 只引用 sys 或 comp token，不直接用 ref token 或字面值；review 把字面值與直接引用 ref token 列為發現。

理由：`ds-governance` 的規則是沿用既有 token 關係、不建立平行系統；強制遷移既有專案到 MD3 會變成大型重構，超出 PM 這個 skill 的範圍。對應表讓 MD3 詞彙仍能用在既有專案上。

### 參考素材分成品牌證據與方向參考

決定：discover 訪談把原本的「品牌證據」與「參考產品」兩題改成：(1) 自家品牌素材（品牌色、logo、品牌規範、既有產品、Figma），屬權威順序中的設計證據，直接決定 key color 與字體；(2) PM 喜歡的網站、App 或截圖，屬方向參考，必須追問「喜歡它哪一點」，再整理成借什麼／不借什麼並對應到八項決策。`PRODUCT_BRIEF.md` 新增 `PM References` 段落（Brand Materials 與 Liked References 兩張表）；PM 提供的截圖存到 `product-design/references/`，比較頁可直接放。詢問時點：discover 訪談、提出比較頁時再問一次、PM 任何時候丟進參考都當方向參考處理；會改變已確認條目時先問並記錄。PM 沒有參考就用研究找到的案例，不阻擋。

理由：PM 常有「我喜歡某某 App 的感覺」這類素材，但原本的題目偏向競品，也沒有主動要截圖；只在開頭問一次，又會錯過 PM 看到比較頁後才想起的參考。兩種參考份量不同：自家品牌是證據，喜歡的參考只是方向，若不追問喜歡哪一點，AI 容易整個照抄外觀，變成另一種模板，甚至抄到他牌識別。

替代方案：只把參考當成研究的起點——無法表達 PM 的偏好，也不會留下紀錄。

### review 不加第四題，交回報告時再問參考

決定：review 維持最多三題確認（TA、目的、核心任務），參考素材的問題放在交回健檢報告時，與「要修哪幾項」一起問，且不計入三題。

理由：review 的價值在快速拿到報告；健檢本身不需要參考素材，但 fix 動到視覺前需要。放在交回時問，健檢不被拖慢，修正又能拿到方向。

### 交由既有 skill 負責去 AI 味、token、原型

決定：視覺 AI 味判斷交給 `anti-ai-style`（build 用 prevent、review 用 review），token 與共用元件交給 `ds-governance`，Storybook 原型與交接文件交給 `storybook-product-prototype`（把 `product-design/` 文件帶入其 PRD 訪談）。在 `scripts/skill-dependencies.json` 登記 `anti-ai-style` 與 `ds-governance` 為 `support`。Figma Variables 的工作在 `figma-m3-variables` 可用時交給它；它不在本 repo，安裝腳本會因找不到依賴而失敗，所以不登記。skill 內只保留一份精簡底線（漸層／毛玻璃／卡片包卡片／裝飾 emoji／敷衍假資料／無故置中），在同伴 skill 缺席時使用並明說。刪除原草稿寫死的 Tokens 與元件清單。

理由：避免兩份規則各自演化而衝突；`anti-ai-style` 的規則以證據判斷、有掃描器，比原草稿的禁止清單完整。用 `support` 而非 `required`，因為缺席時仍可用底線完成工作。

### 用 managed block 讓後續 AI 讀取 product-design

決定：第一次建立 `product-design/` 後，在目標專案根目錄已存在的 `AGENTS.md` 與 `CLAUDE.md` 中寫入 `<!-- uiux-director:START -->` … `<!-- uiux-director:END -->` 區塊，內容是「做 UI 前先讀 `product-design/` 四份文件；有衝突時以已確認的條目為準」。重跑時取代區塊、不重複、不動區塊外內容。兩者都不存在時先問使用者要建哪一個。

理由：文件本身不會被自動讀取，需要入口。沿用 repo 既有的 managed block 慣例（安裝腳本的 `--record-usage` 也用標記區塊）。兩者都不存在時詢問，是因為不同 agent 讀不同檔案，且建立新的根目錄指引檔屬於使用者的決定。

### 健檢報告存檔到 product-design/reviews/

決定：review 報告寫入 `product-design/reviews/<YYYY-MM-DD>-review.md`，同時在對話給摘要。格式來自 `references/review-report-template.md`：P0／P1／P2 分級，每項寫「問題 → 對使用者的影響 → 建議 → 改動範圍（只動 UI／需工程確認）」。

理由：fix 模式要能引用 PM 勾選的項目，報告必須存在檔案裡；保留歷次報告也讓 PM 看得到改善軌跡。

### 步數檢查腳本延後到第二階段

決定：本 change 只定義步數計算規則與 `EXPERIENCE_MAP.md` 欄位，由 AI 依規則手動計算；自動從 routes 推算深度的腳本另開 change。

理由：路由結構依框架差異大（React Router、Next.js、Vue Router、原生 NavigationStack 等），一次做完會讓本 change 超出範圍。先讓欄位與規則穩定，之後腳本才有固定格式可讀。

### 設計師確認是第六個模式

決定：新增 `designer-check`，分「準備」與「記錄」兩半，可以在同一次對話完成，也可以隔幾天。準備：寫 `product-design/designer-checks/<YYYY-MM-DD>-designer-check.md`，內容是三行產品摘要、目前方向與各由誰決定、要打開看的東西、最多七個要設計師決定的問題（每題是有選項的選擇，附 AI 的建議與 TA 或任務理由，並寫明去哪裡看）、上次確認後改了什麼。只有一種規則性修法的發現不問設計師，直接走 `fix`。記錄：把設計師的回答寫回所屬文件的條目並標 `confirmed (designer)`，追加 `DECISION_LOG.md`，需要改畫面的決定列成後續 `fix`／`build` 項目。兩半都不改 UI 原始碼。設計師不在同一個 repo 工作時，說明哪些檔案要另外送過去。

理由：原本五個模式的確認者都是 PM，設計師只在提供色票或 palette 檔時出現；PM 加 AI 可以從定方向做到修正，設計師進場時方向已是權威順序的第一位。把「找設計師對 30 分鐘」做成模式，PM 有一句話可以觸發，設計師有一頁可以看，回答也有固定的地方記。七題是讓一次確認落在 30 分鐘內的估計值，未經量測；超過的列在「Later」。

替代方案：放進 `review`——review 是 AI 的健檢，輸出是發現清單；設計師確認的輸出是人的決定，寫回的位置與確認者都不同。只在文件加一欄「設計師已看過」——沒有可以帶去討論的材料，也沒有記錄回答的流程。

### PM 的確認讓方向可用，設計師的確認才算定案，但不阻擋

決定：`DECISION_LOG.md` 在 `Document Language:` 之後新增 `Designer:` 一行，值為姓名或角色，或 `none`。缺漏時問一次，時點取最先發生的：`discover` 選定方向後、`review` 交回報告時（不計入三題）、或 `designer-check` 一開始；之後不再問。`none` 表示團隊沒有設計師：PM 的確認就是定案，不提醒，行為與原本相同。有設計師時，`DESIGN_DIRECTION.md` 的 Direction Summary 多一列 `Designer check`（`waiting`，或日期與確認者），`waiting` 同時列在 Open Questions、Owner 為設計師。等待中不阻擋任何模式；`EXPERIENCE_MAP.md` 已記錄三個以上畫面而仍在等待時，`build` 的建議句提醒一次。分工：TA、目的、功能與流程由 PM 決定；外觀（八項決策、密度、token 計畫）有設計師時由設計師定案；導航與核心任務路徑兩者都可確認。設計師的回答若會改變 TA、目的或功能，記成給 PM 的建議，不直接套用。演練後補充：`Designer check` 多一個值 `partly <日期>`，表示確認過但還有題目沒回答；`build` 只在 `waiting`（從沒確認過）時提醒。準備確認單前最多問一題（`Designer:`），其餘不知道的寫成假設並在交回時提出，文件沒記錄的不猜。

理由：skill 的第一條原則是讓 PM 自由探索，設計師確認不能變成閘門；但完全沒有標示時，PM 確認過的方向會被之後的 AI 當成最高依據，設計師晚到反而變成推翻的人。`none` 讓沒有設計師的團隊不被打擾。三個畫面是「方向看得出來、改起來還便宜」的估計值，未經量測。

替代方案：設計師確認前不准 `build`——違反不阻擋的原則，PM 會改成不用 skill。

### 設計師確認過的條目用 confirmed (designer) 標示

決定：Confirmation 仍只有 `confirmed` 與 `unconfirmed` 兩種狀態；設計師決定或看過的條目寫成 `confirmed (designer)`。任何模式中，請求若會改變這類條目：先說出是哪一條、說明它是設計師確認的、問要不要改；PM 回答要改就照做，在 `DECISION_LOG.md` 記下原因，並在 Open Questions 加一列、Owner 為設計師，下一次確認單的 Changed Since The Last Check 會列出。對話中的人表明自己是設計師時，決定直接記為設計師確認；PM 轉述時記下是誰轉述；不得從沒有回應推定設計師同意。

理由：對應「設計師調好的，PM 一改就不見」與「改了不知道原因」。沿用既有的「改到已確認條目要先問並記錄」規則，只多了「記給設計師看」這一步，不需要新機制。保留兩種狀態是為了不破壞第二階段腳本要讀的欄位。

替代方案：設計師確認的條目鎖住不能改——PM 無法探索；只記在 log、不標在條目上——之後的 AI 要讀完整份 log 才知道哪些是設計師定的。

### 文件過期檢查用 git 比對，不另寫腳本

決定：每個模式開始讀文件時，若目標是 git repo，找出最後一次改到 `product-design/` 的 commit，計算之後改到 `product-design/` 以外檔案的非 merge commit 數。達 10 次以上時，用一句話說出次數與那次 commit 的日期，用到 `EXPERIENCE_MAP.md` 的條目前先對照程式碼，並提議用 `review` 補上；不阻擋請求。沒有 git 時說明略過，不得聲稱文件是最新的。managed block 另加一句：不透過 skill 新增、刪除、搬移功能或改到已確認條目時，同一次變更也要更新 `EXPERIENCE_MAP.md` 與 `DECISION_LOG.md`。

理由：「先改文件再改產品」只靠約定撐不久。現有專案裡有規格在約三週後停更、之後產品又改了上百次的例子，期間沒有任何提醒。skill 只有被叫到時才會寫文件，所以改成每次被叫到時先檢查文件有沒有落後，並把落後說出來。兩個 git 指令就能算，不需要腳本或 hook，也不增加安裝依賴。10 次是估計值，未經量測。

替代方案：pre-commit hook 或 CI 檢查——較硬，但要在每個目標專案安裝，超出本 change 範圍，列為後續。

### 既有規格只連結不複製，訪談先讀 PM 手上的資料

決定：目標專案已在別處維護規格或需求（`openspec/`、`docs/`、PRD、工單系統）時，`product-design/` 不複製功能行為，只在 `PRODUCT_BRIEF.md` 新增的 Related Documents 記下位置與各自負責什麼；這裡只放那些文件沒有的：TA、設計方向、導航、設計決定。PM 提供會議記錄、客戶簡報或既有規格時，`discover` 在第一題之前先讀，能回答的題目直接採用並說明來源，只問缺的。

理由：同一件事寫在兩個地方，一定有一份會過期；已有 OpenSpec 的專案再加 `product-design/` 就是這個情況。先讀會議記錄，設計師之後讀 brief 拿到的是第一手內容，不是 PM 憑記憶回答的版本。

### 修正結果寫回來源文件的 Fix Log

決定：`fix` 結束時，把每個被選項目的結果寫回它來自的文件。來自健檢報告的項目，寫在報告的 `## Fix Log`（位於 Open Questions 之後、Next Step 之前），每項一列：Finding、Date、Status、What changed、Files、How verified、Notes。Status 只有四個值：`fixed`、`fixed with the PM's option (designer to confirm)`、`deferred: needs engineering confirmation`、`deferred: waiting for a PM decision`。How verified 寫 `rendered at <viewport> and seen` 或 `read from source only`，深度相關的項目另寫重算後的步數（例如 3 → 2）。Notes 寫偏離建議或延後的原因，例如 PM 選了建議以外的選項。Fix Log 只往下加：之後再處理同一條就加新列，舊列不改，同一條的最新一列就是目前狀態；沒有列的項目表示還沒被選。來自設計師確認單的決定，填確認單 After The Check 表新增的兩欄：Status（同一組值）與 Fix record（日期、改了哪些檔案、怎麼驗證），同樣只往下加。寫完紀錄後追加一筆 `DECISION_LOG.md`：Change 列出修好與延後的 ID 並指向紀錄位置，Reason 寫依據的報告或確認單；最後在對話給三組摘要，並說紀錄在哪裡。

理由：健檢報告已經寫了「為什麼要修」（問題、對使用者的影響、建議），把「改了什麼、怎麼驗證、為什麼沒修」放在同一處最好找，打開一份報告就看得到從發現到處理的經過。原本只寫「在報告標記已修」卻沒有欄位，每次標法可能不同；對話摘要也會隨對話消失。`DECISION_LOG.md` 只放 ID 與指標，避免同一件事寫兩份而不一致。

替代方案：另開 `product-design/fixes/<日期>-fix.md`——多一個資料夾要找，且要回頭對照報告才看得懂每一條是什麼；全部寫進 `DECISION_LOG.md`——一列放不下檔案清單與驗證方式，log 會變得難讀。

範圍外：新的 `review` 讀取舊 Fix Log 以延續延後項目；`fix` 自動 commit。

### 健檢報告附 HTML 頁，修正後並排修正前後

決定：`review` 寫 md 報告的同時，依 `assets/review-report.template.html` 產生同名的 `product-design/reviews/<YYYY-MM-DD>-review.html`。頁面內容由 md 報告與截圖產生：報告摘要、各級發現數與修正進度（已修、延後、還沒選）、核心任務步數、每條發現（問題、為什麼要改、建議、改動範圍、位置）與它的狀態、未決問題與限制。修正前的頁面就要讓 PM 看懂每一條：問題所在畫面的截圖，知道位置時用一個框標出問題處（以百分比座標疊在圖上，不改動截圖本身）；「為什麼要改」由對使用者的影響與依據組成，依據是這條違反的規則、門檻或證據（例如核心任務 3 步超過 2 步上限、迷路檢查的哪一項、`anti-ai-style` 的 tell ID、token 檢查、PM 的參考或研究到的慣例）。md 報告的 P0／P1／P2 發現表因此新增 Basis 欄；畫面和 token 發現表原有的 Source 欄沿用。截圖放在 `product-design/reviews/<YYYY-MM-DD>-review/`：`before-<ID>.png` 是 review 走查時問題所在的畫面；`after-<ID>.png` 是 `fix` 後以同一 viewport 重拍的同一畫面，再修同一條時換成最新的一張，歷次經過留在 md 的 Fix Log。每次 `fix` 寫完 Fix Log 後重新產生整份 HTML：修好的項目並排顯示修正前與修正後（寬螢幕左右、窄螢幕上下），延後的顯示原因，沒被選的標示還沒選。截圖只能是實際渲染的畫面或 PM 提供的截圖；不能渲染時（只讀原始碼、需要登入、沒有可用的瀏覽器工具）在該位置寫「沒有截圖」與原因，不畫也不模擬畫面。拍攝時用範例或測試資料，不拍真實客戶資料。不是畫面問題的發現（例如程式碼裡寫死的色碼）可以沒有截圖，改列出檔案。HTML 不另外手改；md 是之後的 AI 與 `fix` 讀取的紀錄。交回時先給 HTML 的路徑與開啟方式，再給 md 的路徑。頁面風格沿用設計方向比較頁的明亮中性頁面 token，離線、沒有外部資源，不用漸層、半透明與毛玻璃，區塊不加外框，字不小於 12px，`<html lang>` 依文件語言。

理由：PM 看 Markdown 表格時要自己想像畫面，修正後也沒有畫面可以對照，判斷不了改得對不對；並排的修正前後是最直接的證據。修正前就附截圖與依據（使用者要求），PM 選要修哪幾條時才判斷得了值不值得修，而不是只能相信 AI 的結論。整份報告做成一頁（使用者選定），從發現問題到修好都在同一處，也看得到還沒修的。md 保留，是因為 AI 讀表格比讀 HTML 穩定，`fix` 也靠 md 的編號與 Fix Log；HTML 每次從 md 重新產生，兩份不會各自演變。明亮中性與比較頁一致，產品截圖多為淺色，放在淺底上最接近實際樣子（使用者選定）。

替代方案：只在 `fix` 後產生修正結果頁——看不到還沒修的問題，使用者沒選；只留 HTML——AI 與 `fix` 要從 HTML 解析編號與 Fix Log；深色操作台（與 pipeline-board 等靜態報告一致）——使用者選了明亮；把截圖以 base64 內嵌成單一檔案——檔案會很大，每次重拍都要重寫整份，改用旁邊的資料夾。

範圍外：PDF 匯出、自動截圖腳本、把 HTML 發布到外部網站。

### Persona 實際體驗是 review 的選項，結果併入健檢報告

決定：`review` 開始時問一次「要不要讓 AI 扮演 persona 實際操作產品？會多花一些時間」，請求已說要或不要時不問；這一題不計入三題確認，排在它們之前。前提是產品能執行（dev server、Storybook、模擬器或預覽網址）且主機有能操作它的工具；做不到時說明原因並改做一般健檢，不得從原始碼推演後當成體驗結果。

Persona：沒有 `product-design/PERSONAS.md` 時，依 `PRODUCT_BRIEF.md` 的主要與次要使用者擬 1 到 3 個 persona，一次列給開發者確認（可改可加），確認後寫入 `PERSONAS.md` 並追加 `DECISION_LOG.md`；之後的健檢與修正後重走都用同一批，不再重擬。每個 persona 寫：代表哪個 TA（連到 brief 的條目）、目標、使用情境（裝置、場所、時間壓力）、熟悉程度、會影響使用的限制、要走的任務、Confirmation。只寫會影響使用的特徵，不加無關的人口特徵或刻板印象。沒有 brief 時，先以三題確認 TA，再從確認的 TA 擬 persona。

扮演：預設主要 persona 走全部核心任務、次要 persona 走自己的主要任務，最多 3 個 persona × 3 個任務。從入口畫面開始，只用畫面上看得到的資訊找路，不用程式碼或文件知識；套用 persona 的情境限制（第一次用、不懂術語、單手、手機沒有 hover 等）。需要測試帳號或跳過驗證碼時記成「協助」。每一步記錄：畫面、在找什麼、做了什麼、模擬的想法（標示為模擬）、結果（前進、猶豫、走錯、卡住、放棄）與截圖 `persona-<persona>-<任務>-<步>.png`。看完畫面上可見的元素、也試過兩個最可能的選項仍找不到下一步，就算放棄。用範例或測試資料與帳號；遇到不可逆的操作（真實下單、付款、寄信或訊息給真人、刪除資料）停在送出前並記錄。

結果：併入健檢報告。md 報告多 `## Persona Walkthroughs`（每個 persona 每個任務一條旅程：結果、步數、在哪裡卡住、產生的問題編號，以及逐步表）；HTML 頁多 Persona 體驗段落（旅程時間軸、步驟縮圖、想法、卡住處標示、結果標籤）。卡住處成為一般的 P0／P1／P2 問題：核心任務放棄是 P0，走錯或猶豫依影響是 P1 或 P2，Basis 寫明是哪個 persona 在哪個任務第幾步發生什麼。報告與頁面都標明「AI 模擬體驗，不等於真人測試」，高風險的 P0 建議找真人驗證。`fix` 修好來自 persona 體驗的問題後，讓同一個 persona 重走該任務，新的旅程記在同一段落並標日期，頁面並排修正前後的結果。

理由：檢查清單是從規則看產品，persona 是從某個人的情境用產品，兩者抓到的問題不同；開發者要的是後者留下的體驗紀錄與優化依據。讓開發者每次選擇，是因為走查要實際操作、時間明顯較長，而且需要產品能執行（使用者選定）。persona 存檔重用，前後兩次健檢與修正後重走才比得出差異（使用者選定）。併入同一份報告，問題清單、修正紀錄與前後對照都在一處，不必在兩份文件間對照（使用者選定）。「只用畫面資訊」與「放棄規則」是為了避免 AI 用它讀過的程式碼找到路，讓結果看起來比實際順利。標明模擬，是因為 AI 的想法是推測，不是使用者的真實反應。

替代方案：每次都做——健檢會變慢，產品不能執行時也無法做，使用者沒選；每次臨時產生 persona——前後無法比較，使用者沒選；獨立的 persona 報告——問題清單分在兩份文件，使用者沒選；從原始碼推演旅程當成體驗——等於捏造使用者行為，不採用。

範圍外：真人可用性測試的招募與排程、自動化 persona 腳本或錄影、任務時間等量化統計。3 個 persona × 3 個任務的上限是控制時間的估計值，未經量測。

### 配色由色彩系統方法與檢查腳本負責

Supersedes：Non-Goals 中「不內附 tonal palette 產生腳本」與 Implementation Contract 範圍外的「tonal palette 產生腳本」（使用者 2026-12-02 選定附腳本）。

決定：新增 `references/color-system.md` 作為配色的知識與規則，`md3-token-method.md` 的 Color 段落保留 MD3 角色與命名，並連到它。內容：
- 色彩空間：用 HCT 的色相、彩度、明度（tone）描述顏色；tone 等於 CIELAB 的 L*，所以 tone 差距決定對比（差 40 約 3:1、差 50 約 4.5:1，實際值以腳本為準）。
- 挑主色：先看品牌證據，沒有證據時從受眾與領域理由提出候選，避開領域刻板配色與 M3 baseline 紫；主色要能在淺色背景上做出達標的操作色。
- 衍生：次要色同色相低彩度、第三色相移約 60 度、中性色帶一點主色相的低彩度灰，錯誤色固定在紅色區；設計師或證據另有指定時照證據。
- 比例與層級：大面積用中性表面，主色只給方向中寫明的那個主要操作；強調色相數量有上限。
- 品牌色不適合當操作色（例如淺黃在白底不到 3:1）時，品牌色留給品牌時刻，操作色取同色相較深的 tone，並記錄原因。
- 語意色與地區慣例：成功、警告、錯誤、資訊各有角色；台股紅漲綠跌與多數西方產品相反，用延伸角色表達，不挪用 `error`。
- 色盲安全：有意義差異的每組顏色（漲跌、成功與錯誤、圖表類別）都要用腳本模擬紅色盲、綠色盲、藍色盲；分不出來時一定要有非顏色線索（▲▼、正負號、文字、圖示），並在 L* 上拉開差距。
- 深色模式：不是反轉顏色，用色階的深色對應（表面約 tone 6–24、主色約 tone 80），層次靠較亮的 surface container，不用純黑大面積，兩種模式都要過對比。
- 圖表配色：類別色用明度相近、色相分開且色盲可分的一組（最多約 6–8 個），連續資料用單一色相的明度階，正負發散用兩個色相夾中性中點；不把語意色挪作類別色。
- 對比門檻：內文 4.5:1、大字（24px，或 18.66px 粗體以上）3:1、非文字的 UI 元件與焦點指示 3:1；停用狀態不要求對比，但要看得出是停用。

腳本 `scripts/color-check.mjs`（只用 Node 內建功能）：
- `palette`：從主色（與可選的次要、第三、中性、錯誤色）產生 tone 0–100 色階與 light／dark 的 M3 角色對應。以 CIELAB LCh 近似 HCT：L* 精確等於 tone，色相與彩度在 sRGB 色域內盡量保留；輸出標明是近似值，要與 M3 工具完全一致時改用 Material Theme Builder 或 `@material/material-color-utilities`。
- `contrast`：計算每組前景／背景的 WCAG 2.x 對比與是否達到內文、大字、非文字門檻。
- `cvd`：模擬紅色盲、綠色盲、藍色盲下兩個顏色的色差（CIEDE2000），回報是否仍分得出來。
- `check`：讀既有 CSS，依選擇器分組找出 `--md-sys-color-*` 的 `on-*` 配對並計算對比，供 `review` 使用。
- 都支援 `--json`，色彩系統頁從 JSON 產生。

文件、比較頁與色彩系統頁上的對比值、色階與色盲結果，一律來自腳本輸出，不目測、不心算；沒有 Node 時說明，並標示數字未驗證。

色彩系統頁：`discover` 的方向定案、或之後配色有變更時，依 `assets/color-system.template.html` 產生 `product-design/color-system.html`：主色與來源、各色階、light／dark 角色對照、所有 `on-*` 與文字配對的對比與是否達標、語意與延伸色、色盲模擬、以同一組角色呈現的淺色與深色預覽。頁面由 `DESIGN_DIRECTION.md` 與腳本 JSON 產生，不手改；風格沿用其他頁面的明亮中性頁面 token。`review` 依 color-system.md 的配色健檢項目報告問題，並用 `check` 量測。

理由：配色是 PM 最常直接提出意見、也最容易憑感覺決定的部分；只有角色表與門檻，AI 仍會挑出刻板或不好用的顏色。對比、色階與色盲是可以計算的事，交給腳本才可信（使用者選定附腳本）。色彩系統頁讓 PM 與設計師看得到每個顏色用在哪、夠不夠清楚、深色時長怎樣（使用者選定）。用 CIELAB LCh 近似 HCT，是因為 HCT 需要 CAM16 與色域映射，自寫容易出錯；tone 精確保住了對比保證，色相與彩度的小偏差在近似值中標明即可。

替代方案：只寫規則文件——數字仍靠目測或外部工具，使用者沒選；把 `@material/material-color-utilities` 列為依賴——要安裝套件，與零依賴的安裝方式衝突；色彩系統只寫在 `DESIGN_DIRECTION.md`——PM 看不到實際效果，使用者沒選。

範圍外：完整 HCT／CAM16 實作、自動把配色寫進目標專案的 token 檔（仍經 Token Gate）、Figma Variables 同步（交給 `figma-m3-variables`）、APCA 作為門檻（只作參考說明）。色盲「分得出來」的色差門檻是常用經驗值，未經本專案量測。

## Implementation Contract

**行為：**

- 從 repo 根目錄執行 `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` 會列出 `uiux-director` 的安裝目的地且不報錯；指定其他 skill 的 dry-run 也不再因 `uiux-director` 失敗。
- agent 載入 `uiux-director/SKILL.md` 後，能依 spec 的路由表判定模式並在第一句回覆說明；能依 references 執行各模式（原為五個，2026-12-01 加入第六個 `designer-check`）；能從 `assets/` 的模板建立四份文件與比較頁。
- `scripts/skill-dependencies.json` 的 `skills` 物件多出 `uiux-director` 鍵，值為兩筆 `{ name, role: "support", reason }`：`anti-ai-style` 與 `ds-governance`。

**檔案契約（skill 內）：**

- `uiux-director/SKILL.md`：frontmatter `name: uiux-director` 與英文 description（含中文觸發詞）；本文包含角色與原則、載入與範圍、權威順序（已確認的 `product-design/` 條目 → 設計證據 → 本次對話中 PM 的指示 → 同伴 skill 規則 → 本 skill 底線）、模式路由、各模式流程摘要、文件語言流程、managed block 流程、同伴 skill 分工與底線、停止點、資源索引。目標長度約 200 行（估計值，依 `anti-ai-style/SKILL.md` 的 144 行與 `ds-governance/SKILL.md` 的 109 行推估；加入參考素材規則後容許小幅超出），細節放 references。
- `uiux-director/references/`：`discovery-interview.md`（訪談題庫與停止條件，品牌素材與喜歡的參考分開兩題並追問喜歡哪一點）、`product-research.md`（研究對象、從 PM 參考開始、截圖整理成借／不借、來源要求、事實與推論的標示法）、`design-direction.md`（八項決策對應、密度推導表與 MD3 對應、比較頁流程）、`md3-token-method.md`（三層命名、key color 與 tonal palette、sys 色彩角色與 extension role、typescale、shape、surface 與 elevation、state layer、density scale 與 spacing ladder、window size class 邊距、baseline 外觀防護、既有 token 對應表、Token Gate 起始清單）、`experience-review.md`（迷路檢查清單、步數計算定義與範例、門檻與覆寫）、`feature-change.md`（新增與刪除的影響檢查）、`review-report-template.md`（報告結構）。
- `uiux-director/assets/`：`PRODUCT_BRIEF.template.md`、`DESIGN_DIRECTION.template.md`（含 `Material Design 3 Token Plan` 段落：key colors 與來源、palette 來源、sys 角色對應表、typescale／shape／elevation／state／density 選擇、既有 token 對應表）、`EXPERIENCE_MAP.template.md`、`DECISION_LOG.template.md`（開頭含 `Document Language:` 一行）、`direction-comparison.template.html`、`agent-pointer.snippet.md`（managed block 內容）。
- `uiux-director/README.md`（繁中，給 PM 看的使用說明與範例對話）、`uiux-director/agents/openai.yaml`（沿用 `anti-ai-style/agents/openai.yaml` 結構）。
- repo `README.md` 新增 `### uiux-director` 段落，說明用途、各模式（2026-12-01 起為六個）、與同伴 skill 的關係與安裝指令。
- 2026-12-01 補充的檔案契約：`uiux-director/references/designer-check.md`（誰決定什麼、何時進行、準備與記錄的步驟、設計師確認的條目被改動時怎麼處理）；`uiux-director/assets/DESIGNER_CHECK.template.md`（確認單）；`DECISION_LOG.template.md` 多 `Designer:` 一行，Mode 含 `designer-check`；`DESIGN_DIRECTION.template.md` 的 Direction Summary 多 `Designer check` 一列；`PRODUCT_BRIEF.template.md` 多 Related Documents；四份模板的說明都寫明 `confirmed (designer)`；`agent-pointer.snippet.md` 多「改功能要更新文件」與「設計師確認的條目先問再改」兩句；`SKILL.md` 的模式表與路由表各多一列，並有 Designer Check 段落與文件過期檢查規則，長度不超過 230 行；`review-report-template.md` 的 Change Scope 多 `needs the designer's decision`；README 與 `agents/openai.yaml` 改為六個模式。
- 2026-12-01 再補充的檔案契約：`review-report-template.md` 的報告結構多 `## Fix Log`（Open Questions 之後、Next Step 之前），附四個 Status 值的說明、How verified 的寫法與只往下加的規則；`DESIGNER_CHECK.template.md` 的 After The Check 表多 Status 與 Fix record 兩欄；`SKILL.md` 的 Fix 第 4 步改為 Record and summarize（先寫紀錄、再寫 `DECISION_LOG.md`、最後對話摘要說出紀錄位置）；`designer-check.md` 說明 `fix` 套用確認單決定時填這兩欄；README（uiux-director 與 repo）的 `fix` 說明提到修正紀錄。
- 2026-12-01 第三次補充的檔案契約：新增 `assets/review-report.template.html`（明亮中性頁面 token 沿用比較頁的 `--page-*`；版頭、摘要與修正進度、核心任務步數、依 P0／P1／P2 與畫面和 token 分組的發現區塊、每條的狀態標籤、為什麼要改（影響與依據）、可選的問題位置框、修正前後圖片對、沒有截圖時的說明區塊、延後原因、修正紀錄、未決問題、限制；離線、無外部資源）；`review-report-template.md` 的 P0／P1／P2 發現表多 Basis 欄，並多一段說明 HTML 頁怎麼產生、截圖資料夾與檔名、問題位置框、拍攝規則；`experience-review.md` 的走查步驟加上保存每條發現所在畫面的修正前截圖；`SKILL.md` 的 review 報告與交回步驟、fix 的重新檢查與紀錄步驟、文件表的 reviews 列提到 HTML 頁與截圖，長度仍不超過 230 行；README（uiux-director 與 repo）說明 HTML 報告。
- 2026-12-02 補充的檔案契約：新增 `assets/PERSONAS.template.md`（每個 persona：代表的 TA 與 brief 連結、目標、使用情境、熟悉程度、影響使用的限制、要走的任務、Confirmation；填寫規則寫明不加無關特徵）與 `references/persona-walkthrough.md`（何時詢問、前提、擬 persona、扮演規則、放棄規則、安全、每步紀錄、嚴重度對應、模擬標示、修正後重走）；`review-report-template.md` 多 `## Persona Walkthroughs` 段落、Basis 表多 persona 一列、HTML 頁對應表多 Persona 體驗；`review-report.template.html` 多 Persona 體驗段落；`SKILL.md` 的 review 開頭詢問、走查、fix 重走、文件表多 `PERSONAS.md`、description 多觸發詞，長度不超過 230 行；README（uiux-director 與 repo）說明 Persona 實際體驗。
- 2026-12-02 第二次補充的檔案契約：新增 `references/color-system.md`（上述配色知識、規則與配色健檢項目）、`scripts/color-check.mjs` 與 `scripts/test_color_check.test.mjs`（palette、contrast、cvd、check 四個指令與 `--json`）、`assets/color-system.template.html`（色彩系統頁）；`md3-token-method.md` 的 Color 與 Review Checks 改用腳本並連到 color-system.md；`design-direction.md` 的比較頁候選色以腳本驗證、方向定案後產生色彩系統頁；`DESIGN_DIRECTION.template.md` 的 Palette source 可填腳本；`SKILL.md` 的 discover 方向步驟、review 的 token 檢查、文件表與資源索引提到色彩系統，長度不超過 230 行；README（uiux-director 與 repo）說明配色能力。

**失敗模式：**

- 沒有網路研究工具：明說未研究，研究段標示未驗證，不捏造。
- 同伴 skill 缺席：使用底線並在輸出中說明。
- 無 `AGENTS.md`／`CLAUDE.md`：先問再建。
- fix 遇到需改邏輯的項目：不套用，標示需工程確認，並在 Fix Log 記一列 `deferred: needs engineering confirmation` 與原因。

**驗收：**

Supersedes：下列各條中「以新 session 實際演練」與「實際演練另列任務」的驗收方式（使用者 2026-12-02 決定剩下的演練略過、直接封存）。取代為：`discover` 以 2026-11-27 的演練與其修正為準，`designer-check` 以任務 9.6 的演練為準；`review`、`fix`、HTML 頁、persona 體驗與配色只以檔案與指令層級的檢查驗收，沒有演練過的規格情境記在 `verification-notes.md`，之後要補演練時另開 change。

- 上述兩個 installer dry-run 指令成功輸出目的地。
- `node --test scripts/test_install_agent_skills.mjs` 全數通過。
- `SKILL.md` 與 references 內所有相對連結指向存在的檔案（以一段 node 指令列出並檢查）。
- 四份模板的標題皆為英文正規名稱，且含 spec 要求的欄位。
- `direction-comparison.template.html` 在離線狀態以瀏覽器開啟可正常顯示，寬度 1280px 並排、375px 堆疊，不含漸層、毛玻璃與外部資源請求；每個候選以一組 `--md-sys-*` 值與指向它們的 `--md-comp-*` 槽位呈現，demo markup 與樣式中沒有 hex 值與 `--md-ref-*` 引用；模板預設值不含 `#6750A4` 與 Roboto。
- 以新 session 實際演練一次 `discover`（從一句話產品點子開始），確認模式判定、語言詢問與文件產出符合 spec（2026-11-27 完成）。原本另一次 `review` 演練已取消。
- 文件過期檢查的兩個 git 指令在一個真實 repo 上執行得出次數與日期；managed block 新內容套用兩次仍只有一個區塊；`designer-check` 的實際演練見任務 9.6。
- 色彩系統：`node --test uiux-director/scripts/test_color_check.test.mjs` 全數通過（含 #000／#fff 為 21:1、色階 L* 與 tone 相差不超過 0.5 且都在 sRGB 色域內、台股紅綠在綠色盲模擬下被標為難以分辨）；`color-system.template.html` 通過與健檢頁相同的頁面檢查；配色的實際演練已取消。
- Persona 實際體驗：`review-report.template.html` 加入 Persona 段落後，仍通過下一條的頁面檢查；persona 走查的實際演練已取消。
- 健檢報告的 HTML 頁模板：以無頭瀏覽器開啟，寬 1280 與 375 都沒有水平捲動、沒有 script 錯誤、沒有對外部網址的請求；`anti-ai-style` 的掃描沒有發現；review 與 fix 產生 HTML 的實際演練已取消。
- 修正紀錄：兩份模板含 Fix Log 與 Status、Fix record 欄；`SKILL.md` 不超過 230 行；`fix` 的實際演練已取消。

**範圍：**

- 範圍內：`uiux-director/` 全部內容、`scripts/skill-dependencies.json` 的新鍵、repo `README.md` 的新段落；MD3 token 方法的文件化規則；PM 參考素材的詢問、記錄與截圖保存規則。
- 範圍外：修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`figma-m3-variables` 的內容；修改安裝腳本本身；步數自動檢查腳本；任何目標產品專案的實際修改（演練產生的檔案不提交到本 repo）。

## Risks / Trade-offs

- [PM 覺得訪談太長而放棄] → 一次一題、每題附建議答案可直接採用；review 模式最多問三題；允許 PM 跳過並把該項標成未確認。
- [AI 研究的參考產品不存在或連結錯誤] → 每個參考必須附可開啟的來源連結；無法驗證就標示未驗證；禁止捏造。
- [手動計算步數在不同 session 結果不一] → 在 references 給明確定義與範例表，報告必須列出實際計算路徑，讓人能複查。
- [比較頁 demo 讓 PM 誤以為已是正式設計] → 比較頁標明是方向示意、非最終畫面；正式畫面仍走 build 與設計系統。
- [與 anti-ai-style 的規則分歧] → 本 skill 只保留精簡底線，且同伴 skill 存在時一律以它為準。
- [MD3 baseline 外觀混進產品（紫色、Roboto、Material 範例版型）] → 模板預設值不含 baseline 值；`md3-token-method.md` 明列防護規則；review 交給 anti-ai-style 檢查預設色系。
- [M3 角色不足以表達領域語意] → 用具名 extension role，不挪用 `error` 等既有角色，並在對應表記錄理由。
- [既有專案的 token 與 MD3 角色對不上] → 只寫對應表、對不上的角色標未對應並列為開放問題，不強制遷移。
- [照抄 PM 喜歡的參考，連他牌識別一起抄] → 一定追問喜歡哪一點，只借對應的決策；logo 與招牌配色一律列在不借。
- [PM 中途丟的參考悄悄改掉已確認方向] → 會改變已確認條目時先問，再寫 DECISION_LOG。
- [managed block 寫入使用者的根目錄指引檔造成困擾] → 只在既有檔案中寫入標記區塊、可重跑取代；不存在時先問。
- [設計師確認變成另一個沒人更新的清單] → 不另開待辦檔：等待中的項目放在既有的 Open Questions，確認單每次從文件重新產生。
- [PM 覺得被設計師卡住而不用 skill] → 等待設計師不阻擋任何模式；`Designer: none` 完全關掉提醒；`build` 只在三個以上畫面時用建議句提醒。
- [AI 把自己的建議記成設計師的決定] → 只有設計師在對話中說的、或 PM 明確轉述的才能標 `confirmed (designer)`，轉述要記下是誰；沒回答的題目維持未決。
- [設計師讀不到 product-design/（在另一個 repo 或只用 Figma）] → 準備確認單時說明檔案位置，設計師不在同一個 repo 時列出要另外送的檔案。
- [過期檢查在 monorepo 把無關的 commit 算進去] → 只說出次數並提議 `review`，不阻擋；次數是提醒不是判定。
- [`product-design/` 與既有規格各寫一份而互相矛盾] → 既有規格只連結不複製，Related Documents 寫明各自負責什麼。
- [Fix Log 與 `DECISION_LOG.md` 各寫一份而不一致] → `DECISION_LOG.md` 只列 ID 並指向 Fix Log，細節只寫在一處。
- [Fix Log 隨多次修正越來越長] → 每列一個項目、只寫一句；同一條的最新一列就是目前狀態，不需要回頭整理。
- [不能渲染時用模擬畫面充當截圖] → 明文禁止；沒有截圖就寫原因，修正紀錄的驗證方式標 `read from source only`。
- [截圖拍到真實客戶資料] → 規定用範例或測試資料拍；避不開時不拍，改寫原因。
- [HTML 與 md 內容不一致] → HTML 每次從 md 重新產生，不手改。
- [截圖讓目標 repo 變大] → 每條最多一張修正前、一張修正後，再修時換掉修正後那張。
- [AI 用讀過的程式碼找到路，persona 體驗看起來比實際順利] → 規定只用畫面上看得到的資訊，並有明確的放棄規則；需要協助的步驟記成「協助」。
- [把 AI 的推測當成使用者的真實反應] → 想法標示為模擬，報告標明不等於真人測試，高風險的 P0 建議找真人驗證。
- [persona 寫成刻板印象] → 只寫影響使用的特徵，每個 persona 連到 brief 的 TA 條目，開發者確認後才用。
- [走查時誤觸不可逆的操作] → 用測試資料與帳號，在下單、付款、寄信、刪除等操作送出前停下。
- [persona 走查時間太長] → 每次開始前讓開發者選擇；預設範圍與 3 × 3 的上限。
- [腳本的近似色階與 M3 工具輸出不同] → 輸出標明近似；tone 精確所以對比成立；需要完全一致時改用 Material Theme Builder 並記錄來源。
- [AI 仍目測對比值] → 規則寫明數字只能來自腳本輸出；沒有 Node 時標示未驗證。
- [挑出領域刻板配色（金融一律藍、健康一律綠）] → 主色要有證據或受眾理由，比較頁至少一個候選跳出領域慣例並說明取捨。

## Migration Plan

- 原草稿未進 git，直接以新內容取代；原草稿中仍有價值的內容（探索不阻擋、健檢先報告、邏輯鎖定、柔性護欄門檻、狀態完整度）併入新版。
- 已安裝舊版的使用者：目前因名稱不符無法透過安裝腳本安裝，預期沒有既有安裝；若有手動複製的副本，以 `--force` 重裝。
- 回滾：刪除 `uiux-director/` 與 `scripts/skill-dependencies.json` 的 `uiux-director` 鍵即可，不影響其他 skill。

## Open Questions

- 2026-12-01 補充的三個數字門檻都是估計值，待使用者確認或試用後調整：確認單最多七題、`build` 在三個以上畫面時提醒、過期檢查以 10 次 commit 為界。
- 外觀由設計師定案、功能由 PM 定案、導航兩者都可確認，這個分工是否符合團隊實際的決定方式，待使用者確認。
- `review`、`fix`、HTML 頁、persona 體驗與配色沒有以新 session 實際演練（使用者 2026-12-02 決定略過）；實際行為是否符合 spec，要等之後的使用或另開 change 演練確認。
