## Context

`uiux-director` 在 2026-12-02 封存後有六個模式、十份 reference、十份模板與一支色彩檢查腳本。2026-12-03 使用者問「這個 skill 能不能帶有美感和設計感、不要像 template」，評估結論是只滿足一半：

- `references/design-direction.md` 把品味排在權威順序最後，並直接退回「高級、現代、乾淨」這類詞。PM 說出口的感覺沒有地方落腳。
- 比較頁規定「同一份 demo markup 套所有候選」，三個候選只差顏色、圓角、間距的數值，版面相同，所以看起來是同一個模板換皮。
- 八項決策（沿用 `anti-ai-style/references/decisions.md`）沒有一項回答「這個產品靠什麼被認出來」。
- `build` 的步驟是讀方向、套 token、放真實內容、完成要求，沒有把畫面跑出來看的步驟；`review` 檢查迷路、深度、token 用法，不檢查對齊、節奏、字級對比。
- 字級與圓角直接沿用 Material Design 3 baseline 的數字，沒有要求說明這個產品的字與形狀該是什麼性格。

限制：`SKILL.md` 目前 230 行（量測值，上限 230）、description 1023 字元（量測值，上限 1024）；`anti-ai-style` 與 `ds-governance` 不在這次修改範圍；比較頁必須離線可開、只用 sys／comp token、通過 `anti-ai-style` 的掃描。

## Goals / Non-Goals

**Goals:**

- 每個方向有一句設計概念與一到兩個識別點，選定後成為後續 session 與 `anti-ai-style` 都讀得到的記錄。
- 比較頁的候選在構圖上真的不同，PM 看得出差別不只是顏色。
- PM 的感覺詞能被接住並翻成做法，而不是被退回。
- 有一份正面的工藝做法與可逐項判斷的檢查清單，`build`、`fix`、`review` 共用。
- 做完畫面會自己看一輪，但不拖住 PM 要的修改。

**Non-Goals:**

- 把參考截圖拆成可量測的做法（評估中的第 4 項），另開 change。
- 字體計畫與比較頁載入字體檔（評估中的第 5 項），另開 change；這次比較頁仍只用系統字體。
- 修改 `anti-ai-style` 的 tell 目錄、掃描器或八項決策的定義。
- 自動化的視覺評分或截圖比對工具；工藝檢查由 agent 看渲染結果判斷。
- 目標專案既有 `product-design/` 文件的遷移腳本；缺少的段落在下次改方向時補上。

## Decisions

### 概念與識別點是八項決策之外的段落

決定：`DESIGN_DIRECTION.md` 新增 `Concept And Signature` 段落，放在 Direction Summary 之後、Design Decisions 之前，內容是一句設計概念、感覺詞對照表（PM 的原詞、對這個受眾的意思、做法、理由）與識別點表（識別點、出現在哪、絕不出現在哪、來源或受眾理由、Confirmation）。Direction Summary 多一列 Design concept。八項決策的名稱、編號與格式不變。

識別點的定義：對產品自己的內容所做的、會重複出現且認得出來的處理方式，例如關鍵數字怎麼呈現、主要清單怎麼讀、字的語氣。每個識別點要通過兩個測試：拿掉測試（拿掉後少的是資訊或功能，不只是裝飾）與換 logo 測試（把產品名稱與 logo 換成競品，畫面仍認得出是這個方向）。

理由：八項決策是 `anti-ai-style` 定義的格式，它用這份表判斷「這是選過的方向還是預設值」。改動編號會讓兩個 skill 對不上；另開段落則兩邊都不受影響，而 `anti-ai-style` 讀到 `DESIGN_DIRECTION.md` 時本來就把整份文件當成已記錄的方向。識別點限定來自內容、品牌證據或受眾理由，是為了避開 `anti-ai-style` 列出的過度修正陷阱「硬做出來的個性」。

替代方案：加第九項決策——會改動共用格式；只寫在 `DECISION_LOG.md`——之後的 session 做畫面時不會讀到。

### 候選用同一份內容、可以不同構圖

**Supersedes**: add-uiux-director-skill / 設計方向比較頁：參考案例加自家畫面 demo

