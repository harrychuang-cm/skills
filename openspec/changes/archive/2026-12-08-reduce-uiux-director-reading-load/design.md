## Context

`uiux-director` 由 `SKILL.md`（42,886 字元）與 21 份參考檔組成，合計 349,127 字元（2026-12-08 實測）。參考檔以主題分檔，`SKILL.md` 每個模式的步驟用 `[檔名](路徑) › 標題` 指到規則所在的段落。AI 看到連結就整份讀：演練 B 的一個 `build` 請求讀了 `uiux-director` 的 11 個檔案、197,705 字元，而其中多數段落是定方向、健檢或安裝時才用得到的。

限制：

- `SKILL.md` 不超過 230 行、42,908 字元，description 不超過 1,024 字元。
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`。它們被讀進來的約 42,000 字元不在這次範圍。
- 規則的文字不改寫：這次只改「讀哪些」，不改「規則說什麼」。V1–V14、MO1–MO10、C1–C9 的編號不動。
- skill 會被安裝到沒有 cm-skills repo 的地方，腳本只能讀自己資料夾裡的檔案，不能連網、不需要安裝套件。

## Goals / Non-Goals

**Goals:**

- 一個 `build` 的清單（每次都要讀的段落）從今天整份讀的 175,445（依目前檔案大小計算的 11 份參考檔）降到 90,000 以下。這個數字量的是清單本身，不含請求遇到的額外情況：演練 E 的 `build` 清單是 82,048，同一個請求連同腳本輸出的說明與四次「遇到才讀」的段落，實際從參考檔讀了 103,150。
- 每個模式讀多少可以用一個指令量出來，並由測試守住上限，之後加規則時會被提醒。
- 沒有任何規則因此讀不到：每個段落都屬於某個模式的清單或某個情況。
- 腳本沒跑或沒有 Node 時，行為和現在一樣完整，只是讀得多。

**Non-Goals:**

- 不縮短 `SKILL.md` 的模式步驟，也不把它們搬出去。
- 不改寫、不合併、不拆分參考檔。只允許為了讓「每次都要讀」和「遇到才讀」分得開，而在既有段落裡加一個小標題。例外有三句，都是補充而不是改寫：`project-memory.md` 加兩句（狀態檢查回報紀錄長度、skill 自己的參考檔照清單讀），演練 E 之後 `roles.md` › The Team Section 補上這一段的標題是 `## Team`。
- 不處理搭配 skill 自己的檔案大小。
- 不改回覆格式、模式、文件結構這些使用者看得到的行為；說明頁不需要更新。

## Decisions

### 閱讀清單是一份 Markdown 參考檔，腳本從它讀

`references/reading-list.md` 每個清單一個 `##` 段落：`Every Mode`、`discover`、`direction`、`map`、`build`、`review`、`fix`、`feature-change`、`designer-check`、`handoff`、`question`、`route`、`first-touch`、`enable`。段落內：

- 一行 `Limit: 90,000 characters`。
- 一串 `- <檔名> › <標題>`，是這個清單一定要讀的段落。
- 一張 `| When | Read |` 表，每列是一個情況與它要讀的段落（分號分隔），或另一個清單的名稱（寫成 `list: route`）。

用 Markdown 而不是 JSON：沒有 Node 的環境可以直接照著讀；既有的一致性測試已經會檢查每個 `檔名 › 標題` 是否存在。

不採用的做法：把清單寫在 `SKILL.md`（字元不夠）；寫成 JSON（人和沒有 Node 的 AI 都不好讀）。

### 腳本印出段落原文，不另存精簡版

`scripts/reading-list.mjs <list>` 依清單的順序，印出每個段落從它的標題到下一個同級或更高級標題之前的原文。`###` 小標題也可以被列出；列出 `##` 段落時包含它底下的小標題。段落前加一行 `===== <檔名> › <標題> =====`，讓 AI 知道這段規則出自哪裡、其他文件引用它時對得上。

