## Context

uiux-director 在 `build` 與 `fix` 做完後會把畫面跑出來自己看一遍（`references/visual-craft.md` › Look At The Result）。`build` 的那張截圖規定存到專案外的暫存位置；`fix` 的 `after-<ID>.png` 與 `review` 的 `before-<ID>.png` 存在 `product-design/reviews/<日期>-review/`，只涵蓋健檢找到問題的畫面。決策紀錄每筆有日期、模式、改了什麼、為什麼、誰確認，但沒有畫面。

2026-12-08 在演練專案上試過從 git 重建：六個版本的首頁一個指令重建出來，但其中三版首頁長得一樣（改的是面板裡面），而且只對常 commit、舊版跑得起來的專案可行。

限制：`SKILL.md` 不超過 230 行與 42,908 字元（目前 222 行、42,612 字元）、description 不變；不修改其他四個 skill；新的參考檔段落要放進 `references/reading-list.md`，`build` 清單不超過 90,000 字元（目前 82,048）；`build` 的回覆格式不變（最多四個部分）；「一件事只放一個地方」。

## Goals / Non-Goals

**Goals:**

- 從這個 change 之後，每次改到畫面都留下「改完長什麼樣」，改動前沒有紀錄的畫面也留一張「改動前」。
- 每張圖都查得到是哪個畫面、哪個狀態、哪個功能、哪一天、哪個模式、當時的 commit、看得出來的改變是什麼。
- AI 每次多做的事只有一個指令；不讀索引、不自己編檔名、不自己判斷重不重複。
- 每次動手前要讀的文件量不變。
- 專案可以不要留。

**Non-Goals:**

- 不做演變的簡報頁與影片（下一個 change）。
- 不從 git 重建過去的畫面（下一個 change 視需要處理）；這次只讓索引的格式容得下補進來的舊畫面（`--date`、`--commit`、模式 `rebuilt`）。
- 不錄動效；截圖只有靜止畫面。
- 不改決策紀錄的格式，不替紀錄加編號。
- 不改 `review` 報告自己的截圖規則與資料夾。
- 不改 `project-memory.mjs status`：歷史的張數與大小由 `screen-history.mjs` 自己回報。
- 不處理 Git LFS；只在 README 說明圖檔多的團隊可以自己設定。

## Decisions

### 截圖放在 product-design/history/，索引是一份 Markdown 表

每個畫面一個資料夾，檔名是日期加當天的序號：`product-design/history/<資料夾>/<YYYY-MM-DD>-<n>.png`。索引 `product-design/history/INDEX.md` 一列一張，欄位：Date、Screen、State、Feature、Mode、Change、Size、Commit、File。畫面與功能的名稱照 `EXPERIENCE_MAP.md` 的 Screens And States 與 Feature Registry 寫。資料夾名稱用英數與連字號：第一次由 `--folder` 指定，沒指定時取畫面名稱裡的英數字，取不到就用 `screen-<n>`；之後同一個畫面沿用它上一列的資料夾。

用 Markdown 表而不是 JSON：和其他設計文件一致、人看得懂、diff 看得出加了哪一列；腳本的 `list --json` 給下一個 change 的工具用。

不採用的做法：把截圖放進 `reviews/`（那是一份報告的附件，和畫面的時間軸是兩回事）；檔名帶畫面的中文名稱（git 與指令列處理起來麻煩）。

### 存檔、去重、記 commit 由腳本做，AI 不讀索引

`uiux-director/scripts/screen-history.mjs add` 做完所有機械的事：檢查是 PNG 並讀出像素尺寸、決定資料夾與檔名、複製、在索引加一列、讀 `git rev-parse --short HEAD`（`product-design/` 以外有未提交的修改時加 `+`，沒有 git 時寫 `—`）。和同一個畫面同一個狀態的最新一張位元組完全相同時什麼都不存，回報 `unchanged`：改了但畫面看不出差別（或 `review` 重走沒變的畫面）就不會多一列。

索引第一次建立時腳本回報 `first`，AI 才知道要說那一句話；不用為了知道「是不是第一次」去讀檔案。

### 做完看過畫面之後才留，改動前沒有紀錄的先留一張

留的是 Look At The Result 修正過後、要交出去的那個畫面，不是中途的。`build`、`fix`、`feature-change` 改到的每個畫面留一張；`review` 走過的每個核心任務畫面留一張預設狀態的（沒變的由腳本略過）。

