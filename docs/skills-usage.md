# CM Skills 使用指南

這份文件用比較簡單的方式說明每個 skill 的用途、什麼時候用、怎麼搭配使用。

這些 skills 不是只給 Codex 使用。它們的核心是一個 skill 資料夾和裡面的 `SKILL.md` 指令，也可以被 Cursor、Claude Code、Codex，或其他能讀取專案文件的 AI coding agent 使用。

## 在不同 AI coding agent 中怎麼使用

最穩定的使用方式是：告訴 AI 你要使用哪個 skill，並提供 repo、設計稿、handoff docs 或 reference screenshot 的路徑。

如果你的工具已經支援 skills，可以直接用 skill 名稱：

```text
Use $frontend-product-implementation to implement <feature> from <handoff docs path> into <product repo path>. Follow $ds-governance.
```

如果你的工具不會自動辨識 `$skill-name`，就明確要求它先讀對應的 `SKILL.md`：

```text
Read <cm-skills path>/frontend-product-implementation/SKILL.md and follow that workflow to implement <feature> into <product repo path>. Also follow <cm-skills path>/ds-governance/SKILL.md.
```

`ds-governance` 由本 repo 的 `ds-governance/SKILL.md` 維護，可直接讀取，也能透過共用安裝器安裝到三個 agent。

通用使用原則：

- Cursor、Claude Code、Codex 都可以使用同一份 skill 文件。
- skill 的名字只是快捷入口，真正的規格以各資料夾中的 `SKILL.md` 為準。
- 請求中要提供明確路徑，例如 target repo、design-system docs、Storybook、reference images、prototype docs。
- 如果是 UI 實作，請同時要求遵循 `$ds-governance`。
- 如果 AI 找不到 token、元件或資料 contract，應該先停下來確認，而不是直接硬寫。

## 快速選擇

| 你想做的事 | 使用 skill | 簡單說明 |
|---|---|---|
| 從截圖、Figma、既有產品整理出設計系統 | `$design-system-extractor` | 先把設計語言、tokens、元件盤點整理成文件。 |
| 把設計系統文件做成 Storybook 元件庫 | `$design-system-to-storybook` | 把 tokens、components、stories 落地到產品 repo。 |
| 從一張畫面拆成可重用 Storybook 元件 | `$ui-screenshot-to-storybook-product` | 適合只有截圖或單一畫面時，先做元件化再組畫面。 |
| 建立產品流程 prototype 和前端 handoff 文件 | `$storybook-product-prototype` | 產出 PRD、Flow、UI Spec、Data Spec、Frontend Handoff 和 clickable prototype。 |
| 根據 handoff 文件實作前端產品功能（web） | `$frontend-product-implementation` | 把 handoff docs 變成產品 repo 裡的 routes、screens、states、fixtures、mock adapters。 |
| 用同一份 handoff 文件做 iOS / Android 版 | `$native-product-implementation` | `$frontend-product-implementation` 的姊妹 skill：一樣的文件與把關，執行層換成 SwiftUI 與 Jetpack Compose。（機制完備，尚未對真實原生專案實戰過） |
| 把 mock 資料換成真的 API、auth、cache | `$production-data-integration` | prototype → production 的第三棒：接上真實資料並用 contract test 證明，不動 UI。 |
| 確保 UI 開發遵循設計系統規則 | `$ds-governance` | 搭配實作類 skill 使用，先檢查 tokens、元件庫、i18n，缺 token/元件要先問。（本 repo 維護；已授權的同範圍變更不重問） |
| 把畫面修成跟參考來源一致 | `$ui-compare-to-reference` | 參考來源可以是 Figma、設計圖，或另一個平台的原始碼（網頁 ↔ App 互為標準）。修在 token 或共用元件上，不是修在單一畫面。 |
| 畫面看起來很 AI、很罐頭，想找出原因並修掉 | `$anti-ai-style` | 把「AI 味」當成沒人做過的決定：逐項找出來、判斷有沒有設計依據、說清楚要換成什麼。沒有參考稿也能用。 |
| PM 想讓 AI 做的畫面有設計方向、使用者不會迷路 | `$uiux-director` | 產品團隊的設計總監（PM、設計師、工程師都能用）：釐清 TA、定出有設計概念、設計原則、字體計畫與動效的方向，做畫面時照方向做並自己檢查，健檢使用者會不會迷路、功能是不是藏太深。不用點名，做畫面、加頁面時就會用到。 |
| 產出設計落差稽核報告 | `$ui-pixel-align-report` | 兩邊都抽成同一份規格再比對，產出截圖證據、嚴重度、歸屬層級的離線 HTML 報告與 `findings.json`。 |
| 一個平台做完了，把功能交接給另一個平台並對齊 | `$platform-parity-handoff` | 先端合入整合分支後，從合併 diff 與原始碼產出九章交接包；次端實作前定位、實作後逐項對齊，只讀不改。 |
| 判斷 Figma 端修改要不要同步回 Storybook | `$figma-sync-back` | 三方比對分辨 Figma 改了／程式碼改了／兩邊都改，產出分流報告；只判斷、不動程式碼。 |
| 把重複性流程變成自動化 | `$agent-automation-orchestrate` | 自動化的起始點：建立專案契約，之後用它執行、續跑、查狀態。 |
| 在 Storybook 專案安裝通用工具頁（覆蓋率、元件時間軸） | `$storybook-tools-install` | 帶入「UI 圖片/PRD → 覆蓋率報告 → 審查 → 實作」工具、Component Timeline 頁面和配套 skills。 |
| 在 Storybook 裡像 Figma 一樣選取元件、改綁 token、調整排列，並寫回原始碼 | `$storybook-code-layer` | 安裝、檢查、更新或移除 Code Layer：選取畫面上的元素 → 在畫布上的檢視器點數值換 token（寫死的數值也能換成既有的 token），或調整 flex 容器的方向、對齊、分布、換行，即時預覽 → 套用到 token 檔、元件樣式表與規格表，可還原。也可以選擇啟用「請 AI 修改」：每次在瀏覽器外允許，結果通過範圍檢查才寫入、可還原。 |
| 在其他專案安裝 Figma 清理自動化 | `$design-automation-hub-install` | 安裝 Figma plugin、本機 coordinator 和 figma-cleanup task。 |
| 讓 iOS App 適配 iPhone Duo（摺疊機）並自動化截圖驗證 | `$iphone-duo-adaptation` | 盤點寫死螢幕尺寸 → 設計師答 10 題問卷 → 版面規則 → Lego 開關或 UIKit 做法 → 模擬器自動開合截圖 → Before／After 報告。Lego 與非 Lego App 都能用。 |

## 每個 Skill 怎麼用

### `$design-system-extractor`

用途：從設計來源萃取出可重用的設計系統。

適合情境：

- 你有 Figma、截圖、品牌參考、既有 app 或 prototype。
- 還沒有清楚的 design tokens 或 component inventory。
- 想先建立設計系統文件，再進入實作。

會產出：

- design principles
- design elements
- token architecture
- component inventory
- component specs
- review HTML

範例：

```text
Use $design-system-extractor to extract a reusable design system from ./references/screenshots and ./figma-export.
```

### `$anti-ai-style`

用途：找出畫面裡「看起來像 AI 做的」地方，並把每一處換成屬於這個產品的決定。

它的判斷方式：AI 味不是某種樣式，而是「沒有人做過決定、所以被預設值填滿」。同一個漸層，設計稿裡有就是證據，為了填空白才加上去就是預設值。所以每個可疑的地方都要回答「它的依據是什麼」，而不是看到漸層就刪。

適合情境：

- 生成 UI 之前，先把該做的決定講清楚，避免預設值偷跑進來。
- prototype、Storybook story、靜態 HTML 報告或既有畫面看起來很模板、很罐頭。
- 要替一個專案寫 `design-system/ANTI_AI_STYLE_RULES.md`。
- 沒有任何參考稿的從零設計（會先寫一份很短的 Design Direction 再動手）。

四種模式：

- `review`（預設）：只看不改，產出報告。
- `fix`：審查之後動手修，修完重新驗證。
- `prevent`：生成 UI 前先陳述決定，生成後自我審查。
- `rules`：替專案寫或更新 `ANTI_AI_STYLE_RULES.md`。

會產出：

- 逐項清單：tell 編號、位置（`file:line`、story 或 Figma node）、判定、要換成什麼、該修在哪一層
- 保留清單：長得像 AI 味但有設計依據、所以不動的項目
- 待確認清單：主色、字型這類品牌層級的選擇，沒有依據時不擅自更換

修正順序固定：畫面類型 → 內容 → 主從層次 → 密度 → 字 → 色 → 表面 → 裝飾 → 動態。內容還是假資料時先修內容，不先修陰影。

原始碼掃描（只列出候選項，不是判決）：

