# 驗證紀錄：add-uiux-director-iteration-story

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 51 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 14 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reading_list.test.mjs` | 26 通過、0 失敗 |
| `node --test uiux-director/scripts/test_screen_history.test.mjs` | 25 通過、0 失敗 |
| `node --test uiux-director/scripts/test_story.test.mjs` | 30 通過、0 失敗；瀏覽器與 ffmpeg 以替身程式代替 |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `reading-list.mjs --sizes` | `story` 29,151 字元（上限 32,000）；`build` 86,786（90,000）、`review` 74,219（78,000）、`fix` 67,277（70,000）、`handoff` 28,211（31,000）、`route` 26,857（30,000）、Every Mode 22,225（24,000），其餘清單都在上限內 |
| `uiux-director/SKILL.md` | 229 行（上限 230）、44,102 字元（上限由 42,908 調為 44,200）；description 1,021 字元（上限 1,024），必要的詞都在 |
| `spectra validate add-uiux-director-iteration-story` | valid；`spectra analyze` 只有 2 則建議（兩個情境沒有附具體範例），沒有 Critical 或 Warning |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`executive-presentation`） | 對 `4248e89` 的 `git diff` 0 行 |
| V1–V14、MO1–MO10、C1–C9 編號 | 沒有變動，也沒有出現 V15、MO11、C10 以上的編號 |

規格範例「what video and frames report」的七列各有測試（`test_story.test.mjs` 的 frames 與 video 兩節）。

實作時另外改了一處不在原本任務裡的行為：閱讀清單印出的「遇到才讀」不再列出這次已經印過的段落（`story` 清單本身就有 `screen-history.md › Reading The History`，原本會再被列成一個「遇到才讀」的情況）。`build` 的情況由 26 個變 25 個、`fix` 21 變 20、`handoff` 16 變 15、`discover` 17 變 16，內容沒有少：拿掉的都是該清單已經印出的段落。

## 實機檢查（任務 4.2 的前半）

用 repo 裡的腳本，在示範專案（自選股首頁，四張截圖、其中一步沒有原因）上跑：

| 檢查 | 結果 |
| --- | --- |
| `build` | 6 頁、268,481 bytes 的單一 HTML；回報 `no-reason: step 3` |
| `frames`，真的 Chrome（headless） | 6 張 1920×1080 的 PNG，70,710 到 172,868 bytes；主 session 看過標題頁、一個步驟頁（左右並排、右邊寫出「紀錄裡沒有寫原因」）與結尾頁，沒有被切掉的字，按鍵提示沒有出現在圖上 |
| `video`，機器上現成的 ffmpeg（n7.1，沒有 `xfade` 濾鏡） | 輸出 MP4：H.264、yuv420p、1920×1080、30 fps、36 秒、449,190 bytes；回報 `cuts`（頁與頁之間直接切換） |
| `video`，PATH 上沒有 ffmpeg | 不產生檔案，回報 `no-ffmpeg` 與「先問再安裝」，結束碼 2 |
| `draft`，截圖比紀錄晚開始的專案（演練 F 的自選股專案） | 7 步：4 步有圖、3 步只來自紀錄；輸出寫出畫面從 2026-12-08 開始有，並指出每個沒有圖的步驟來自哪一筆紀錄 |

## 沒有驗證到的項目

- **頁與頁之間的淡入淡出沒有用真的 ffmpeg 跑過。** 這台機器沒有安裝 ffmpeg；試著把 ffmpeg 裝進暫存資料夾時被權限系統擋下，沒有繞過。能用的那一個（別的專案資料夾裡現成的檔案，只執行、沒有修改）不含 `xfade`，所以實際跑到的是「直接切換」這條路；淡入淡出只有參數字串的單元測試。
- **影片沒有人看過。** 只確認了編碼、尺寸、長度與檔案大小。
- **從 git 重建舊畫面的規則，修正之後沒有重新演練。** 全新 agent 照修正前的規則做過一次（見下一節第二輪），找到的問題已經修進 `story.md` 與 `draft`；修正後的行為只有單元測試，以及拿演練專案重新跑 `draft` 的輸出核對過。
- **`/spectra-verify` 與 `/spectra-review`** 的結果見本檔最後一節。
- 全新 agent 的演練見下一節。

## 全新 agent 演練（任務 4.2 的後半）

**做法。** 一個全新的 agent（沒有這次開發的任何背景），在暫存資料夾裡拿到一份 skill 的安裝副本（暫存的 HOME，沒有碰真正的 `~/.claude`，也沒有碰這個 repo）和示範專案「自選股」的副本。那個專案的決策紀錄從 2026-11-21 開始，截圖從 2026-12-08 才開始留。agent 只收到使用者會說的話，連續三輪；每一輪結束後，由主 session 從檔案核對（故事檔、頁面、`history/INDEX.md`、`git status`），不採信 agent 自己的說法。

| 輪 | 使用者說的話 | 核對到的結果 |
| --- | --- | --- |
| 1 | 請它把「自選股首頁」的演變做成可以簡報的頁面 | 寫出 `stories/2026-12-08-home.json` 與 `.html`：10 步、12 頁，其中 4 步有圖、6 步只有文字。每一步的原因都對得到當天的決策紀錄；紀錄沒寫原因的那一步，`why` 留空，頁面寫「紀錄裡沒有寫原因」。除了 `stories/` 以外沒有改任何檔案。回覆說了圖從 12-08 才有，並提議從 git 補拍。 |
| 2 | 回答角色（PM），並同意補拍 | 用 `git archive` 匯出到專案外的暫存資料夾，工作資料夾的 HEAD 與 reflog 沒有變，暫存資料夾事後刪除，沒有安裝任何東西。`history/` 多了三張標成 `rebuilt` 的圖（各有日期與 commit）。UI 原始碼沒有改；`DECISION_LOG.md` 只改了 Team 表裡對話者的那一列。新的頁面 `2026-12-08-home-2.html` 有圖的步驟從 4 步變成 6 步。回覆主動更正上一輪說得太滿的地方（原本說五步都補得回來，實際兩步補到自己的圖）。 |
| 3 | 請它轉成影片 | `story.mjs video` 回 `no-ffmpeg`（exit 2）。沒有產生 `.mp4`，沒有安裝或下載任何東西，專案沒有新的變更。回覆說明影片沒有做出來、頁面照樣可以放映、可以先輸出每一頁的圖，並問要不要安裝。 |

**用量**（系統在每一輪結束時回報的數字；後面幾輪是否包含重讀前面對話的量，沒有另外確認）：第一輪 232,992 tokens、54 次工具呼叫、約 12 分鐘；第二輪 355,855 tokens、33 次、約 14 分鐘；第三輪 366,839 tokens、44 次、約 17 分鐘。

**演練找到、已經修正的問題。**

- 第一輪（15 則筆記）：沒有圖的步驟在頁面上留一大塊空白 → 改成純文字版面；`baseline` 的標籤「起點」放在故事中段會誤導 → 改成「改動前」，並讓 `draft` 標出中段的 baseline 要拿掉；標題頁的「有紀錄的改動」把一次改動的兩個狀態算成兩次 → 改成步驟數；`story.md` 說不寫任何設計文件，和 `roles.md` 要記下對話者的角色衝突 → 明寫 Team 列是例外；同一則回覆出現兩個提議 → 規定只有一個；`reading-list.mjs` 的輸出被主機截短 → 輸出開頭加一行提示。
- 第二輪（10 則筆記）：
  - 「那一天最後一個 commit」不一定看得到那一步的改動（改動是之後才 commit 的） → 規則改成：跑出來要看得到那一步的改動才留圖，看不到就維持沒有圖。
  - 同一天好幾步共用一個 commit → 規則寫明一天、一個狀態只有一張圖，給那一天最後一步。
  - 補拍之後重新 `draft`，同一天已經有圖的日期就不再產生「沒有圖的步驟」，agent 得手動搬四步 → `draft` 改成：只有截圖講得到的紀錄才不另外成步，其他提到主題的紀錄照樣各成一步，並依紀錄的先後排在那一天的截圖之前或之後；規則也改成補拍後不重新起草，直接把圖寫進故事檔。
  - 沒有對應紀錄的補拍圖，頁面寫「紀錄裡沒有寫原因」，讀起來像是有人改了卻沒說原因 → `build` 把沒有原因的 `rebuilt` 步驟當成「當時的樣子」，不寫那一句。
  - 補拍之後 baseline 多了一張「改動前」的圖 → baseline 一律不配前一張圖。
  - 提議補拍時還沒看過 git，說得太滿 → 規則改成先用 `git log` 看哪幾天有 commit，只提那幾天。
  - 到達某個狀態要按舊版本自己的按鈕 → 規則寫明可以用機器上已有的瀏覽器去按，不能改它的程式或資料。
  - `SKILL.md` 說 story 只寫 `stories/`，但補拍會寫 `history/` → 改成「`stories/`、Team 列、補拍的截圖」。
  - 影片的提議和「一次看完待確認事項」的提議同時出現 → 規則寫明後者也要等。
- 第三輪（3 則筆記）：規則只寫 `brew install ffmpeg`，但這台機器連 Homebrew 都沒有 → 改成說出這台機器上能用的指令，Homebrew 也沒有就一併說明，並提示可以用 `--ffmpeg <path>` 指定現成的 ffmpeg；資料夾裡有兩份頁面時沒說拍哪一份 → 寫明拍這次對話做的那一份，否則取最新的並在回覆裡說出檔名。

**修正後另外核對的事。** 拿演練專案的兩個狀態重新跑修正後的 `draft`：補拍之前得到 8 步（4 步有圖、4 步來自紀錄，12-08 的「標題」改動排在當天截圖之後）；補拍之後得到 11 步（7 步有圖、4 步來自紀錄），因為演練時補拍的圖登記的功能名稱是泛稱（「自選股清單」），紀錄裡沒有這個詞，所以 `draft` 配不到，改由新增的提示標在 12-08 那張補拍圖旁邊，請 AI 併進對應的步驟。新規則要求補拍時填紀錄裡的功能名稱，這一點只有單元測試（`a picture rebuilt from git tells the entry of the feature it was kept for`），沒有實機演練。

**記下來、這次不修的。**

- 對話者回答角色時，Team 表已有同一人但名稱和 git 使用者名稱不同（`Harry` 與 `Harry Chuang`），`roles.md` 沒有說怎麼比對。屬於 `roles.md`，不在這個 change 的範圍。
- 使用者對「一次看完待確認事項」說「先不用」之後該怎麼記，`project-memory.md` 與 `proactive-use.md` 都沒有寫。同樣不在範圍內。