決定：比較頁每個候選的 demo 顯示同一份內容與同一個主要操作，但各有自己的 markup，可以決定誰當主角、內容怎麼分組、關鍵數字或物件怎麼呈現。規則：

- 至少一個候選的構圖和其他不同；候選不可以只差色相。
- 每個候選標示「穩健」或「大膽」，至少各一個。
- 去掉顏色後仍分得出候選。模板提供不需要 JavaScript 的去色檢視（網址加 `#no-color` 時以 CSS `:target` 套用灰階），PM 可以點，agent 截圖時也用同一個網址。
- 每個候選的標頭顯示名稱、設計概念、識別點與穩健／大膽標示。
- 保留原規則：demo 的 markup 與樣式只用 `var(--md-sys-*)` 與 `var(--md-comp-*)`，不出現色碼與 `--md-ref-*`；離線可開；寬螢幕並排、窄螢幕堆疊；參考案例只放連結。

模板內建的示範改成三種構圖的同一份自選股內容：清單為主、分組加小計、單一大數字帶頭，讓填模板的 agent 有具體範例可以改，而不是三份相同的 markup。

理由：原本「同一份 markup」是為了公平比較，但它把差異限制在 token 數值，正是結果像模板的主因。公平比較需要的是同樣的內容與同樣的任務，不是同樣的版面。標示穩健／大膽讓 PM 知道哪個是安全選項，也讓 agent 至少交出一個不保守的提案。

替代方案：保留同一份 markup 再加一張「構圖草圖」——PM 仍然看不到構圖在自家內容上的效果；候選完全自由——內容不同就無法比較。

### 感覺詞翻譯成做法，不當理由

決定：PM 用感覺詞描述外觀時（沉穩、專業、溫暖、高級、活潑等），skill 最多追問一題：這個詞要讓使用者感覺到什麼或做到什麼，或哪個參考有這種感覺。接著用 `references/visual-craft.md` 的對照表翻成字、色、間距、形狀、動態上的具體做法，連同原詞與「對這個受眾的意思」記在 `Concept And Signature`。每個做法仍要有受眾、任務或證據的理由；只寫「因為高級」的數值照舊退回補理由。`references/discovery-interview.md` 加一題選答的「希望使用者看到畫面的第一個感覺」，PM 沒有想法時不阻擋。`references/design-direction.md` 的權威順序不變（品味仍排最後），但把「退回外觀詞」改寫成「翻譯外觀詞」。

理由：PM 最自然的表達就是感覺詞。退回它等於丟掉 PM 手上最有用的訊號；把它當理由又會回到「因為高級所以大留白」。翻譯是中間路線：詞是輸入，做法才是決定，理由仍然來自受眾。

替代方案：建立固定的「風格包」讓 PM 選——會直接產生模板感；完全禁止感覺詞——現況，已證明不夠。

### 視覺工藝集中在 references/visual-craft.md，檢查項目有編號

決定：新增 `uiux-director/references/visual-craft.md`，依序包含：何時讀這份文件；感覺詞對照表；概念與識別點的寫法與兩個測試；九個主題的正面做法（構圖與比例、字級對比與中文排版、間距節奏、對齊、形狀與表面的性格、圖示與圖像、資料呈現、狀態畫面的語氣、動態的性格）；工藝檢查清單；做完看一輪的步驟；`anti-ai-style` 不可用時的底線規則。

檢查清單每項有固定編號（`V1`、`V2`…）、名稱與一個看渲染畫面就能判斷的通過條件，涵蓋：主角只有一個、字級對比、中文排版、間距節奏、對齊、比例、形狀與表面、顏色用量、圖示與圖像、資料呈現、狀態語氣、識別點出現、換 logo 測試。動態只有做法、不列入清單，因為靜態截圖判斷不了。編號一經發佈不重排；新增項目往後加。

理由：正面做法散在各份 reference 會沒人讀，集中一份讓 `build`、`fix`、`review` 用同一套說法。編號讓健檢報告的發現有依據可查，也讓自我檢查的回報可以很短（「V4、V5 已調整」）。