```bash
node <cm-skills path>/anti-ai-style/scripts/scan_ai_tells.mjs <UI 原始碼路徑> --rules design-system/ANTI_AI_STYLE_RULES.md
```

專案規則檔的 `Evidenced Exceptions` 表格列出的 tell 編號會被標成「允許」，不算問題。

範例：

```text
用 $anti-ai-style 審查 src/pages/Dashboard.tsx，這次只做 review，列出每一項的位置、有沒有設計依據、建議換成什麼。
用 $anti-ai-style 把 ./prototype 的首頁去 AI 味，設計依據在 design-system/，修完給我前後對照。
用 $anti-ai-style 的 rules 模式，依 design-system/ 的萃取結果寫出這個專案的 ANTI_AI_STYLE_RULES.md。
```

完整說明：`anti-ai-style/README.md`（中文）、`anti-ai-style/README.en.md`（English）。

### `$uiux-director`

用途：產品團隊的 UI/UX 與動效設計總監，PM、設計師、工程師都能用；它會先確認你負責什麼，依角色調整說法，並只讓負責的人定案。先釐清產品給誰用、核心任務是什麼，再定出設計方向並寫進目標專案的 `product-design/`，之後不管哪個 AI 做畫面都照這份方向做。

適合情境：

- 從一個點子開始，想在寫畫面之前先定出方向，而不是讓 AI 用預設樣式填滿。
- vibe coding 做到一半，擔心使用者會迷路、核心功能藏太深、畫面很像模板。
- 要加、刪、搬功能，想先知道會不會把重要功能擠深。
- 要找團隊的設計師確認，或交接給設計師。
- 有人加入或接手產品（新的 PM、工程師），需要一頁交接；或只是想問「為什麼這樣設計」。
- 想讓產品團隊看到一個畫面或一個功能從最初到現在怎麼演變，需要一份可以簡報的頁面或影片。
- 產品要大改版（換客群、換方向），不想讓改版前的決定繼續套在新畫面上，也想先想好老使用者怎麼跟上。

八個模式：

- `discover`：一次問一題釐清 TA 與產品目的，研究參考產品，把 PM 喜歡的參考截圖量成可以借的做法，起草設計原則，做兩到三個方向的比較頁（每個方向有設計概念、識別點、字體計畫與動效性格；示範畫面是做完的畫面，有狀態列、標題列、導覽、圖示與圖表，不是草圖），PM 選定後寫成文件，並把選定的示範存成基準畫面（`reference-screens/`），之後的畫面都照它的完成度做。已經有 brief 的產品要大改版時也走這個模式：先問要重開哪些（客群、外觀、導覽），第一份文件改寫前把舊文件封存到 `archive/日期/`、舊紀錄搬到 `log/`，新方向寫好後把舊慣例分成照舊、換掉、要 PM 決定三組一次整理；還沒整理完時，舊慣例和新方向衝突就照新方向做。產品已經有人在用時，接著列出老使用者會碰到的改變，問 PM 怎麼上線（一次全換、逐畫面換、先給部分使用者、新舊並存可切回；後兩種交給工程），提醒上線前先量成功指標的基準，並替打破習慣的改變加上有到期日的臨時提示，記在 `EXPERIENCE_MAP.md` 的 Transition 段落；提示到期後會提議拿掉。
- `build`：照設計方向做畫面與元件，做完把畫面跑出來自己檢查視覺工藝（V1–V15，V15 是和選定方向的基準畫面比完成度）與動效（MO1–MO10），回覆最多四個部分。
- `review`：體驗健檢，產出分 P0／P1／P2 的報告（網頁版附截圖），可選擇讓 AI 扮演 persona 實際操作；不改程式碼。
- `fix`：只修 PM 勾選的項目，只動畫面，不碰資料流、state、API 與事件邏輯。
- `feature-change`：增刪搬功能前先說明放哪、要點幾下；專案有 Spectra 或 OpenSpec 時可以走變更提案。
- `designer-check`：整理一頁設計師 30 分鐘看得完的確認單，決定寫回文件；設計師用白話說的理由，決策紀錄會寫成設計術語並附上原話。
- `handoff`：有人加入或接手時，寫一頁交接文件（等他回答的事、已經定案的事、最近的變更、依角色不同的重點）。
- `story`：把一個畫面或一個功能的演變做成可以直接放映的簡報頁（每一步：改動前後的截圖、改了什麼、為什麼、誰決定），需要時再轉成影片。圖來自 `history/` 的截圖，原因只取自決策紀錄，紀錄沒寫的不會補；比截圖更早的改動照紀錄寫成沒有圖的步驟，要的話可以從 git 歷史補拍；不改程式碼，也不寫決策紀錄。影片需要電腦上已有 Chromium 系列瀏覽器與 ffmpeg，缺的時候會先問，不會自己安裝。

會產出（在目標專案的 `product-design/`）：

- `PRODUCT_BRIEF.md`、`DESIGN_DIRECTION.md`、`DESIGN_CONVENTIONS.md`（設計慣例：從你說過和糾正過的事累積的產品規則）、`EXPERIENCE_MAP.md`、`DECISION_LOG.md`（最多 30 筆，更早的原文搬到 `log/年份.md`；有人用白話說的理由寫成設計術語，句尾附 30 字以內的原話，對照在 `uiux-director/references/design-terms.md`）
- `direction-comparison.html`（方向比較頁）、`color-system.html`（色彩系統頁）
- `reference-screens/`（基準畫面：選定方向的示範截圖）、`direction-assets/`（示範畫面用到的產品素材）
- `reviews/` 底下的健檢報告、`handoffs/` 底下的交接文件
- `archive/日期/` 底下大改版前的文件（原樣複製，平常不讀）
- `history/` 底下每次改到畫面留下的截圖與索引（哪一天、哪個畫面、看得出來改了什麼）；第一次留時會說一句，可以回「不用留」
- 專案根目錄的 `AGENTS.md` 與 `CLAUDE.md`：開始使用後，它會自動在這兩個檔案加一小段說明（缺的檔案直接建立，不會先問），之後 Cursor、Codex、Claude Code 不用點名就會先讀設計文件再做畫面；寫完會用一句話告訴你，不想要可以請它移掉。
- `stories/` 底下的演變簡報：故事檔（`.json`）、簡報頁（單一 `.html`，圖都包在裡面，← → 換頁、F 全螢幕、P 自動播放），要影片時加上 `.mp4`

和 AI 記憶、規格文件的差別：AI 記憶記的是 AI 對你個人的了解，只有你看得到；`openspec/` 這類規格文件記每個功能怎麼運作、怎麼驗收；`product-design/` 記整個產品給誰用、長什麼樣、怎麼走，放在專案裡給整個團隊和每個 AI 工具讀。對照表在 `uiux-director/README.md` 的「和 AI 記憶、規格文件有什麼不同」。

搭配的 skill：安裝時會一併裝上 `$anti-ai-style`、`$ds-governance`、`$storybook-product-prototype`（`--no-deps` 可以只裝它本身）。它也知道 cm-skills 其他 skill 什麼時候該上場（整理設計系統、Storybook 元件、正式實作、接真實資料、比對設計稿、簡報）：已經裝了就直接用並告訴你交給誰；你要的正是那個 skill 做的事而還沒裝時，只補裝那一個；只是下一步的建議則最多提一句。對照表在 `uiux-director/references/skill-routing.md`。它也會看專案走到「skill 路線圖」的哪一站（設計方向 → 設計系統 → 元件庫 → 原型 → 正式實作 → 真實資料），在用得上的時候用一句話提議下一站，例如畫面已經有六個、還沒有設計系統時提議 `$design-system-extractor`；說「這個專案不用」就記在 `DECISION_LOG.md`，之後不再提。專案有 Storybook 這類元件庫時，它會先掃一遍元件庫，把每個元件在這個產品裡的用途和組法（例如「自選股列」由哪些元件組成）記在 `product-design/COMPONENT_GUIDE.md`，做畫面時照組法用現有元件組，不在畫面裡另外刻；元件庫缺的變體交給 `$ds-governance` 把關，健檢多檢查 CL1–CL3（元件被重做、被用錯、同一個組合有兩種做法）。加一個產品還沒有的做法（例如第一次做到價提醒）或從 0 到 1 做研究時，它會先到 Mobbin、Page Flows、Pinterest、Dribbble 這類平台看已上架的產品怎麼做，歸納成兩三種做法，畫成 `product-design/decisions/日期-主題.html` 決策頁（線框、在哪裡看過、對使用者和開發的影響、建議選哪個）讓你選；只用你自己瀏覽器裡已登入的帳號，遇到登入牆就停，別人的截圖和配色不搬進專案。

