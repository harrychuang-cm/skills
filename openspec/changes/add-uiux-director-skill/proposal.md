## Why

PM 用 AI 做產品畫面時，缺少一個能先釐清 TA 與產品目的、再把設計方向寫成未來 AI 可讀文件的「UI/UX 設計總監」角色；現有的 `uiux-director/SKILL.md` 草稿只是一份對話內規則，變更紀錄只活在對話裡，第 6 節是寫死的占位 Tokens，且 frontmatter `name: design-director-avatar` 與資料夾名稱不符，導致 `node scripts/install_agent_skills.mjs` 在列舉 skill 時直接失敗，任何 skill 都裝不了。

實作後補充（2026-12-01）：回頭看現有專案的修改紀錄，原本的五個模式解決了「沒有設計基礎就開始做」與「交接前沒有健檢」，但所有確認都由 PM 完成，團隊裡的設計師只在提供色票時出現：PM 加 AI 可以從定方向一路做到修正，設計師進場時方向已經是最高依據，設計師調過的地方之後被改掉也沒有人告知。另外「先改文件再改產品」只靠約定撐不久，文件落後時沒有任何提醒。

再補充（2026-12-01）：`fix` 修完後的摘要（修了哪些、哪些延後與原因、怎麼驗證）只出現在對話裡；健檢報告沒有狀態欄位，「在報告標記已修」沒有固定格式。幾個月後打開報告，看得到為什麼要修，卻查不到實際改了哪些檔案、哪幾條沒修、為什麼沒修。

再補充（2026-12-01，第二項）：健檢報告只有 Markdown，PM 要在腦中想像畫面才看得懂問題在哪；修正後也沒有修正前後的畫面可以對照，很難一眼判斷改得對不對。

再補充（2026-12-02）：健檢是 AI 以檢查清單看產品，不是以使用者的身分用產品。清單抓得到「入口藏太深」，卻抓不到「第一次用的人看不懂這個詞」「盤中單手操作按不到」這類只有站在特定使用者情境才會遇到的卡點。開發者希望能選擇讓 AI 扮演 persona 實際操作產品，從那個人的角度留下體驗紀錄與優化依據。

再補充（2026-12-02，第二項）：skill 對配色只寫了 MD3 的基本規則（主色來源、色階、角色、對比門檻），沒有教怎麼為產品挑出合適的顏色與搭配、怎麼規劃深色模式與圖表配色，也沒有色盲安全的檢查；對比值、色階這類數字由 AI 目測或心算，容易出錯。PM 定配色時也只有表格可看。開發者希望這個 skill 真正懂色彩系統。

## What Changes