替代方案：寫進 `SKILL.md`——行數不夠；放進 `anti-ai-style`——那是「不要做什麼」的 skill，且不在這次範圍。

### 做完看一輪：最多一輪、只在要求範圍內

決定：`build` 與 `fix` 在宿主能渲染畫面時，以目標 viewport 渲染並截圖，對照 `DESIGN_DIRECTION.md` 與工藝清單檢查，包含核心任務畫面是否出現記錄的識別點。未通過且修正落在這次要求範圍內的項目，修一輪；不改 PM 要求的內容；用一句話回報檢查了什麼、調整了什麼。修正會動到要求範圍外（例如共用元件）的項目只列為建議。不能渲染時說明略過與原因。這個步驟不阻擋交付。`build` 的截圖放暫存位置，不寫進專案；`fix` 沿用既有的 `after-<ID>.png`。`discover` 在把比較頁交給 PM 前，同樣渲染一次（含 `#no-color`）確認候選分得出來。

理由：agent 不看畫面就交，是「整齊但沒有設計感」最直接的原因——對齊偏一點、層級不明顯，只有看了才知道。限制一輪與範圍，是為了守住既有的「Non-blocking build mode guardrails」：PM 要的是他要求的修改，不是一場重新設計。

替代方案：修到全部通過——可能無限迴圈且越權；只列出不修——PM 多半不會回頭處理。

### review 的工藝發現以 V 編號為依據，預設 P1／P2

決定：`review` 的「Visual and design-system checks」步驟加上：在渲染出的核心任務畫面跑工藝清單，每個未通過項目寫成一筆發現，Basis 欄寫清單編號。遮住核心任務畫面的主角或主要操作者為 P1，其餘為 P2；工藝發現不升到 P0（P0 保留給任務做不完）。團隊有設計師且修法不只一種、會影響產品長相時，標示需要設計師決定。畫面無法渲染時，報告的限制段落寫明工藝檢查沒有執行與原因。`references/review-report-template.md` 的 Basis 說明加上 V 編號；`references/designer-check.md` 把概念與識別點列為設計師確認的範圍。

理由：沒有依據的美感意見在報告裡無法討論；有編號就能回到通過條件。分級沿用既有 P0／P1／P2 的定義，不另立一套。

### Baseline Rules 搬到 visual-craft.md，SKILL.md 維持 230 行內

決定：`SKILL.md` 的 Companion Skills 段落中 `Baseline Rules` 小節（標題加七條規則）移到 `references/visual-craft.md` 結尾，原處留一句指向它的連結。騰出的行數用於：Principles 加一條（方向要有概念與識別點）、Discover 方向步驟、Build 的「看一輪」步驟、Fix 的 Re-check、Review 的工藝檢查、文件表與 Resource Map 各一處。description 加入「美感」「設計感」「質感」三個觸發詞，並刪去語意重複的觸發詞（`persona 體驗`、`UI 健檢`、`實際體驗`）以維持在 1024 字元內。

理由：底線規則只有在 `anti-ai-style` 不可用時才用得到，放在 reference 不影響常見路徑。description 是觸發的唯一依據，使用者這次用的詞就是「美感」「設計感」，現有 description 沒有這些詞。

### 字級與形狀的性格由方向決定，M3 數值只是起點

決定：`references/md3-token-method.md` 的 typescale 與 shape 段落寫明 M3 baseline 的字級與圓角階梯是起點。方向要記錄兩件事並各附理由：字的性格（核心任務畫面上主角文字與內文的字級關係，例如主角數字是內文的三倍）與形狀的性格（例如方正、微圓、全圓，以及哪類元件用哪一級）。`assets/DESIGN_DIRECTION.template.md` 的 Typescale 與 Shape 小節各加一列 Character。role 名稱與三層結構不變，只是數值可以依方向調整。

理由：M3 的 role 與階梯是方法，預設數字是 Google 產品的長相。全部照抄會讓每個產品都像 Material 範例；要求寫下性格與理由，數值才是選出來的。

## Implementation Contract

**行為**