導入自己的 skill：說「把 dataviz 接進 uiux-director」，它會讀那個 skill、擬一份登記給你看，你說好才寫進專案的 `product-design/SKILLS.md`。登記時指定在哪一步用（`discover.research`、`discover.direction`、`build.before`、`build.compose`、`build.check`、`review.checks`、`fix.recheck`、`feature-change.impact`、`on-request`）和什麼條件下用，也可以用自己的 skill 取代內建的、或停用某個內建的。只用已經裝好的 skill，登記檔不會觸發安裝。

內附腳本：

```bash
node <cm-skills path>/uiux-director/scripts/color-check.mjs palette --primary "#1F3A68"
node <cm-skills path>/uiux-director/scripts/reference-measure.mjs product-design/references/bank-home.png
node <cm-skills path>/uiux-director/scripts/project-memory.mjs status <專案資料夾>
node <cm-skills path>/uiux-director/scripts/reading-list.mjs --sizes
node <cm-skills path>/uiux-director/scripts/screen-history.mjs list <專案資料夾> --feature "到價提醒"
node <cm-skills path>/uiux-director/scripts/story.mjs draft <專案資料夾> --screen "自選股首頁"
```

第一個推出整套色票並檢查對比與色盲可辨識度；第二個量 PM 給的參考截圖：顏色面積、內容的位置與間距、左邊界；第三個回報設計文件的大小、紀錄與待確認的數量、最近十筆紀錄有沒有寫太長、各類慣例的條數與該做的整理（另有 `skills` 檢查登記的 skill、`rotate` 搬移舊紀錄、`refresh-block` 更新指示檔區塊、`redesign` 在大改版前封存文件並搬移舊紀錄；改版後也回報還有幾條舊慣例沒重看）；第四個列出每一種請求要讀多少規則說明與它的上限；第五個列出一個功能或畫面每一版的截圖時間軸（另有 `add` 存一張、`check` 核對索引與檔案）；第六個把那條時間軸起草成一份故事檔，並列出那幾天的決策紀錄（另有 `build` 產生簡報頁、`frames` 把每一頁輸出成 PNG、`video` 接成 MP4）。

這個 skill 的規則說明有二十多份，AI 不會每次全讀：決定要做哪一種事之後，執行 `reading-list.mjs <模式>` 只印出那一種需要的段落，遇到特殊情況才多讀一段。同一個做畫面的請求，剛改成照清單讀時，實測要讀的說明從約 19.8 萬字元降到約 14.6 萬（少 26%）。只改一句文案、一個尺寸、一個間距或一個既有顏色時，用更短的 `build-small`：約 5.4 萬字元，完整的 `build` 約 8.8 萬。清單在 `uiux-director/references/reading-list.md`；新增規則段落時要把它放進清單，測試會檢查。

範例：

```text
用 $uiux-director 幫我釐清這個產品：給退休族看存股的 App。
照設計方向做自選股頁。
用 $uiux-director 幫我健檢 ./my-app，我怕使用者會迷路。
我喜歡這個 App 很乾淨（附截圖），定方向的時候參考它。
```

完整說明：`uiux-director/README.md`。

### `$design-system-to-storybook`

用途：把已整理好的設計系統文件落地成 Storybook 元件庫。

適合情境：

- 已經有 `design-system/` 和 `tokens/`。
- 想建立 Storybook foundations、shared components、stories。
- 想讓元件可被之後的產品畫面重用。

會做的事：

- 讀 design-system docs 和 tokens。
- 建立或更新 Storybook。
- 建立 token-backed components。
- 補 stories 和驗證。
- 可搭配 Figma export/import workflow。

範例：

```text
Use $design-system-to-storybook with design system at ./design-system and product repo at ./apps/web.
```

元件很多、要分好幾次做時，AI 會用下面兩支腳本；你也可以自己執行來看進度：

```sh
node <cm-skills path>/design-system-to-storybook/scripts/next_component.mjs <設計系統資料夾的上一層>
node <cm-skills path>/design-system-to-storybook/scripts/audit_storybook_gates.mjs <設計系統資料夾的上一層>
```

- 第一支印出下一個要做的元件，以及它的依賴、狀態清單、比對報告和來源。接續工作時不必重讀整份計畫。
- 第二支檢查標成 `done` 的元件是否缺紀錄：狀態清單沒列或沒人確認、有設計稿卻沒有比對報告、比對出的嚴格差異還沒處理、依賴還沒完成、缺元件文件、缺 story 或 Autodocs、實作對照表沒登記。加 `--strict` 時有缺就回傳失敗。
- 舊專案第一次執行可能會列出一長串，因為這個檢查是後來才加的。要補做還是接受由你決定，AI 不會自己補填確認紀錄。

### `$ui-screenshot-to-storybook-product`

用途：從單張 UI 圖片或 Figma export 開始，拆出元件，再組產品畫面。

適合情境：

- 你只有一張 screenshot 或 mockup。
- 想避免直接做一次性 page CSS。
- 想先把畫面拆成共用元件。

搭配方式：

- 如果畫面背後還沒有設計系統，先用 `$design-system-extractor`。
- 如果已有設計系統和 Storybook，可直接用這個 skill 做 screen-to-components。

範例：

```text
Use $ui-screenshot-to-storybook-product on reference/dashboard.png and implement it through reusable Storybook components.
```

### `$storybook-product-prototype`

用途：把產品想法變成可點擊的 Storybook prototype 和前端 handoff 文件。

適合情境：

- 還在討論產品流程。
- 想先確認 route、state、data contract、acceptance。
- 想把設計/產品想法交給工程師、Cursor、Claude Code、Codex 或其他 AI coding agent 繼續開發。

會產出：

- `PRD.md`
- `FLOW_SPEC.md`
- `UI_SPEC.md`
- `DATA_SPEC.md`
- `PRODUCTION_HANDOFF.md`
- `ACCEPTANCE.md`
- `IMPLEMENTATION_GUIDE.md`
- typed route metadata
- deterministic fixtures（`.ts` 之外同時寫 `fixtures/<group>.json`，原生平台和 mock adapter 可直接讀）
- `docs/TOKENS.json`（W3C DTCG token 交換格式，由 `scripts/export_prototype_contracts.py` 從 CSS 的 `--proto-*` alias 匯出）
- `docs/flow.json`（由 `scripts/export_flow.py` 匯出，可加 `--swift` / `--kotlin` 生成 Swift route enum 與 Kotlin sealed class 導航骨架）
- `docs/HANDOFF_MANIFEST.json`（`--handoff-ready` 全數通過時產出）
- Storybook prototype
- Static Flow export

交接定版與漂移偵測：`--handoff-ready` 全數通過時會產出 `docs/HANDOFF_MANIFEST.json`，記錄每份文件的 sha256、route/fixture 快照、Review Status 和 changelog 版本（可用 `--changelog "摘要"` 標註）。之後用 `--verify-manifest` 可以偵測「團隊 demo 確認後又改了文件」，列出漂移的檔案並以非零 exit code 結束。

交接驗證另外會擋兩件事。第一，`PRODUCTION_HANDOFF.md` 的「🚧 擋開工」清單還有編號項目：要先和 owner 定案、把結論記進「不擋開工」底下的決策表格（Status 填 `confirmed` 並寫來源），清單改成只寫「無」。留著沒答的問題去交接，接手的工程團隊只能自己猜答案。只影響部分工作的未定案決策留在決策表格就好，不會擋住交接。第二，`docs/flow.json` 和流程原始檔對不上：重新執行 `scripts/export_flow.py` 再驗證。

驗收 ID 三層貫穿：`ACCEPTANCE.md` 每條都有穩定 ID — `AC-S-*`（Storybook 驗收）、`AC-H-*`（交接驗收）、`AC-P-*`（產品驗收）。`AC-P-*` 會標記 `(assembly)`（組裝階段用 mock 就能驗）或 `(integration)`（要等真實串接才能驗），讓後面兩棒各自知道要對哪些條目負責。

多平台交接：flow 契約新增 `params`、`deepLink`、`presentation`（push/modal/sheet/fullscreen/replace）、`backBehavior`（pop/popToRoot/dismiss/none）四個 optional 欄位，FLOW_SPEC 的 Production Navigation Map 升級成「Route id × Web path × iOS destination × Android route」表格；`meta.components` 可加 `targets` 欄分別標 web/ios/android，Prototype To Frontend Map 的 Scope 欄支援 `Scope(web)` / `Scope(app)` 雙欄。舊 prototype 不需改動。

注意：這個 skill 不負責接真實 API。它會寫清楚 API/data contract（契約新增 pagination、sort/filter、freshness、mutation、error taxonomy 五個語意欄位，在模板表以 `Semantics` 欄用 `key: value` 分號簡記）和 fixtures，並在 handoff 文件的 `Data Integration Ownership` 欄位寫明真實串接由誰承接（團隊、系統、人，或 `$production-data-integration`）；不知道就記成 open decision 並指定負責釐清的人。