第一版的問題：一個已經存在的畫面第一次被改時，如果只留改完的，演變就少了起點。所以動手前先跑 `list --screen <名稱>`：這個畫面的這個狀態沒有任何一列，而且畫面跑得出來，就先拍一張，以模式 `baseline` 存入。有紀錄時不用再拍。

一個請求最多留六張，核心任務的畫面優先。六是預設值，沒有實測依據；演練時記錄一個請求實際留幾張，之後依實際專案調整。

### 要操作才看得到的變化在那個狀態下拍

2026-12-08 的重建測試裡，六版有三版首頁完全一樣，因為改的是底部面板。所以規則是：變化出現在哪個狀態就拍哪個狀態（面板打開、清單是空的、錯誤訊息出現），State 欄寫那個狀態的名稱，和 Screens And States 記的畫面或狀態對得上；預設狀態寫 `default`。同一個畫面的不同狀態各有自己的時間軸，去重也是分開比。

### 預設會留，說一次，可以拒絕

依「只套用方向與提醒，不擋住 PM」的原則，不先問。第一次留的時候在回覆的檢查那一句之後加一句：已開始把改過的畫面留在 `product-design/history/`，之後可以整理成這個功能的演變，不想留說一聲。對方拒絕時在 `DECISION_LOG.md` 開頭的幾行後面加一行 `Screen history: declined <YYYY-MM-DD>`（和 `Instruction block: declined` 同一種做法），之後不留也不再問；已經留的不刪，除非對方要求。腳本看到這一行就不存，所以就算 AI 忘了也不會寫進去。對方之後說要留，刪掉那一行即可。

### 索引不是核心文件

`history/INDEX.md` 不在每次必讀的五份文件裡。`references/project-memory.md` › What To Read 的表加一列：有人問某個畫面或功能怎麼變成現在這樣時，透過 `screen-history.mjs list` 讀。新的參考檔段落放進 `build`、`fix`、`review`、`feature-change` 四個清單；拒絕時怎麼記放在「遇到才讀」的情況。

### 「為什麼」留在決策紀錄，索引只寫看得出來的改變

Change 欄是一句話，寫的是觀眾在這張圖上看得到、和上一張不同的地方（「右上角多了『提醒』」「空狀態只剩一句話」），用文件語言寫。為什麼改、誰決定的，仍然只在 `DECISION_LOG.md` 同一天、同一個模式、提到這個畫面的那一筆。下一個 change 做演變的簡報時，用日期、模式與畫面名稱把兩邊對起來。不替紀錄加編號：那會動到搬移舊紀錄的腳本與既有專案的格式，這次不值得。

## Implementation Contract

**`screen-history.mjs`**（Node，無相依套件，不連網，只寫入 `<專案>/product-design/history/`）

- `node screen-history.mjs add <專案根目錄> --screen "<名稱>" --image <PNG 路徑> --change "<一句話>" [--state "<狀態>"] [--feature "<名稱>"] [--mode <模式>] [--folder <英數與連字號>] [--date <YYYY-MM-DD>] [--commit <文字>] [--resized] [--json]`
  - `--state` 預設 `default`；`--mode` 接受七個模式名稱加 `baseline` 與 `rebuilt`，預設 `build`；`--date` 預設今天；`--commit` 預設讀 git。
  - 結果四種：`kept`（存了一張並加了一列）、`unchanged`（和同畫面同狀態的最新一張相同，沒有寫入）、`size-mismatch`（像素尺寸和同畫面同狀態的上一張不同，沒有寫入，回報兩個尺寸；帶 `--resized` 表示視窗是刻意改的，才會存）、`declined`（`DECISION_LOG.md` 有 `Screen history: declined`，沒有寫入）。四種都是結束碼 0。原本的設計是先存再回報尺寸不同，審查指出索引的列不能收回，照規則重拍會讓一次修改佔兩列，所以改成存之前就比對。
  - `kept` 時另外回報：`first`（索引是這次建立的）、`size-changed`（帶 `--resized` 存下不同尺寸時，寫出上一張的尺寸）、`large`（超過 1,500,000 位元組；預設值，沒有實測依據），以及總計（幾張、幾個畫面、多少位元組）。
  - 結束碼 1、不寫入任何東西：檔案不是 PNG、缺 `--screen`／`--image`／`--change`、專案沒有 `product-design/`、`--folder` 不是小寫英數以單一連字號連接的名稱、索引裡這個畫面上一列的資料夾不是這樣的名稱（索引被手改到 `history/` 外面時不寫入）、`--mode` 不認得、`--date` 格式不對。
  - 索引不存在時建立：標題、說明註解、表頭；`DECISION_LOG.md` 的 Document Language 是繁體中文（`zh-Hant`、`zh-TW`、`zh-HK`，或只寫 `zh`）或簡體中文（`zh-Hans`、`zh-CN`、`zh-SG`）時，標題與表頭附上括號裡該語言的翻譯（Commit 欄除外），和 `DECISION_LOG.md` 範本的做法一致；其他語言只有英文。
  - 檔名的序號取「資料夾裡同一天的檔案」與「索引裡同一資料夾同一天的列」兩者最大的號碼加一，檔案被刪掉之後號碼不會重複發。
  - 儲存格裡的 `|` 寫成 `\|`，換行換成空格。