- `discover` 的方向步驟產生的 `product-design/direction-comparison.html`：兩到三個候選，各有名稱、設計概念、一到兩個識別點、穩健或大膽標示、密度數值、key color 與 MD3 選擇、至少兩個附來源的參考、同一份內容與同一個主要操作的 demo；至少一個候選構圖不同；網址加 `#no-color` 時整個候選區以灰階顯示。
- 選定後 `DESIGN_DIRECTION.md` 有 `Concept And Signature` 段落與 Design concept 列；Typescale 與 Shape 各有 Character 列。
- PM 說感覺詞時，回覆是一題追問（或直接翻譯，若 PM 已說明），不是退回。
- `build`／`fix` 的回覆含一句自我檢查結果，或一句略過原因。
- `review` 報告的工藝發現 Basis 欄含 `V<number>`。

**檔案與資料形狀**

- `uiux-director/references/visual-craft.md`：段落順序如上；清單為表格，欄位是 ID、Check、Pass when。
- `uiux-director/assets/DESIGN_DIRECTION.template.md`：`## Concept And Signature`，內含 `### Intended Feel`（Word、Meaning for this audience、Moves、Reason）與 `### Signature Elements`（Signature element、Appears、Never appears、Source or audience reason、Confirmation）。
- `uiux-director/assets/direction-comparison.template.html`：每個 `section.candidate` 的標頭含概念、識別點與標示；`demo:start`／`demo:end` 註解保留，註解說明改為「同一份內容與主要操作，markup 可以不同」；檔頭註解的填寫規則同步更新。

**失敗時的行為**

- 不能渲染：說明略過，照常交付。
- 草擬的候選只差顏色或構圖全相同：重擬後才給 PM。
- 草擬的識別點是裝飾：換成內容的處理方式或拿掉，不記錄。
- PM 沒有感覺詞、也沒有偏好：不追問，`Intended Feel` 留空並註明。

**驗收**

- `wc -l uiux-director/SKILL.md` 不超過 230；description 不超過 1024 字元。
- `uiux-director/` 內所有相對連結指向存在的檔案。
- `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` 沒有發現。
- 比較頁模板的 demo 區與其樣式沒有色碼、沒有 `--md-ref-*`；無頭瀏覽器在 375px 與 1280px 無水平捲動、文字不小於 12px；`#no-color` 截圖中三個候選仍分得出來。
- `node --test scripts/test_install_agent_skills.mjs` 與 `node --test uiux-director/scripts/test_color_check.test.mjs` 全數通過。
- 全新 agent 以一份已確認的 brief 只跑方向步驟，產出的比較頁符合上述行為，主 session 看過彩色與灰階截圖。

**範圍**

- 範圍內：`uiux-director/` 的 `SKILL.md`、`README.md`、`agents/openai.yaml`、上述 reference 與模板；repo `README.md` 的 uiux-director 段落。
- 範圍外：`anti-ai-style/`、`ds-governance/`、安裝腳本、`color-check.mjs`、其他模板（色彩系統頁、健檢報告頁）的版面。

## Risks / Trade-offs

- [識別點變成另一種裝飾] → 限定來源（內容、品牌證據、受眾理由），並要求通過拿掉測試；規格有「裝飾不是識別點」的情境。
- [自我檢查越權或拖慢交付] → 最多一輪、只在要求範圍內、不阻擋；範圍外的項目只列建議。
- [候選各有 markup，比較變得不公平或頁面變大] → 規定同一份內容與同一個主要操作；模板註解與 `design-direction.md` 都寫明。
- [大膽的候選讓 PM 不安] → 明確標示穩健／大膽，並保留既有的混搭選擇。
- [工藝判斷主觀，不同 agent 結論不同] → 每個檢查項目有看畫面就能判斷的通過條件，發現必須指出是哪個元素沒過。
- [`SKILL.md` 超過行數上限] → 先搬 Baseline Rules，再加新步驟；驗收以 `wc -l` 檢查。
- [既有目標專案的 `DESIGN_DIRECTION.md` 沒有新段落] → `build` 讀不到識別點時不檢查該項，並在回覆提一句可以補上；不強制遷移。