範例：

```text
Use $storybook-product-prototype to create a checkout flow prototype with PRD, UI Flow, Data Spec, and Frontend Handoff docs.
```

### `$frontend-product-implementation`

用途：把 handoff docs 實作成產品 repo 裡的前端功能（web 目標；原生目標請改用 `$native-product-implementation`）。

適合情境：

- 已經有 `$storybook-product-prototype` 產出的 docs，且團隊已經確認過 demo。
- 想從 0 到 1 建立 frontend product。
- 想在既有產品中新增 route、screen、feature。
- 要在 mock 模式下把前端全流程走通 — 這一棒只交付 fixtures/mock adapter，真實 API 是否就緒都不改變這個邊界。

會做的事：

- 讀 `PRODUCTION_HANDOFF.md`，再 cross-check PRD、Flow、UI、Data、Acceptance。
- 先檢查交接文件的 Review Status；`pending` 或缺章節就停下來問，與 prototype 端的 validator 形成雙重防護。
- 判斷是 greenfield 還是 existing product。
- 掃描 target repo 的 routes、screens、tokens、component library、Storybook、i18n、data pattern。
- 遵循 `$ds-governance`。
- 優先重用現有 tokens 和 shared components。
- 如果缺 token 或 shared component，先問使用者。需要建立 token 時，來源優先序以 `docs/TOKENS.json`（DTCG）為第一位。
- 建立 typed contracts、fixtures，以及 `<Feature>DataSource` 介面加 `Mock<Feature>DataSource` 實作（每個 fixture group 一個方法）。
- 在產品環境用 mock adapter 走完主要旅程與全部分支狀態，每個 transition 都能互動觸發，才算完工。
- 產出 `IMPLEMENTATION_MAP.md`（Consumed Manifest、Route Outcomes、Acceptance Traceability、Data Adapter Seams 四個固定章節），用 `scripts/validate_implementation.py` 稽核 route 終態覆蓋、evidence path 存在、`AC-P-*` `(assembly)` 條目已解決、consumed manifest hash 未漂移。
- 把全部 Scope B（新建）畫面逐一與 prototype 並排比對；Scope A（已上線）畫面明文排除 — prototype 逼真度不是修改已上線畫面的理由。
- 跑 typecheck、tests、build 或 Storybook/app preview。

注意：資料邊界是硬性的 — 任何情況都不接真實資料，沒有例外條款。交付 DataSource 介面加 Mock 之後，把替換工作連同契約轉交 handoff 文件裡記名的第三棒（`$production-data-integration`，或指定的團隊/系統）。

範例：

```text
Use $frontend-product-implementation to implement the checkout flow from ./src/pages/prototypes/checkout-flow-prototype/docs into ./apps/web. Follow $ds-governance.
```

### `$native-product-implementation`

用途：把同一份 handoff docs 實作成 iOS（SwiftUI、Xcode、SPM）或 Android（Jetpack Compose、Gradle、Kotlin）的原生功能。

適合情境：

- 交接文件的目標平台是 App，不是網頁。
- 已經有 `$storybook-product-prototype` 產出的 docs — web 和原生共用同一份，不必重寫。
- 想在既有的 Xcode / Gradle 專案中新增畫面或功能。
- 要在 mock 模式下把 App 全流程走通 — App 一樣只交付 fixtures/mock，真實串接不在 scope。

它是 `$frontend-product-implementation` 的姊妹 skill：文件讀取順序、Review Status 閘門、Scope A/B/C/U 分類、Consumed Manifest 紀錄、`IMPLEMENTATION_MAP.md` 四章節、驗收 ID traceability 全部相同語意，只有執行層換成原生。機器稽核也沿用同一支 `frontend-product-implementation/scripts/validate_implementation.py`（原生 skill 底下沒有自己的 `scripts/`），所以做原生目標時要一併安裝 `$frontend-product-implementation` 的 skill 資料夾。

會做的事：

- 從 repo 證據判斷原生架構（`.xcodeproj` / `.xcworkspace` / `Package.swift` / `settings.gradle(.kts)` / `AndroidManifest.xml`），繼承既有 app 就不再追問，也不因為一個功能需求就換平台。
- 遵循 `$ds-governance`：動 UI 之前先盤點原生 theme/token 與共用元件，能組合就不新建，缺 token 或元件要先問。
- 把 `docs/TOKENS.json` 生成 SwiftUI 的 `Color` / `Font` extension，或 Compose 的 theme object。
- 把 flow 的 `presentation` / `backBehavior` 對映到 NavigationStack push、`.sheet`、`.fullScreenCover`，或 NavHost 的 navigate 與 `popUpTo`。
- 交付 `<Feature>DataSource` protocol/interface 加上讀 `fixtures/*.json` 的 Mock 實作。
- 跑 `xcodebuild build/test`、`swiftlint`，或 `gradlew assembleDebug/test/lint`、`detekt`，並在模擬器/模擬機做冒煙測試。

注意：這個 skill 一樣不接真實資料，只交付可替換的 DataSource 接縫，真實串接交給記名的第三棒。另外，它的機制已經完備，但尚未對真實 Xcode / Gradle 專案跑過一次完整交付 — 第一次使用請預留驗證時間。

範例：

```text
Use $native-product-implementation to implement the checkout flow from ./src/pages/prototypes/checkout-flow-prototype/docs into ./apps/ios. Follow $ds-governance.
```

### `$production-data-integration`

用途：把前一棒交付的 mock adapter 換成真實的 API client、auth/session、cache、storage、persistence 和環境設定，並用 contract test 證明真實回應符合文件寫的契約。這是 prototype → production 鏈的第三棒。

適合情境：

- 功能已經用 mock adapter 走通，要接上後端。
- `PRODUCTION_HANDOFF.md` 的 `Data Integration Ownership` 指名由這個 skill 承接。
- 要證明真實 API 的回應與 `DATA_SPEC.md` 的 schema 一致。

四項固定輸入：

- `PRODUCTION_HANDOFF.md` 的 API And Data Contracts（含 Adapter interface 欄與 Semantics 欄）
- `IMPLEMENTATION_MAP.md` 的 Data Adapter Seams 表
- `fixtures/*.json`
- `DATA_SPEC.md` 的 JSON Schema

contract test 的要求：每個 fixture group 一組 — 用 JSON Schema 驗真實回應、error taxonomy 逐類斷言 UI 錯誤態對映、每個 Semantics 條目至少一條行為斷言、`fixtures/*.json` 當 shape 的黃金參考（比欄位型別，不比值）。沿用專案既有的測試框架，不引入新框架。

邊界：不改 UI 行為、route flow、元件或 token。發現契約和真實 API 不符時，回報並回寫 handoff 文件，而不是就地改 UI；endpoint 或 auth 方式不明時停下來問記名 owner，不自行發明。

範例：

```text
Use $production-data-integration to replace the mock adapters for the checkout flow in ./apps/web with real API clients, using the contracts in ./src/pages/prototypes/checkout-flow-prototype/docs.
```

### `$ds-governance`

由本 repo 的 [`ds-governance/SKILL.md`](../ds-governance/SKILL.md) 維護。核心是可直接讀取的 Markdown，不依賴特定 agent 的提問工具、MCP 或 Storybook。`agents/openai.yaml` 只提供 Codex 顯示資訊。

從 cm-skills repo 安裝到三個 agent：

```bash
node scripts/install_agent_skills.mjs --agent all --scope user --skill ds-governance --dry-run
node scripts/install_agent_skills.mjs --agent all --scope user --skill ds-governance
```

若目標已有同名 skill，先比對再以 `--force` 更新。專案安裝使用 `--scope project --project-root <產品 repo>`。

