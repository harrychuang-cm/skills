## Context

`uiux-director` 加入新功能時（`feature-change` › Add）會回答四個問題：層級、入口位置、深度、影響。入口位置由 AI 依文件與原則提一個建議，沒有任何外部的依據；`discover` 的研究（`product-research.md`）找競品與領域慣例，但不看 Mobbin、Pinterest 這類設計平台。

公開版 `harrychuang/cursor-skills`（commit `09b1e8e`，現行內容在 `c2b986e`）加了 `references/inspiration-research.md` 與 `assets/decision-board.template.html`，並在 `SKILL.md`、`feature-change.md`、`product-research.md`、`project-memory.md`、`reading-list.md` 接上。前三項（設計術語、skill 路線圖、元件庫）已拉回並 commit 在 `feat/uiux-director-cursor-features`；元件庫那次已經把 `COMPONENT_GUIDE.md` 與組法帶進來，找靈感會引用它們。

`SKILL.md` 目前 230 行、44,415／44,500 字元；這次要加的四處約 580 字元（估計值，實作時用 `node -e` 量 `SKILL.md` 的長度確認），必須先換出空間。

## Goals / Non-Goals

**Goals:**

- 產品還沒有的做法在 `feature-change` 先看別人怎麼做，畫成決策頁讓人選，選了才做。
- `discover` 的研究也看設計平台，例子和其他參考一樣有來源。
- 看平台時守住界線：不搬圖、不替人登入、遇到牆就停、看得輕。
- 決策頁是一個不載入任何外部資源的 HTML 檔，線框用產品自己的字重畫。

**Non-Goals:**

- 不寫爬蟲或下載腳本，也不新增任何腳本；瀏覽靠宿主已有的工具。
- 不安裝瀏覽器工具或任何套件。
- 不改 `review`、`build`、`fix` 的流程；決策頁只出現在 `discover` 與 `feature-change`，以及有人要求時。
- 不拉回公開版的其他功能（瀏覽器內的決策影片、三語一頁式說明）。

## Decisions

### 從 cursor 版搬過來，例子換成股票 app

`inspiration-research.md` 的規則照搬 cursor 版；開場、搜尋字、做法名稱、怎麼選的例子從優惠券換成到價提醒（「先去 Mobbin、Pinterest 看看別人的到價提醒入口怎麼放」；做法「個股頁標題列鈴鐺」「自選股列左滑」；`discover` 的例子「自選股當分頁或當首頁」）。Page Flows 的用途從 checkout 改成開戶、下單、取消。`decision-board.template.html` 的 CSS 與結構照搬，加兩個線框區塊（`.sk-row` 並排按鈕、`.sk-chart` 走勢圖），範例內容整個換成到價提醒的兩個決策。

理由：規則和產品類型無關；cm 的文件一貫用股票例子，不出現購物車。

### 決策頁不放任何外部的東西

範本不含圖片、外部字型、腳本或樣式表，所有範例連結是 `https://example.com/` 佔位；一致性測試把這些寫成檢查，並檢查 `inspiration-research.md` 裡「不把看到的搬進專案或決策頁」「不替人登入、不輸入密碼」兩句還在。

理由：平台上的截圖是別人的作品，帶進專案有授權問題；決策頁要能離線打開。測試讓之後改範本的人不會不小心加回去。

### 用指向 reference 換出 `SKILL.md` 的空間

「Take references any time」改成 cursor 版的寫法（存截圖的位置在 `product-research.md` › Source Rules，二到四項在 `reference-study.md`）；assets 清單把逐一列出的頁面改成「the pages this skill writes」；Resource Map 的 experience-review 與 feature-change 兩行合併成一行，換出新增文件表那一列所需的一行。

理由：被拿掉的細節原本就在 reference 裡，進入對應模式時讀取清單會印出來；這和元件庫那次的做法相同。

替代方案：調高 `SKILL.md` 的 44,500 上限——需要使用者同意，而且每次載入都變重。

### 讀取清單依實測調高

`discover` 清單會整份印出 `inspiration-research.md`（約 9,500 字元，估計值，以 `reading-list.mjs --sizes` 實測為準），上限從 41,000 調到實測值之上；Every Mode 多一列情況，其他只剩不到 100 字元的清單（map、story、designer-check）也依實測調高。數字寫進 verification-notes.md。

理由：上限是防止清單不知不覺變大，不是硬性預算；調高時留下紀錄。

## Implementation Contract

**行為**

- `discover` 第 3 步研究時，`product-research.md` 指向 `inspiration-research.md`：看已上架產品怎麼排每個核心任務、PM 的感覺詞背後的樣子；例子照 Source Rules。只有在研究發現某個核心任務有兩種以上常見做法時才出決策頁，和體驗地圖那一步一起給。
- `feature-change` 加入產品還沒有的做法（沒有畫面、慣例或 `COMPONENT_GUIDE.md` 的組法涵蓋）時，在回答第 2 到 4 題之前先去看，把兩三種做法排成決策頁，每個選項各自回答第 2 到 4 題；等人選了再繼續。請求已經說「你決定」「直接做」時照建議做並說一句。
- 決策頁寫在 `product-design/decisions/<YYYY-MM-DD>-<topic>.html`，文件語言決定之前只在對話裡用表格給。
- 回覆先講建議與理由，再給頁面路徑與怎麼打開，最後問選哪個（「照建議」也算回答）。

**介面**

- 新檔：`uiux-director/references/inspiration-research.md`（段落：When To Look、Where To Look、How To Look、What To Collect、The Decision Board、Choosing And Recording、Limits）、`uiux-director/assets/decision-board.template.html`。
- `SKILL.md` 文件表新列 `decisions/<YYYY-MM-DD>-<topic>.html`；`project-memory.md` › What To Read 新列 `decisions/`。

**驗收**

- `node --test uiux-director/scripts/test_skill_consistency.test.mjs`：決策頁範本沒有外部資源、有必要的區塊、連結都是佔位；兩句規則還在；`SKILL.md` ≤ 230 行、≤ 44,500 字元；Resource Map 連結 `inspiration-research.md`。
- `node uiux-director/scripts/reading-list.mjs --check` 通過；`node uiux-director/scripts/reading-list.mjs discover` 的輸出含 `inspiration-research.md` 全文。
- 決策頁範本在 1280 與 390 寬度用瀏覽器開過，沒有橫向捲動、建議的選項有標示、線框沒有被切掉；`scan_ai_tells.mjs` 對範本沒有新的發現。
- `spectra validate add-uiux-director-inspiration-research` 通過。

**範圍**

- 範圍內：上面列的 references、範本、`SKILL.md`、`agents/openai.yaml`、一致性測試、三份文件與說明頁。
- 範圍外：任何腳本；其他 skill；瀏覽器工具的安裝與設定。

## Risks / Trade-offs

- [平台改版或改權限，連結失效] → 規則要求重讀決策頁時把打不開的連結標成未驗證；來源表記查看日期。
- [用使用者的帳號瀏覽被平台視為異常] → 一個決定最多約 15 頁、不下載、不跑腳本，像人一樣看；遇到驗證就停。
- [圖庫多的是概念稿，被當成做法有效的證據] → 每個例子標已上架或概念稿，概念稿只參考樣子；限制段落寫明常見不等於有效。
- [`SKILL.md` 的參考段落變短，漏掉存截圖的位置] → 讀取清單在有人給參考時印出 `product-research.md` › Start From The PM's References 與 `reference-study.md`。