- 新增第六個模式 `designer-check`（設計師確認）：準備一頁設計師 30 分鐘內看得完的確認單（三行產品摘要、目前方向、要看的東西、最多七個要設計師決定的問題、上次確認後改了什麼），並把設計師的回答寫回文件、標成 `confirmed (designer)`。不改 UI 原始碼。
- `DECISION_LOG.md` 記錄團隊的設計師（`Designer:` 一行，問一次；`none` 表示沒有設計師，行為與原本相同）。有設計師時，PM 的確認讓方向可以用，設計師確認後才算定案；等待中不阻擋任何模式，`build` 在產品有三個以上畫面時提醒一次。
- 設計師確認過的條目被改動時：先說出是哪一條、問要不要改，PM 同意就照做，記下原因，並列成設計師的待辦問題，下一次確認單會列出。
- 文件過期檢查：每個模式讀文件前，用 git 比對 `product-design/` 最後一次更新之後產品又改了幾次，達 10 次以上就用一句話說出來並提議 `review`，不阻擋。指引區塊補上「不透過 skill 改功能或改到已確認條目，也要更新文件」。
- `review` 把「有不只一種合理修法、需要設計判斷」的發現標成需設計師決定，交回報告時提議 `designer-check`。
- `fix` 的結果寫回來源文件：健檢報告新增 `Fix Log`，每列一個被選的項目，寫日期、狀態、改了什麼、改了哪些檔案、怎麼驗證，以及偏離建議或延後的原因，只往下加不改舊列；套用設計師確認單的決定時，填確認單 After The Check 表新增的 Status 與 Fix record 兩欄。`DECISION_LOG.md` 記一列指向這份紀錄，對話摘要說出紀錄在哪裡。
- 健檢報告附一份給人看的 HTML 頁（`product-design/reviews/<日期>-review.html`）：每次 `review` 產生，含摘要、核心任務步數與每條發現；每條在修正前就附問題所在畫面的實際截圖（知道位置時框出問題處）與「為什麼要改」：對使用者的影響，加上依據的規則、門檻或證據（md 的發現表新增 Basis 欄）；之後每次 `fix` 更新同一份，修好的項目並排顯示修正前與修正後，延後的寫原因，還沒選的標示出來。截圖只用實際渲染或 PM 提供的畫面，不能渲染時寫明原因，不畫模擬畫面。md 報告保留，仍是之後 AI 與 `fix` 引用編號的依據。新增 `assets/review-report.template.html`（明亮中性、離線、無外部資源）。
- Persona 實際體驗（`review` 的選項）：每次 `review` 開始時問一次要不要做（請求已說明就不問，不計入三題確認）。persona 從 `PRODUCT_BRIEF.md` 的 TA 產生 1 到 3 個，開發者確認後存成 `product-design/PERSONAS.md`，之後的健檢與修正後重走都用同一批。AI 扮演 persona 在跑起來的產品上實際點按與輸入、完成核心任務，只用畫面上看得到的資訊找路，逐步記下截圖、模擬的當下想法，以及卡住或放棄的地方；卡住處成為 P0／P1／P2 問題並寫明依據。結果併入健檢報告（md 與 HTML 頁的 Persona 體驗段落），修好後讓同一個 persona 重走，旅程並排前後。產品不能執行時不做；在不可逆的操作前停下；報告標明是 AI 模擬體驗、不等於真人測試。新增 `assets/PERSONAS.template.md` 與 `references/persona-walkthrough.md`。
- 色彩系統：新增 `references/color-system.md`，涵蓋色彩空間（色相、彩度、明度與對比的關係）、怎麼從證據或受眾理由挑主色、衍生次要色與中性色、顏色的比例與層級、品牌色不適合當操作色時怎麼辦、語意色與地區慣例（台股紅漲綠跌）、色盲安全、深色模式、圖表配色，以及配色健檢項目。新增零依賴的 `scripts/color-check.mjs`：從主色產生色階與 light／dark 角色對應、計算 WCAG 對比、模擬色盲下兩個顏色是否仍分得出來、檢查既有 CSS token 的對比；文件裡的配色數字一律由腳本算出。方向定案後產生 `product-design/color-system.html`（新模板 `assets/color-system.template.html`）：色階、角色對照、對比表、色盲模擬、淺色與深色預覽，配色改了就重新產生。**取代**先前「不內附 tonal palette 產生腳本」的決定。
- 目標專案已在別處維護規格（`openspec/`、`docs/`、PRD）時只連結不複製，`PRODUCT_BRIEF.md` 新增 Related Documents；`discover` 訪談前先讀 PM 提供的會議記錄、客戶簡報或既有規格，只問缺的。
- 重寫 `uiux-director/SKILL.md`：`name` 改為 `uiux-director`，description 改為英文主體加中文觸發詞，修復安裝腳本失敗。
- 新增五個模式：`discover`（0→1 釐清 TA、產品目的、研究、設計方向）、`build`（依方向做畫面且不阻擋探索）、`review`（對已 vibe coding 一半的專案做 UI/UX 健檢）、`fix`（只動 UI 結構與樣式的修正）、`feature-change`（增刪功能並檢查對核心任務深度的影響）。
- skill 在目標專案 `product-design/` 留下四份文件：`PRODUCT_BRIEF.md`、`DESIGN_DIRECTION.md`、`EXPERIENCE_MAP.md`、`DECISION_LOG.md`，並在目標專案的 `AGENTS.md` 或 `CLAUDE.md` 加入讀取指引，讓之後任何 AI session 都能接手。
- 文件語言：第一次使用時詢問使用者（中文或英文，預設繁體中文），記錄在 `DECISION_LOG.md` 後不再詢問。
- 不迷路與核心功能深度的可檢查規則：核心任務預設 ≤2 步、次要功能 ≤3 步，可由產品在 `EXPERIENCE_MAP.md` 覆寫。
- 呼吸感由 TA 與任務推導成密度檔位（緊湊／標準／寬鬆）與具體數值，避免與 anti-ai-style 的「虛胖留白」衝突。
- 設計 token 採用 Google Material Design 3（MD3）方法：`DESIGN_DIRECTION.md` 的 token 決策以 Ref → Sys → Comp 三層表達，程式碼命名 `--md-ref-*`／`--md-sys-*`／`--md-comp-*`（與 `design-system-extractor` 一致），Figma 命名 `ref/`／`sys/`／`comp/`（與 `figma-m3-variables` 一致）；色彩由證據選 key color 生成 tonal palette 再對應 sys color roles，字級、圓角、層次、互動狀態與密度分別用 M3 typescale、shape scale、surface container 與 elevation、state layer、density scale。MD3 是方法不是外觀：不沿用 baseline 紫色 `#6750A4` 與 Roboto，除非有證據或 PM 明確選擇。目標專案已有非 MD3 token 系統時把 MD3 角色對應到既有 token，不另建平行系統。
- PM 參考素材：把「自家品牌素材」（品牌色、logo、品牌規範、既有產品、Figma，屬設計證據）與「PM 喜歡的網站、App 或截圖」（屬方向參考）分開詢問；方向參考一定追問「喜歡它哪一點」，整理成借什麼／不借什麼並對應到設計決策，不照抄他牌識別。在 discover 訪談、提出比較頁時、以及 PM 任何時候丟進參考時處理；截圖存到 `product-design/references/`，`PRODUCT_BRIEF.md` 新增 PM References。review 維持最多三題確認，改在交回健檢報告時詢問參考素材。
- 設計方向比較頁：每個候選方向附真實參考產品案例與來源，並用 PM 自己的畫面渲染 demo 並排比較，提供 HTML 模板。
- 去 AI 味判斷交給 `anti-ai-style`、token 與共用元件交給 `ds-governance`、Storybook 原型交給 `storybook-product-prototype`；在 `scripts/skill-dependencies.json` 登記 `anti-ai-style` 與 `ds-governance` 為 support 依賴。
- 新增 PM 導向的 `uiux-director/README.md`、`agents/openai.yaml`，並在 repo `README.md` 加入此 skill 段落。