用 `--skill` 點名 skill 時，安裝腳本會一併安裝 [`scripts/skill-dependencies.json`](../scripts/skill-dependencies.json) 登記的相依 skill，例如點名 `frontend-product-implementation` 或 `native-product-implementation` 會帶上 `ds-governance`，點名 `uiux-director` 會帶上 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`。

- 已經安裝的相依 skill 保留原樣，不會被覆蓋；`--force` 只取代被點名的 skill。要更新被保留的那一個，就點名它並加 `--force`。
- `--no-deps`：只裝點名的 skill。
- `--missing-only`：只補上還沒有的，已經有的（包含被點名的）完全不動。
- 安裝到使用者資料夾時，腳本會在 skills 資料夾留下 `.cm-skills-source.json`，記下這份 cm-skills 的位置。

以下 opt-in 交付模式另外會把這次用到的 skill 記錄在專案裡；登記為 `companion` 的 skill 不算在交付內容內。

將本次真正用過的 skills 與必要支援檔案放進同一個 repo：

```bash
node scripts/install_agent_skills.mjs --agent all --scope project --project-root <產品 repo> --skill storybook-product-prototype,native-product-implementation --record-usage --dry-run
node scripts/install_agent_skills.mjs --agent all --scope project --project-root <產品 repo> --skill storybook-product-prototype,native-product-implementation --record-usage
```

`--record-usage` 只接受 project scope 與明確 `--skill` 名單，不能用 `all`。名單表示呼叫方聲明本次用過的 skills，必要依賴另外列示；native 會帶入 `ds-governance` 與作為 support 的 frontend skill，讓共享規格、token bootstrap reference、`validate_implementation.py` 在新 clone 中都可讀取。support 不代表執行 web 階段，也不會自動安裝 `production-data-integration` 等下一階段接收者。prototype 保留既有 standalone fallback；實際用了選用 companion 時，將它明確加進名單。

交付會累積更新 `docs/SKILL_USAGE.json`，記錄來源 repo、commit、dirty 狀態、source／installed content hash、使用／依賴角色與 repo 相對路徑。不是 Git 來源時 commit 為 `null`、dirty 為 `null`，不把不明狀態寫成乾淨來源。同時維護 `CLAUDE.md` 與 `AGENTS.md` 的 `CM-SKILLS:USAGE` 受管區塊，保留其他 bytes。重跑不重複區塊，相同內容可直接重跑；有差異的既有 skill 仍須檢查後以 `--force` 更新。

參數、必要依賴、目的地、既有 usage JSON、受管標記與不可攜 symlink 會在複製前檢查；失敗或 dry-run 不寫檔。依輸出的 allowlist 將 skills、usage JSON、CLAUDE 與 AGENTS 文件納入版本控制，其他人 clone 後才能共用。被 ignore 的交付路徑會明列，安裝器不改 `.gitignore`，也不自動 stage／commit；本機交付完成不代表已發布。

在三個 agent 都可直接說：「先讀 `<cm-skills path>/ds-governance/SKILL.md`，再依它檢查這次 UI 修改。」請求中指定 checkout 時，以該來源為準；已有舊名 `design-system-governance` 的安裝不會自動被覆寫或刪除。兩個並存時功能重疊，建議移除舊的；移除之前，先把還指向舊名稱的已安裝 skill 以 `--force` 更新成本 repo 的版本（`frontend-product-implementation`、`native-product-implementation`、`storybook-tools-install` 在改名之前安裝的版本都寫著要載入舊名稱）：

```bash
node scripts/install_agent_skills.mjs --agent all --scope user --skill frontend-product-implementation,native-product-implementation,storybook-tools-install --force
```

用途：讓這次 UI 工作遵守目標專案的設計系統。可以單獨做唯讀檢查，也可以搭配實作 skill；它不取代原本的產品實作、資料串接或視覺驗收責任。

開始時提供：目標 app／package／module 路徑、這次要做或檢查的範圍，以及可用的設計稿、UI spec 或 handoff 路徑。若本次已核准特定 token 或共用元件，帶上這項決策即可，不必重複批准。

目前專案中的搭配關係：

| 使用者 | 何時使用 ds-governance |
| --- | --- |
| `frontend-product-implementation` | 寫 UI 前必須載入，先盤點再組裝。 |
| `native-product-implementation` | 寫 UI 前必須載入，套用原生 theme、元件與平台驗證慣例。 |
| `storybook-product-prototype` | 可載入時使用；找不到時保留內建 component-discovery 流程並回報。 |
| `storybook-tools-install` 的 `component-coverage-implement` | 覆核清單有 extend／build-new 時，與 design-system-to-storybook 一起載入；reuse-only 清單保持組裝範圍。 |
| `design-system-to-storybook` 產出的專案模板 | 架構文件指示後續 UI 工作遵循 ds-governance。 |

其他 UI 工作也能由你主動指定搭配；這不代表每個 skill 都會自動載入它。

執行順序：

1. 盤點實際 tokens／theme、共用元件、排版與字級、動態、localization，以及可用的 stories、previews 或測試。每項記錄來源檔案；既有盤點仍有效就沿用。
2. 對照這次需求：先重用，再組合。feature-local 排版與 helper 可以保留，不可藉此複製共用 primitive。
3. 缺 token 或需要新增／擴充共用元件時，列出證據與最小方案。已有相同範圍授權就繼續；未決定的部分才詢問，受影響的 UI 暫停，其他獨立盤點仍可進行。
4. 依原有實作流程完成，再回報重用項目、核准的新增項目、驗證結果與尚未驗證的範圍。紀錄放進既有 implementation map 或工作報告。

適用範圍與限制：

- 沿用既有二層／三層 tokens、命名與品牌風格；不強制飽和色、圓角、大字或裝飾動畫。
- Web 用現有元件與驗證方式；SwiftUI／Compose 用原生 theme、previews、測試或裝置驗證。不因治理而額外安裝 Storybook。
- 顯示文字沿用既有 localization；沒有時先確認是否建立，並記錄已授權的例外或延期範圍。
- 唯讀 review 只列發現與建議，不改檔案。只有 source review／build 證據時，不宣稱已通過互動或視覺驗收。

可以直接複製的提示：

```text
用 $ds-governance 檢查 ./apps/web 的結帳 UI 是否沿用既有 tokens、共用元件、動態和多語系。這次只列出問題與建議，不修改檔案。
```

```text
用 $frontend-product-implementation，依 ./prototype/docs 把結帳流程做進 ./apps/web，並遵循 $ds-governance。先重用現有 tokens 和元件；同範圍已核准的項目沿用決策，只詢問未決定的新增項目。
```

```text
用 $native-product-implementation，依 ./prototype/docs 把結帳流程做進 ./apps/ios，並遵循 $ds-governance。保留現有 theme 層級與原生元件，依專案已有工具驗證；缺少的驗證能力請明確列出。
```

### `$ui-compare-to-reference`

用途：比對已經實作好的 UI 和參考來源，並修正偏差。

參考來源可以是三種，不只截圖：

- Figma 檔案或 frame（優先用 Figma MCP 讀出實際數值與變數名稱）
- 設計匯出圖或截圖（沒有 Figma 權限時的備案，數值是估算）
- 另一個平台的原始碼 — 拿網頁版當標準修 App，或拿 App 當標準修網頁

適合情境：

- 畫面已經做出來了，但和設計稿不一致。
- 要把某個畫面從網頁移植到 React Native / Flutter / iOS / Android，或反過來。
- 要修正 spacing、typography、color、layout 的偏差。

修的順序是 token → 共用元件 → 組裝 → 這個畫面。它也會區分「該修的落差」和「本來就該不一樣的平台適配」，不會把合理差異當成 bug 修掉。

範例：

```text
Use $ui-compare-to-reference on https://www.figma.com/design/...?node-id=1-234 and src/screens/WalletHome.tsx.
Use $ui-compare-to-reference with apps/web/src/pages/Wallet.tsx as the reference for apps/mobile/src/screens/WalletHome.tsx.
Use $ui-compare-to-reference on reference/dashboard.png and http://localhost:3000/dashboard.
```

### `$ui-pixel-align-report`

用途：產出設計 QA 報告，不直接修正 UI。參考來源與上一個 skill 相同（Figma / 設計圖 / 另一個平台的原始碼）。

作法是把參考與實作兩邊都抽成同一份平台中立的 UI Spec 再做結構化比對，截圖是證據而不是量測工具。

適合情境：

- 需要給設計師或工程師看逐項差異。
- 想保留每個問題的截圖證據和原始設計連結。
- 想先產出報告，再決定修哪些問題。
- 需要跨平台的一致性稽核（Figma ↔ 網頁 ↔ App，或 iOS ↔ Android）。

會產出：

- 可離線開啟的 static HTML report
- `findings.json`（可直接餵給 `$ui-compare-to-reference` 修復）
- `spec/reference.json` 與 `spec/implementation.json`
- 參考與實作的完整截圖，以及每一項問題的並排截圖

範例：

```text
Use $ui-pixel-align-report on https://www.figma.com/design/...?node-id=1-234 and http://localhost:3000/dashboard.
Use $ui-pixel-align-report on reference/dashboard.png and Dashboard.stories.tsx.
```

### `$platform-parity-handoff`

用途：一個平台（先端，例如 iOS）的功能合入整合分支後，從合併 diff 和原始碼產出交接包給另一個平台（次端，例如 Android）；再在次端用一份對齊報告把所有差異收斂。

適合情境：

- 先端功能已經合入整合分支，次端要做成一樣的。
- 之前用敘述式文件交接，結果次端做出來和先端對不上、來回修很多輪。
- 需要一份跨平台對齊報告，逐項附證據。

不適合：共用契約規則、功能規劃、只做單一平台的工作。

兩種模式：

- `export`：在先端合入整合分支後執行，輸入是該功能的合併 diff（first-parent）。產出 `00-manifest.md`（九章：凍結點、變更清單、畫面 × 狀態矩陣、視覺數值、字串 id、行為契約、API／remote config／事件 key、共用元件影響、允許的平台差異，每章標明來源是 diff、原始碼還是人工）、媒體索引與 `inventory/` 清單。
- `audit`：在次端執行。實作前定位把每一項對到次端落點並整理待決清單；實作後對齊對凍結 SHA 逐項判定 `一致`／`差異`／`允許差異`／`未驗`／`待決`，每列附證據，結尾是一次回寫清單。

會做的事：

- 讀專案的 JSON profile（字串存取方式、資源目錄、mapping 欄位、事件與 remote config 的搜尋樣式），值要從原始碼確認；沒有 profile 時腳本退回範例值，只適合試跑。
- 執行五支唯讀腳本列清單；腳本只讀 git 歷史與工作樹，不連網、不建置，`--out` 不能落在任何輸入 repo 內。
- 視覺比對交給 `$ui-pixel-align-report`（報告）和 `$ui-compare-to-reference`（修復）；兩者不在時改人工截圖對照並在報告寫明。

注意：不啟動 App、不修改任何產品 repo、不查翻譯後台；交接包不是需求權威，產品決策回寫專案的需求文件。目前掃描以 Swift 先端為主，先端是 Android 時分類可用 `--platform android`，其餘要擴充 profile 或人工補。

範例：

```text
Use $platform-parity-handoff with profile docs/handoff/parity-profile.json to export the handoff pack for <feature> from merge commit <sha> on develop into docs/features/<feature>/handoff/.
Use $platform-parity-handoff with profile docs/handoff/parity-profile.json to run audit pre on docs/features/<feature>/handoff/<date>/ for the Android side.
Use $platform-parity-handoff to run audit post on docs/features/<feature>/handoff/<date>/ against the frozen SHA and end with the write-back list.
```

### `$figma-sync-back`

用途：當元件或頁面曾用 Figma export addon 匯出到 Figma、之後在 Figma 端被繼續打磨，判斷哪些 story 需要同步回 Storybook，並把每個差異導到對的修法。只判斷、不動程式碼。

作法是三方比對：拿「上次確認同步的 baseline」當基準，跟「目前 Storybook 的匯出」和「目前 Figma 的狀態」各比一次，分辨出 Figma 單邊改（回流候選）、程式碼單邊改（該重新匯出）、兩邊都改（停下來問你）。匯出工具本來就做不到位的假差異（字型換行、色域壓縮等）會被濾掉，但保留在報告中可稽核。

適合情境：

- 設計師在 Figma 上調整了匯入的元件，想知道哪些元件、哪些屬性要跟著更新。
- 元件是先在 Storybook 做好、匯出到 Figma 打磨的（原本沒有設計稿也適用 — 匯入時外掛已寫好對應識別）。
- 想在動手修改前，先拿到一份「誰改了、差在哪、該怎麼修」的報告。

會產出：

- `design-system/figma-sync-report.md`（人看）與 `.json`（機器可讀）
- 每個 story 的方向判定：`synced` / `figma-only` / `code-only` / `conflict`
- 分流建議：token 差異 → `$design-system-extractor` 的 Late-Arriving Pass 裁決；視覺差異 → `$ui-compare-to-reference`；結構差異 → 人工處理
- 待你確認的「更新 baseline」指令清單

前置需求：Storybook 專案裝有 Figma export addon（含 review-server bridge），且元件曾用 Storybook Code To Design 外掛（1.10.0 以上）匯入 Figma。

範例：

```text
Use $figma-sync-back to check which stories need syncing back from Figma.
Use $figma-sync-back to check the Button component for Figma-side changes.
```

### `$agent-automation-orchestrate`

用途：自動化流程的起始點。把重複性的工作寫成一份專案契約，之後由它執行、續跑和回報。

適合情境：

- 同一件事要在多個專案、多次重複執行。
- 想讓 Claude Code、Codex、Cursor 等 CLI 依序 fallback，其中一個不能用時換下一個。
- 已經有 `.agent-automation/config.json`，要執行或續跑某個 task。
- 設計師想用白話描述一個自動化，不想碰指令和路徑。

五種模式：`bootstrap`（建立契約）、`guide`（白話引導設定）、`run`（執行 task）、`resume`（續跑）、`status`（查狀態）。查詢和報告狀態是唯讀的，不會啟動付費 agent。

契約分工：`runners` 放各家 CLI 的指令、preflight、timeout 和環境變數名稱；`tasks` 放這個專案的指示、配套 skill、驗證指令和必要產物。憑證一律不寫進契約。

範例：

```text
Use $agent-automation-orchestrate to set up automation for ./apps/web. I want ready-for-dev Figma components built into Storybook.
```

```text
Use $agent-automation-orchestrate to run the build-components task in ./apps/web, with a dry run first.
```

### `$storybook-tools-install`

用途：把一組通用的 Storybook「Tools」頁面安裝並綁定到 React + Vite 的 Storybook 專案。目前包含 Component Coverage Analyzer（元件覆蓋率）和 Component Timeline（元件時間軸）兩個工具，預設全裝，也可以只點名安裝其中一個。

適合情境：

- 想在新專案導入「UI 圖片或 PRD → 覆蓋率報告 → 開發者審查 → 實作」的流程。
- 想要一頁依 git 歷史呈現「每個元件何時誕生」的 Component Timeline，附 live story 預覽。
- 需要 Storybook Tools 頁、dev API、檢查腳本和配套的 analyze / implement skills。
- 要更新既有安裝版本（依 `TEMPLATE_MANIFEST.json` 的版本比對，只覆蓋模板擁有的檔案；舊的單工具安裝會升級成多工具佈局）。

範例：

```text
Use $storybook-tools-install to install the Storybook tools suite into ./apps/web.
```

```text
Use $storybook-tools-install to install only the component timeline into ./apps/web.
```

完整的安裝與使用說明（含 Coverage 覆核流程、Timeline 維運、更新與客製化範圍）：`storybook-tools-install/README.md`。

### `$storybook-code-layer`

用途：在 Vite 版的 Storybook 專案安裝 Code Layer，並負責之後的檢查、更新與移除。Code Layer 是 Storybook 裡的設計模式：打開工具列開關後可以選取畫面上的元素，畫布上會浮出一個可拖移的檢視器，每個樣式值是一列「圖示、數值、token」，點一下就能換成另一個既有的 token 並即時預覽（需要時可以打開開發者資訊，看它來自哪條宣告、哪一串 token）；寫死的數值（例如 `margin: 0`、`70%`）在專案有可用 token 時也能點開，換成既有的 token，候選依「數值相同、這個屬性常用的類別、其他類別」排序（1.4.0 起）；選到 flex 容器時，版面區的方向、對齊、分布、換行也能從固定的幾個選項裡挑（這些是 CSS 關鍵字，沒有 token，會直接寫進元件樣式表）；在按下「套用到檔案」之前都只是這個瀏覽器裡的預覽，按下後才寫入 token 檔（真相與鏡像）、元件樣式表與元件規格的 Token Contract 列，寫完會驗證畫面與檔案一致，也可以還原。

適合情境：

- 設計系統已經是三層 token（`ref → sys → comp`），想讓設計師直接在 Storybook 上調整元件的 token 綁定，而且結果落在真實原始碼。
- 已經裝過，要確認安裝是否完整（`--check`）、升級到新版模板（`--update`，不會覆蓋你改過的檔），或整個移除（`--uninstall`，只拿走安裝器放進去的東西）。
- 需要為專案產生或檢視綁定設定（token 檔位置、元件目錄、檢查指令、規格目錄）。腳本只提出草稿與證據，每個無法由證據決定的項目都會請你確認。

它只改綁既有的 token，不會新增 token 或寫入任意數值。只在 `storybook dev` 存在；面板需要 Chromium 系瀏覽器。介面有中文與英文，每個人可以在檢視器標題列的「中／EN」按鈕自己切換，選擇記在自己的瀏覽器（1.5.0 起）。

選用的「請 AI 修改」（1.3.0 起，預設關閉）：在檢視器旁的對話框用文字描述檢視器做不到的修改，由你電腦上的 AI 命令列工具（預設 Claude Code）經 `$agent-automation-orchestrate` 在專案的複本上完成。每次請求都會使用你自己的額度，而且要你在瀏覽器外按允許（macOS 系統對話框，或終端機的確認碼）；只有「修改既有檔案、而且在允許範圍內」的結果會寫進專案，整筆可以還原，其他結果專案完全不變。要啟用時請 AI 先說明這些事，你同意後它才會執行 `enable_agent.mjs`。

範例：

```text
Use $storybook-code-layer to set up Code Layer in ./apps/web: propose the binding, show me what needs my confirmation, then install with a dry run first.
```

```text
Use $storybook-code-layer to update the Code Layer installation in ./apps/web to the current template, dry run first.
```

```text
Use $storybook-code-layer to explain what enabling AI requests in ./apps/web would allow, then enable them if I agree (dry run first).
```

操作說明（面板怎麼用、套用與還原、已知限制）：`storybook-code-layer/README.md`。

### `$design-automation-hub-install`

用途：把 Design Automation Hub 安裝到指定的目標專案。

適合情境：

- 其他專案需要同一套「Figma 清理 → AI 計畫 → 人工確認」流程。
- 不想複製整個產品 repo，也不想再裝第二套通用 runner。
- 需要先看不寫入任何檔案的安裝計畫再決定。

它會在既有的自動化契約上只加入 `figma-cleanup` task，保留原本的 runners 和其他 tasks。Figma Desktop 的 manifest 匯入是刻意保留給人工執行的步驟。

範例：

```text
Use $design-automation-hub-install to preview a Design Automation Hub installation for ./apps/web.
```

## 建議工作流

### 工作流 1：從設計稿到可重用元件庫

適合：你有 Figma、截圖、既有 app，想建立設計系統和元件庫。

```text
$design-system-extractor
-> $design-system-to-storybook
-> $ui-compare-to-reference
```

說明：

1. 先萃取設計系統。
2. 再把 tokens 和 components 做進 Storybook。
3. 最後比對實作和參考圖。

### 工作流 2：從產品想法到前端功能（web）

適合：你有產品需求，但還沒開始做 production frontend。

```text
$storybook-product-prototype
-> 團隊 demo 確認（人類）
-> $frontend-product-implementation
-> $production-data-integration
-> $ui-compare-to-reference
```

說明：

1. 先用 prototype skill 產出 PRD、Flow、Data Spec、Production Handoff，再用 `--handoff-ready` 定版並產出 `HANDOFF_MANIFEST.json`。
2. 團隊看過 demo、把 Review Status 改成 confirmed — 這一站沒有自動化能代勞。蓋章前先把「🚧 擋開工」清單清空（只寫「無」），否則 `--handoff-ready` 不會通過。
3. 再用 frontend implementation skill 把 docs 實作到產品 repo，在 mock 模式下走通全流程。
4. 接著用 data integration skill 把 mock adapter 換成真實 API、auth、cache，並補上 contract test。
5. 最後用 compare skill 做視覺校正。

### 工作流 3：用同一份交接文件做原生 App

適合：產品要出 iOS 或 Android 版，而 prototype 已經做好。

```text
$storybook-product-prototype
-> 團隊 demo 確認（人類）
-> $native-product-implementation
-> $production-data-integration
-> $ui-compare-to-reference
```

說明：

1. 先用 prototype skill 產出同一份 handoff 文件，再用 `--handoff-ready` 定版 — 原型製作、團隊 demo 確認、交接定版這三站平台中立，平台分岔點在交接定版之後（web 走 `$frontend-product-implementation`，原生走 `$native-product-implementation`）。
2. 團隊看過 demo、把 Review Status 改成 confirmed — 這一站一樣沒有自動化能代勞。蓋章前同樣要先把「🚧 擋開工」清單清空。
3. 用 native implementation skill 在 mock 模式下把畫面和流程做出來，產出與 web 同格式的 `IMPLEMENTATION_MAP.md`。
4. 資料串接同樣交給 data integration skill，不因平台分成兩套 — 兩條線的對照表格式相同，這一站不需要知道是哪一條做的。
5. 最後用 compare skill 做視覺校正，過程中保留合理的平台適配差異。

注意：`$native-product-implementation` 的機制已完備，但尚未對真實 Xcode / Gradle 專案跑過一次完整交付，第一次使用要預留驗證時間。

### 工作流 4：從單張畫面開始做產品頁

適合：你只有一張 screenshot 或 Figma export。

```text
$ui-screenshot-to-storybook-product
-> $frontend-product-implementation
-> $ui-compare-to-reference
```

說明：

1. 先拆出畫面中的可重用 UI blocks。
2. 再把它接進產品 repo 的 route 或 screen。
3. 最後比對實作結果。

如果完全沒有 design system，應先改成：

```text
$design-system-extractor
-> $design-system-to-storybook
-> $ui-screenshot-to-storybook-product
```

### 工作流 5：既有產品新增功能

適合：產品 repo 已經存在，只是要新增一個頁面或功能。

```text
$frontend-product-implementation + $ds-governance
-> $production-data-integration
-> $ui-compare-to-reference
```

說明：

1. 先讀既有 repo 的 routes、tokens、shared components、i18n、tests。
2. 依照 design-system governance 重用現有元件。
3. 真實 API 一律不在這一棒的 scope：用 typed contracts、fixtures、mock adapters，真實串接交給記名的第三棒。
4. 由記名的第三棒接上真實資料並補 contract test。
5. 最後比對畫面。

### 工作流 6：設計 QA 和交付報告

適合：你想要一份可交付的設計差異報告。

```text
$ui-pixel-align-report
-> $ui-compare-to-reference
```

說明：

1. 先產生 pixel alignment report。
2. 再根據 report 修正 UI。

### 工作流 7：把流程變成可重複的自動化

適合：上面某個工作流已經做過幾次，想讓它可以重複執行。

```text
$agent-automation-orchestrate
-> 契約中指定的配套 skill
-> $ui-compare-to-reference
```

說明：

1. 用白話描述要自動化的事，讓它建立 `.agent-automation/config.json`。
2. 驗證契約，先 dry run 看執行計畫，再實際執行。
3. 每次執行結束後檢查驗證指令和必要產物，需要時用 `resume` 續跑。

如果要自動化的是 prototype 到 production 這條鏈，`storybook-product-prototype/references/pipeline-stations.md` 有一份可直接改用的編排範例：六站分工、把關條件，團隊 demo 確認保持人類停點，後面幾站以交接定版的 manifest 為前置條件。

### 工作流 8：一個平台做完，交接給另一個平台

適合：iOS 或 Android 其中一端已經把功能合入整合分支，另一端要做成一樣的。

```text
先端功能合入整合分支（人類確認凍結點）
-> $platform-parity-handoff（export）
-> $platform-parity-handoff（audit pre）
-> $native-product-implementation 或專案原本的實作流程
-> $platform-parity-handoff（audit post）
-> $ui-pixel-align-report / $ui-compare-to-reference
```

說明：

1. 先確認先端已合入整合分支，並準備好專案的 JSON profile；還在 feature branch 上的只能當參考。
2. 在先端用 export 從合併 diff 產出交接包，每章標明來源是 diff、原始碼還是人工。
3. 次端開工前用 audit pre 定位落點，把人工判斷的項目整理成開工前要決定的清單。
4. 照專案原本的流程實作；這個 skill 不動次端程式碼。
5. 做完後用 audit post 逐項判定並附證據，視覺差異交給比對報告與修正 skill；最後把回寫清單一次回到專案的需求文件。

### 工作流 9：PM 從想法到有設計方向的畫面

適合：PM 想先定出設計方向，再讓 AI 做畫面，或 vibe coding 做到一半想健檢。

```text
$uiux-director（discover）
-> $uiux-director（build），搭配 $anti-ai-style 與 $ds-governance
-> $uiux-director（review → fix）
-> $uiux-director（designer-check，有設計師時）
-> $storybook-product-prototype（要給工程交接文件時）
```

說明：

1. `discover` 一次問一題確認 TA 與核心任務，再研究參考產品；PM 喜歡的參考截圖會量出造成那個感覺的二到四件事。
2. 方向比較頁放兩到三個方向，每個方向有設計概念、識別點、字體計畫與動效，示範畫面做到上線的完成度；PM 看著選，選定後寫進 `product-design/`，選定的示範存成基準畫面。
3. 之後做畫面、加頁面不必點名，AI 會照方向做，做完自己看一遍畫面再交。
4. 想知道使用者會不會迷路時跑 `review`，勾選要修的項目再 `fix`；要給設計師看時用 `designer-check`。

## 哪些 Skill 常常搭配使用

| 上游 skill | 下游 skill | 為什麼搭配 |
|---|---|---|
| `$design-system-extractor` | `$design-system-to-storybook` | 先有設計系統文件，再落地成元件庫。 |
| `$design-system-extractor` | `$anti-ai-style` | 萃取時用它的規則目錄與寫法產出專案的 `ANTI_AI_STYLE_RULES.md`；沒裝時 extractor 用自己的基本版。 |
| `$anti-ai-style` | `$ds-governance` | 去 AI 味的修正若動到 token 或共用元件，照設計系統的核准流程走。 |
| `$uiux-director` | `$anti-ai-style` | 做畫面前用 prevent 模式，把設計方向當成已選定的方向，不當成 AI 味。 |
| `$uiux-director` | `$ds-governance` | 做畫面時新增或修改 token、共用元件，照核准流程走。 |
| `$uiux-director` | `$storybook-product-prototype` | 方向定好後，需要給工程的交接文件與可點擊原型時接手。 |
| `$design-system-to-storybook` | `$storybook-product-prototype` | 有元件庫後，prototype 可以重用 shared components。 |
| `$storybook-product-prototype` | `$frontend-product-implementation` | prototype docs 會成為 web production frontend 的實作輸入。 |
| `$storybook-product-prototype` | `$native-product-implementation` | 同一份 prototype docs 也能交給原生目標，交接定版之前不必為平台分岔。 |
| `$frontend-product-implementation` | `$production-data-integration` | 前端只交付可替換的 DataSource 接縫，真實 API、auth、cache 由第三棒接上。 |
| `$native-product-implementation` | `$production-data-integration` | 原生組裝同樣只交付 mock 接縫，資料串接不因平台而分成兩套。 |
| `$frontend-product-implementation` | `$ui-compare-to-reference` | 功能做完後，用參考圖檢查視覺偏差。 |
| `$native-product-implementation` | `$ui-compare-to-reference` | App 畫面同樣要跟 prototype 或設計來源比對，且會保留合理的平台適配差異。 |
| `$ui-pixel-align-report` | `$ui-compare-to-reference` | 先產出差異報告，再修正畫面。 |
| `$native-product-implementation` | `$platform-parity-handoff` | 先端合入整合分支後，用它把功能交接給另一個平台，而不是靠敘述文件。 |
| `$platform-parity-handoff` | `$ui-pixel-align-report`／`$ui-compare-to-reference` | 對齊審計把視覺比對交給它們；不在時改人工對照並在報告註明。 |
| `$figma-sync-back` | `$ui-compare-to-reference` | 分流報告裡的視覺差異，交給它以 Figma 節點為標準修正。 |
| `$figma-sync-back` | `$design-system-extractor` | 分流報告裡的 token 差異，走 Late-Arriving Authoritative Source Pass 裁決。 |
| `$ds-governance` | Frontend／Native 實作；其他 UI 工作可指定搭配 | 實作前盤點並重用，僅詢問未授權缺口；詳細必要／條件式關係見上方專節。 |
| `$agent-automation-orchestrate` | 契約中指定的配套 skill | runner 保持通用，專案自己的指示和驗證寫在 task 契約裡。 |
| `$design-automation-hub-install` | `$agent-automation-orchestrate` | 在既有契約上加 `figma-cleanup` task，不用再裝第二套 runner。 |

## 給 AI coding agent 的請求模板

這些模板可以直接用在 Cursor、Claude Code、Codex 或其他 AI coding agent。若該工具不支援 `$skill-name` 觸發，請把句子改成「先閱讀 `<skill folder>/SKILL.md`，再依照該 workflow 執行」。

### 檢查這次 UI 是否遵守設計系統

```text
用 $ds-governance 檢查 <目標 app/package 路徑> 的 <畫面或變更範圍>，參考 <設計規範路徑>。這次只做 review，列出重用情況、缺口與建議，不修改檔案。
```

### 檢查畫面有沒有 AI 味

```text
用 $anti-ai-style 審查 <畫面、story 或檔案路徑>，設計依據在 <設計系統或參考稿路徑>。這次只做 review：列出每一項的 tell 編號、位置、有沒有依據、建議換成什麼，不修改檔案。
```

### 定設計方向（PM）

```text
用 $uiux-director 幫我釐清這個產品：<一句話描述產品與給誰用>。我喜歡 <網址或截圖路徑>，因為 <喜歡它哪一點>。
```

### 健檢使用者會不會迷路

```text
用 $uiux-director 幫我健檢 <專案路徑>，我擔心 <使用者會迷路／功能藏太深／畫面很像模板>。要不要讓 AI 扮演使用者實際操作，先問我。
```

### 建立設計系統

```text
Use $design-system-extractor to extract a reusable design system from <reference paths or Figma URL>.
```

### 建立 Storybook 元件庫

```text
Use $design-system-to-storybook with design system at <design-system path> and product repo at <repo path>.
```

### 建立產品 prototype 和 handoff

```text
Use $storybook-product-prototype to create a prototype for <feature name>. Include PRD, Flow Spec, UI Spec, Data Spec, Production Handoff, Acceptance, and deterministic fixtures.
```

### 實作到產品 repo

```text
Use $frontend-product-implementation to implement <feature name> from <handoff docs path> into <product repo path>. Follow $ds-governance. Real API integration is out of scope; use typed contracts, fixtures, and mock adapters.
```

### 實作到原生 App

```text
Use $native-product-implementation to implement <feature name> from <handoff docs path> into <iOS or Android app path>. Follow $ds-governance. Real data wiring is out of scope; deliver typed DataSource interfaces with mock implementations reading fixtures/*.json.
```

### 把 mock 換成真實資料

```text
Use $production-data-integration to replace the mock adapters for <feature name> in <product repo path> with real API clients, using the contracts in <handoff docs path> and the Data Adapter Seams table in IMPLEMENTATION_MAP.md. Add contract tests and do not change UI behavior, routes, components, or tokens.
```

### 比對畫面

```text
Use $ui-compare-to-reference on <reference screenshot> and <local URL or route or component file>.
```

### 產出 QA 報告

```text
Use $ui-pixel-align-report on <reference screenshot> and <local URL>.
```

### 交接給另一個平台

```text
Use $platform-parity-handoff with profile <profile path> to export the handoff pack for <feature> from merge commit <sha> on <integration branch> into <output dir>.
```

### 在另一個平台做對齊審計

```text
Use $platform-parity-handoff with profile <profile path> to run audit pre on <handoff pack dir> for the <follower platform> side.
Use $platform-parity-handoff to run audit post on <handoff pack dir> against the frozen SHA and end with the write-back list.
```

### 檢查 Figma 端修改要不要同步回來

```text
Use $figma-sync-back to check which stories need syncing back from Figma. Storybook runs at <storybook URL>.
```

### 建立自動化

```text
Use $agent-automation-orchestrate to set up automation for <repo path>. <用白話描述你想自動化的事>.
```

### 執行既有的自動化

```text
Use $agent-automation-orchestrate to run the <task id> task in <repo path>, with a dry run first.
```

## 重要原則

- 如果是 UI 實作，優先使用 `$ds-governance`。
- 如果沒有 design system，先不要直接做產品畫面，先決定是否要建立設計系統。
- 如果缺 token 或 shared component，要先問使用者。
- 前端和原生的組裝永遠不接真實資料：只交付 typed DataSource 介面加 mock 實作，真實 API、auth、cache 由 handoff 文件裡記名的第三棒（`$production-data-integration`，或指定的團隊/系統）承接。
- 如果還不知道第三棒是誰，就在 handoff 文件的 `Data Integration Ownership` 記成 open decision 並指定負責釐清的人，不要讓資料串接無人認領。
- 團隊 demo 確認是人類的站，沒有自動化能通過；Review Status 還是 `pending` 就不要開始實作。
- 如果只是想確認產品流程，先用 `$storybook-product-prototype`，不要急著進 production repo。
- 如果畫面已經做完，再用 `$ui-compare-to-reference` 或 `$ui-pixel-align-report` 做 QA。
- 跨平台交接以先端合入整合分支的 diff 與原始碼為準，不用敘述文件；審計裡沒有證據的項目是「未驗」，不是「一致」。
- 如果同一件事要重複做，用 `$agent-automation-orchestrate` 收成契約，不要每次重寫一次流程。
- 自動化的完成判定要分開看：契約驗證、agent 結束、專案驗證、commit、push 是五件事，不能互相代表。

### `$iphone-duo-adaptation`

用途：讓 iOS App 適配 iPhone Duo（摺疊機），並用模擬器自動開合、截圖、出報告驗證。

適合情境：

- 某個 App 要上 iPhone Duo，不知道從哪裡開始。
- 已經做了一輪，要重跑 QC 或補 Before／After 給設計師看。
- 非 Lego 的 App（純 UIKit／SwiftUI）也適用。

會產出：

- `docs/duo/inventory.md`（寫死螢幕尺寸的盤點）
- `docs/duo/decisions.md`（設計師的 10 題問卷答案）
- 程式碼修改（預設關閉、只在大螢幕生效）＋測試
- QC 截圖與 `report.html`（含 Before／After、待決清單）

範例：

```text
用 $iphone-duo-adaptation 幫 Customer/185_DaXia 做 iPhone Duo 適配，設計師是 labai，這次先做盤點和問卷。
用 $iphone-duo-adaptation 對 OriginalAuthors/30_LaoChien 跑 Duo QC 情境 A 與 L，報告放 /tmp/duoqc。
```
