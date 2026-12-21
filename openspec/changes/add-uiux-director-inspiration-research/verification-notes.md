# Verification Notes

## 參考檔與決策頁範本（task 1.1、1.2）

- `references/inspiration-research.md` 從 cursor 版（c2b986e）搬過來，例子全換成股票 app：到價提醒的入口、搜尋字 "price alert"、"watchlist"、"notification settings"、"stock"、"finance"，做法名稱「個股頁標題列鈴鐺」「自選股列左滑」，怎麼選的例子是自選股頁 → 選 B。`grep -cE "coupon|優惠券|購物車|checkout|結帳"` 為 0。
- 決策頁範本的測試（`test_skill_consistency.test.mjs` 的 "the decision board template draws its sketches and loads nothing from outside the file"）先放，在沒有範本時失敗：`ENOENT`（找不到 `assets/decision-board.template.html`），符合預期。放進範本後通過。
- 範本在 1280 與 390 寬度各截圖看過一次，兩個寬度都沒有橫向捲動（`scrollWidth` 等於視窗寬）。範例改成「到價提醒的入口與設定方式」：決定 1 是入口（A 個股頁標題列 ★ 建議、B 自選股列左滑、C 和買賣並排），決定 2 是設定方式（A 底部面板從現價開始調、B 一整頁的表單）。
- 截圖時發現「改這裡」的標記蓋住小按鈕，加了 `white-space: nowrap` 和放在左側的 `.sk-note--side`；走勢圖區塊原本有漸層，改成單色，避免 AI 常見的漸層樣式。
- `scan_ai_tells.mjs` 掃範本：0 個候選。所有連結都是 `https://example.com/replace-with-opened-page-N`，頁面不載入檔案以外的任何東西：測試在拿掉註解後檢查沒有 `<img`、`<picture`、`<image`、`<link`、`<script`、`url(`、`@import`、`src=`，以及帶 `href` 的 `<svg`，並檢查每個 `href` 都指向 `https://example.com/`。

## 讀取清單上限（task 2.1）

量測指令：`node uiux-director/scripts/reading-list.mjs --sizes`（2026-12-21，`add-uiux-director-component-library` 之後）。

| 清單 | 改前字元 | 改後字元 | 原上限 | 新上限 |
| --- | --- | --- | --- | --- |
| discover | 40,128 | 50,692 | 41,000 | 51,500 |
| map | 33,395 | 33,556 | 33,500 | 34,000 |
| feature-change | 35,656 | 36,360 | 36,000 | 37,000 |
| designer-check | 42,915 | 43,076 | 43,000 | 43,500 |
| story | 38,427 | 38,588 | 38,500 | 39,000 |

- discover 多了整份 `inspiration-research.md`（約 10,400 字元）和 product-research.md 的一段；它在研究步驟一定用得到，所以放進 discover 清單，而不是只列在情況表。
- Every Mode 從 25,712 變成 25,873（What To Read 多一列 `decisions/`、情況表多一列「找靈感」），map、designer-check、story 因此超過原上限各 61–76 字元。
- feature-change 另外多了 feature-change.md 的一段「A pattern the product does not have yet」。
- `build` 原本會變成 92,020，超過 92,000；這個數字寫在測試、三份文件和說明頁裡，所以沒有調高，而是把 What To Read 那一列縮短，最後是 91,948。
- 其他清單在原上限內：Every Mode 25,873／26,000、direction 132,861／133,500、review 78,432／79,000、fix 71,916／72,000、handoff 31,859／32,000、route 33,753／34,500。

## SKILL.md（task 2.2）

- 改前 44,415 字元、230 行；加進的內容讓它變成 44,781 字元，超過 44,500 的上限；縮短後 44,478 字元、230 行。上限沒有改。
- 加進：
  - 文件表 `decisions/<YYYY-MM-DD>-<topic>.html` 一列；
  - Discover 第 3 步「Look on design platforms too, such as Mobbin and Pinterest」；
  - Feature Change › Add 的「a pattern the product lacks first gets a decision board」；
  - Resource Map 的 `inspiration-research.md`。
- 換出空間：
  - Resource Map 的 experience-review 與 feature-change 兩行合併；
  - assets 清單改成「the pages this skill writes」；
  - figma-m3-variables 那一句縮短（意思不變）。

  拿掉的句子都在 reference 或 SKILL.md 別處找得到：