輸出的開頭三行說明：這是哪個清單、幾個段落、多少字元；這就是這個模式需要的全部參考內容，不要再打開這些檔案；`SKILL.md` 與專案的 `product-design/` 文件仍然要讀。接著是「遇到才讀」的情況，每個情況附上可以直接執行的指令。

不採用的做法：每個模式另寫精簡版（兩份文字會不同步）。

### 所有模式共用的段落只列一次，--after 略過已印的

七個模式的輸出都會先印 `Every Mode` 的段落。`question`、`route`、`first-touch`、`enable` 不對應模式，只印自己的清單。同一個 session 進入第二個模式時用 `--after <已跑過的清單，逗號分隔>`：已印過的段落（含 `Every Mode`）不再印，只列出名稱。每次的輸出都會給出下一個清單要用的 `--after` 值（演練 E 發現：這個提醒只寫在 `reading-list.md` 的開頭時，AI 進入第二個模式不會加）。這樣「先 `feature-change` 再 `build`」「`review` 之後 `fix`」不會把共用的規則讀兩次。

### discover 分三段載入

`discover` 的七個步驟跨很多則對話。清單分成 `discover`（語言與角色、訪談、研究）、`direction`（定方向：設計方向、原則、工藝、字體、動效、token、配色）、`map`（體驗地圖、指示區塊、下一步）。`SKILL.md` 的 Discover 步驟 4 與步驟 5 各註明要跑的清單。PM 在訪談階段停下來時，定方向的十萬字元不會被讀進來。

### 上限寫在清單裡，由測試檢查；每個段落都要被列到

一致性測試新增三項：

1. 清單裡每個 `檔名 › 標題` 都解析得到段落（腳本 `--sizes` 能算出每個清單）。
2. 每個清單的字元數（七個模式含 `Every Mode`）不超過它的 `Limit`。`build` 的上限是 90,000。
3. 每份參考檔的每個 `##` 段落（`When To Read` 除外），都至少出現在一個清單或一個情況裡，或整段的每個 `###` 都有出現。新增段落的人必須決定它屬於哪個模式。

上限的數字在實作時由 `--sizes` 的實測值加上約一成訂出，寫進 `reading-list.md`。

### SKILL.md 的步驟留著，連結改成說明規則在哪裡

`SKILL.md` › Loading And Scope 加一條載入規則：決定模式後跑 `node <this skill's folder>/scripts/reading-list.mjs <mode>` 一次；文中指向 `references/` 的連結說的是規則寫在哪裡，不是要求打開整份檔案；清單沒列到而步驟指到的段落，用 `--section` 讀那一段。為了騰出空間，Resource Map 每一項的說明縮短（檔名與連結全部保留，一致性測試會檢查）。

步驟留在 `SKILL.md`：它是唯一保證被載入的檔案，腳本沒跑時 AI 仍然知道每個模式要做什麼。

### 沒有 Node 時照清單讀段落

`reading-list.md` 開頭說明：不能執行腳本時，照這份清單，讀該模式列出的段落；做不到分段讀時，讀清單提到的那些檔案。這是現在的行為，只是範圍由清單限定。回覆不需要提這件事。

### 狀態腳本只回報過長的紀錄，不列為待辦

`project-memory.mjs status` 的 `log` 新增 `recent`：最新十筆的平均字元數，與超過 400 字元的筆數。一筆的長度是 Change 與 Reason 兩格的字元數；條列格式是整筆的字元數。文字輸出加一行。不加進 `due`：已寫的紀錄不能改寫，這個數字是提醒這個 session 接下來的紀錄寫短，`project-memory.md` › Keeping The Log Small 加一句說明。

## Implementation Contract

**`reading-list.mjs` 的介面**