## Capabilities

### New Capabilities

- `uiux-director-skill`: PM 用的 UI/UX 設計總監 skill，涵蓋六個模式（含讓團隊設計師進入決定流程的 `designer-check`）、設計師確認條目的保護、文件過期檢查、`product-design/` 四份持久文件、文件語言選擇、體驗健檢規則（迷路與功能深度）、由 TA 推導並對應 MD3 的密度設定、以 MD3 三層方法記錄的設計 token 決策、PM 參考素材（品牌證據與方向參考分開處理）、附參考案例與 demo 的設計方向比較頁，以及與 anti-ai-style、ds-governance、storybook-product-prototype 的分工。

### Modified Capabilities

(none)

## Impact

- Affected specs: 新增 `uiux-director-skill`。
- Affected code:
  - uiux-director/SKILL.md（重寫）
  - uiux-director/README.md（新增）
  - uiux-director/agents/openai.yaml（新增）
  - uiux-director/references/（新增：discovery-interview.md、product-research.md、design-direction.md、md3-token-method.md、experience-review.md、feature-change.md、review-report-template.md）
  - uiux-director/assets/（新增：四份文件模板與 direction-comparison.template.html）
  - uiux-director/references/designer-check.md、uiux-director/assets/DESIGNER_CHECK.template.md（新增：設計師確認的流程與確認單模板）
  - uiux-director/references/review-report-template.md、uiux-director/assets/DESIGNER_CHECK.template.md、uiux-director/SKILL.md 的 Fix 段落（修正紀錄：Fix Log 與 After The Check 的 Status、Fix record 欄）
  - uiux-director/assets/review-report.template.html（新增：健檢報告的 HTML 頁模板）、uiux-director/references/experience-review.md（走查時保存修正前截圖）
  - uiux-director/assets/PERSONAS.template.md、uiux-director/references/persona-walkthrough.md（新增：Persona 實際體驗）
  - uiux-director/references/color-system.md、uiux-director/scripts/color-check.mjs 與其測試、uiux-director/assets/color-system.template.html（新增：色彩系統）；uiux-director/references/md3-token-method.md、uiux-director/references/design-direction.md、uiux-director/assets/DESIGN_DIRECTION.template.md（改用腳本產生與檢查配色）
  - scripts/skill-dependencies.json（新增 uiux-director 的 support 依賴）
  - README.md（新增 skill 段落）
- 修復：`node scripts/install_agent_skills.mjs` 因 name 與資料夾不符而全部失敗的問題。
- 無新增 runtime 依賴（色彩腳本只用 Node 內建功能）；步數自動檢查腳本不在本 change 範圍。文件過期檢查由 agent 執行兩個 git 指令完成，不新增腳本或 hook。