- `node screen-history.mjs list <專案根目錄> [--screen "<名稱>"] [--feature "<名稱>"] [--json]`：依日期由舊到新（同一天依寫入順序）列出；沒有索引時印 `no screen history yet`，結束碼 0。
- `node screen-history.mjs check <專案根目錄> [--json]`：列出索引有、檔案不存在的列，與 `history/` 底下任何一層有、索引沒有的 PNG，以及總計；有問題時結束碼 1。
- 匯出 `readPng(buffer)`、`parseIndex(text)`、`add(root, options)`、`list(root, filter)`、`check(root)`、`main(argv, io)` 供測試使用。

**索引格式**

```markdown
# Screen History（畫面歷史）

## Snapshots（畫面紀錄）

| Date（日期） | Screen（畫面） | State（狀態） | Feature（功能） | Mode（模式） | Change（看得出來的改變） | Size（尺寸） | Commit | File（檔案） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-08 | 自選股首頁 | default | 自選股清單 | baseline | 改動前的樣子 | 390×844 | 0d8385b | home/2026-12-08-1.png |
```

File 欄相對於 `product-design/history/`。列只會往後加；腳本不改寫、不刪除既有的列與檔案。

**參考檔 `references/screen-history.md`**：段落 `Keeping A Snapshot`（什麼時候、哪個畫面、哪個狀態、改動前、上限、視窗大小、範例資料、跑不出來、Change 怎麼寫、指令）、`Saying It Once`（第一次那一句）、`Declining`（拒絕時的那一行、恢復、刪除）、`Reading The History`（什麼時候用 `list`）。

**驗收**

- `node --test uiux-director/scripts/test_screen_history.test.mjs` 通過，涵蓋規格範例表的每一列。
- 一致性測試通過：`SKILL.md` 在 230 行與 42,908 字元內、description 不變、Resource Map 列出新的參考檔與腳本；`reading-list.mjs --check` 通過，`build` 清單不超過 90,000 字元。
- 全新 agent 的演練：在已有畫面的專案做一個 `build`，結果是 `history/` 有一張 `baseline` 與一張 `build`、索引兩列、回覆有第一次的那一句；再改一次面板裡的東西，留的是面板打開的狀態；說「不要留截圖」之後，`DECISION_LOG.md` 有那一行、之後的請求沒有新的列。

**範圍**：只動 `uiux-director/` 與說明文件。不動其他 skill、不動 `project-memory.mjs`、不動決策紀錄的格式。

## Risks / Trade-offs

- [圖檔讓專案的 repo 變大] → 一個請求最多六張、相同的不重複存、`add` 每次回報總大小、`large` 提醒單張過大；README 說明可以拒絕或自行設定 LFS。實際大小在演練時量。
- [AI 忘了留，或留錯狀態] → 規則放進四個模式的閱讀清單，Look At The Result 多一步指過去；沒留不影響請求本身。只能靠演練確認，沒有強制機制。
- [改動前的那一張讓 `build` 多跑一次畫面] → 只在該畫面該狀態沒有任何紀錄時才拍，每個畫面一生一次；跑不出來就略過。
- [每次渲染不完全相同（時間、動畫、亂數資料），去重失效] → 多存幾張不影響正確性；規則要求用固定的範例資料。
- [截圖裡有真實客戶資料] → 規則和健檢報告的截圖一樣：只用範例或測試資料，避不開就不留並說明。腳本無法檢查圖的內容。
- [畫面改名後時間軸斷開] → 這次不處理；改名是 `feature-change` 的事，下一個 change 做演變時再決定怎麼接。