- `node reading-list.mjs <list>`：印出說明、情況與指令、各段落原文。結束碼 0。
- `node reading-list.mjs <list> --after <list>[,<list>]`：略過已印過的段落，在說明裡列出略過的名稱。清單列的是整份檔案或較大的段落、而其中一部分已經印過時，那一部分換成一行 `(already printed: <檔名> › <標題>)`，其餘照印。
- `node reading-list.mjs --section "<檔名> › <標題>" [--section …]`：只印這些段落。
- `node reading-list.mjs --sizes [--json]`：每個清單一列：段落數、字元數、這些段落所屬檔案整份的字元數、上限。
- `node reading-list.mjs --check`：檢查清單檔本身（每一項都指到存在的段落、每個清單在上限內、每個段落都有被列到）；有問題時列出並以結束碼 1 結束。一致性測試用的是同一個檢查。
- 不認得的清單名稱、解析不到的段落、沒有參數：訊息寫到 stderr（不認得清單時列出有哪些），結束碼 1。
- 不寫任何檔案；只讀腳本所在 skill 資料夾裡的 `references/` 與 `SKILL.md`。
- 匯出 `parseReadingList(text)`、`extractSection(text, heading)`、`collect(skill, name, after)`（`skill` 是 `loadSkill()` 回傳的清單與讀檔函式）、`problems(skill)`、`sizes(skill)` 供測試使用。

**`reading-list.md` 的格式**：見第一個決定。標題比對不分大小寫之外完全相同；`Density Profile` 這類以冒號前半段引用的寫法，比照一致性測試的規則。

**狀態腳本**：`status --json` 的 `log.recent` 是 `{ "count": 10, "average": 388, "over": 4, "threshold": 400 }`；紀錄少於一筆時 `count` 是 0、`average` 是 0。文字輸出在 decision log 那一行之後加 `  newest 10 entries: average 388 characters, 4 over 400 (an entry is two sentences, about 300)`。

**驗收**

- `node uiux-director/scripts/reading-list.mjs --sizes` 顯示 `build` 不超過 90,000 字元，每個清單都不超過自己的上限。
- 六個測試檔全數通過（原有五個加上 `test_reading_list.test.mjs`）。
- `SKILL.md` 不超過 230 行、42,908 字元；description 逐字不變。
- 全新 agent 以和演練 B 相同的起點與請求做一次 `build`：它跑了腳本、沒有整份打開清單涵蓋的參考檔，讀進來的 `uiux-director` 字元數由主 session 依它的讀檔紀錄計算，和 197,705 比較。同一次演練再給兩個先前沒演練過的請求（工程師說明一項限制、新來的工程師要求簡報），確認不對應模式的請求與 `handoff` 也照清單載入。

**範圍**

- In scope：`uiux-director/` 內的閱讀清單、腳本、測試、`SKILL.md` 的載入規則與 Resource Map、`project-memory.mjs status` 的一個欄位、`README.md` 的一段說明。
- Out of scope：其他 skill 的檔案；參考檔規則的改寫；`SKILL.md` 模式步驟的搬移；說明頁。

## Risks / Trade-offs

- **AI 還是整份讀。** 輸出開頭與 `SKILL.md` 都明說不要再打開；由演練確認。沒照做時行為仍然正確，只是沒有省到。
- **清單漏了某個模式需要的段落。** 每個段落都必須被列到（清單或情況），而 `SKILL.md` 的步驟仍然指名段落；AI 發現步驟指到的段落不在輸出裡時，用 `--section` 讀。演練回報找不到的規則時，補進清單。
- **段落離開原檔後，「見上面」這類說法失去上下文。** 輸出保留段落的檔名與標題；實作時檢查清單上的段落開頭是否有指向同檔其他段落的說法，有就把那個段落也列進去。
- **上限訂得太緊，之後每次加規則都要調。** 上限是實測值加一成；超過時測試的訊息會說是哪個清單、多了多少，由加規則的人決定是搬到情況還是提高上限。