| 拿掉的 | 在哪裡 |
| --- | --- |
| 指令區塊在建立 `product-design/` 後、狀態檢查列出時、啟用時寫入 | proactive-use.md › Writing The Block（何時執行的四種情況） |
| 寫入後用一句話說寫了什麼 | proactive-use.md › Writing The Block 第 3 條「One sentence, once」 |
| 搭配 skill 記在 `scripts/skill-dependencies.json` | companion-skills.md 開頭一段 |
| `review` 不改 UI 原始檔、只寫 `product-design/` | SKILL.md › Stops 第一條（原本兩處重複） |
| 參考截圖存在 `product-design/references/` | product-research.md › Source Rules |
| 從參考讀出二到四件事 | reference-study.md（「two to four of them」） |

- `agents/openai.yaml` 的 short_description 加一句「加產品還沒有的功能時先到 Mobbin、Pinterest 等平台看別人怎麼做，畫成決策頁讓你選」。

## 說明頁與文件（task 3.1）

- `uiux-director/README.md`：
  - 功能清單加「到設計平台找靈感」，「增刪功能」補一句決策頁；
  - 會留下的文件表加 `decisions/日期-主題.html`；
  - 新的一節「找靈感與決策頁」放在「設計原則怎麼來、怎麼用」前面；
  - 目前的限制加一條：要登入與付費的平台、沒有瀏覽器工具時的做法、條款與連結失效、線框不是量出來的、十五頁是預設值。
- `docs/skills-usage.md` 在元件庫那句後面補一句；根目錄 `README.md` 在元件庫那段後面補一段英文說明。
- 說明頁本機檔 `~/Movies/cm-skills-videos/uiux-director-site/index.html`：
  - 「功能隨時加減」那一節最後加一塊「產品還沒有的做法，先看別人怎麼做」，有三句對話、三張選項卡和一段說明；
  - 檔案卡加 `decisions/`。
- 說明頁在 1280 與 390 寬度各看過一次，沒有橫向捲動。選項卡兩張一排、第三張在下一排，和同一節既有的「社群」選項卡排法相同。
- `scan_ai_tells.mjs` 掃說明頁：只有改前就有的 L4（置中）與 S4（大圓角）兩項，沒有新的。
- 「用這個產品自己的字重畫的」容易讀成「字重」，README 和說明頁都改成「自己的文字重新畫的」。
- claude.ai artifact 用 `edit_version` 更新，套用兩處修改：版本從 1797824151-3fc5 變成 1797824930-2f13，`shared_live: "org"`。套用前先確認兩處修改套在改前副本上會得到和本機檔一模一樣的內容。
- Vercel 公開版重新部署後，`curl -s https://uiux-director.vercel.app/ | shasum` 與本機檔都是 `9628350d9ada04f1cfac933e3802c56e4ed6724d`。

## 檔案層級檢查（task 4.1，2026-12-21）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 287 pass、0 fail |
| `node --test scripts/test_install_agent_skills.mjs` | 58 pass、0 fail |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `spectra validate add-uiux-director-inspiration-research` | valid |
| 其他 skill 的 `git diff HEAD` | 0 行（改動只在 `uiux-director/`、`openspec/`、`README.md`、`docs/skills-usage.md`） |
| V、MO、C、CL 檢查 ID 出現次數（`grep -rhoE` 對 `uiux-director/` 與 `git archive HEAD` 匯出的同一資料夾） | 四組完全相同：V1–V15、MO1–MO10、C1–C9、CL1–CL3 |

## 沒有驗證到的

- 沒有用一個全新的 agent，在真的專案上照這份規則到平台找一次、畫一次決策頁。
- 沒有實際登入 Mobbin、Page Flows、Pinterest 瀏覽，所以以下幾件事都還只是寫在規則裡，沒有實測：
  - 遇到登入牆就停在那個平台；
  - 一個決定看十五頁左右夠不夠；
  - 沒有瀏覽器工具時，退回查公開平台或給搜尋連結。
- 決策頁範本只用範例內容截圖看過；用真實產品的內容和真實的例子連結填進去之後的樣子，還沒看過。
- 一個決定看十五頁、兩三種做法各至少兩個例子才停，這兩個數字從 cursor 版沿用，是預設值，沒有使用數據。
