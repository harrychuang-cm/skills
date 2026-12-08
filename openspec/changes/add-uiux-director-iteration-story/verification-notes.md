# 驗證紀錄：add-uiux-director-iteration-story

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 51 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 15 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reading_list.test.mjs` | 26 通過、0 失敗 |
| `node --test uiux-director/scripts/test_screen_history.test.mjs` | 25 通過、0 失敗 |
| `node --test uiux-director/scripts/test_story.test.mjs` | 38 通過、0 失敗；瀏覽器與 ffmpeg 以替身程式代替 |
| 全部測試檔一起跑（含 `scripts/test_install_agent_skills.mjs` 58 項） | 253 通過、0 失敗（最後一次修正之後由主 session 執行） |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `reading-list.mjs --sizes` | `story` 30,625 字元（上限 32,000）；`build` 86,786（90,000）、`review` 74,219（78,000）、`fix` 67,277（70,000）、`handoff` 28,211（31,000）、`route` 26,857（30,000）、Every Mode 22,225（24,000），其餘清單都在上限內 |
| `uiux-director/SKILL.md` | 229 行（上限 230）、44,137 字元（上限由 42,908 調為 44,200）；description 1,021 字元（上限 1,024），必要的詞都在 |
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
- **由 AI 執行的三種情境沒有演練過：** 完全沒有截圖的主題（先問、回答之前什麼都不寫）、以功能而不是畫面為主題的故事、專案說過不留截圖時不提議補拍。這三種只有腳本輸出的測試。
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

## 說明頁（任務 3.1）

說明頁不在 repo 裡，是另外發佈的頁面。這個 change 的內容發佈為 Version 14（`1796713890-cefe`，分享範圍是整個組織）。改到的區塊（「把演變做成可以簡報的頁面」與相鄰的「每一版的畫面都留下來」）用無頭 Chrome 在 1280 與 390 兩種寬度各截圖看過：文字沒有被切掉，卡片沒有超出畫面。演練之後的修正沒有改到說明頁上的任何一句話，所以沒有再發佈新版本。

## `/spectra-verify` 與 `/spectra-review` 的結果

兩項檢查都以唯讀方式對 `4248e89..be51a22` 執行。它們不能寫入暫存資料夾，所以沒有自己跑會建立臨時專案的測試檔；測試結果以上面主 session 執行的為準。

**`/spectra-verify`**：四項需求都找得到實作，腳本的情境都有測試。唯一的 Critical 是任務 4.3（重裝兩份安裝副本）當時還沒做。Warning 與建議的處理：

| 發現 | 處理 |
| --- | --- |
| 影片做到一半失敗時留下壞掉的 MP4，而且先刪掉了上一支好的影片 | 已修：影片先寫在暫存資料夾，完整了才放到頁面旁邊；新增測試（替身 ffmpeg 寫到一半才失敗） |
| 逐頁截圖做到一半失敗時，前面幾頁的圖留在資料夾裡 | 已修：先拍到暫存資料夾，全部成功才換進去；新增測試（第 3 頁才失敗） |
| `story.md` 允許把補拍的圖併進沒有圖的步驟、而且不計入「拿掉幾步」，規格寫的是不能合併 | 規格補上這個例外 |
| `reading-list.mjs`「遇到再讀」不再列已經印過的段落，規格與提案沒寫 | 規格與提案都補上 |
| 驗證紀錄的數字是舊的、提到的「最後一節」不存在、說明頁的檢查沒有紀錄 | 本檔已更新 |
| 「`story` 閱讀清單只印 story 需要的內容」沒有測試 | 已在 `test_skill_consistency.test.mjs` 加一項 |
| 幾個由 AI 執行的情境沒有演練，或只照修正前的規則演練過 | 沒有補做，列在「沒有驗證到的項目」 |
| 測試缺結束碼的檢查 | 補了「沒有截圖紀錄時結束碼 0」「故事檔不存在或不在 `stories/` 時結束碼 1」 |
| `build` 不為 baseline 與沒有原因的 rebuilt 回報 `no-reason`，規格寫的是每一步 | 規格補上這個例外 |
| 規格有一句少了逗號 | 已修 |
| 專案說過不留截圖時，`draft` 仍然叫 AI 提議補拍 | 已修：`draft` 讀到 `Screen history: declined` 時改說不提議；新增測試 |
| `build` 會把頁面寫到 `stories/` 以外 | 已修：故事檔不在 `product-design/stories/` 時拒絕 |
| description 拿掉 `optionally with AI personas`，設計文件沒交代 | 設計文件補上 |
| 同一天的紀錄都不是截圖拍到的改動時，步驟排在截圖之前，和規格的字面不同 | 規格改成和程式一致（排在截圖之前） |

**`/spectra-review`**：沒有 Critical。三個 Warning、四個建議：

| 發現 | 處理 |
| --- | --- |
| ffmpeg 失敗時留下半成品，上一支影片被刪 | 同上，已修 |
| 讀紀錄時先讀 `DECISION_LOG.md` 再讀 `log/`，同一天被搬走的紀錄會排到後面；新的寫在上面的紀錄順序相反 | 已修：先讀 `log/` 的年度檔，再讀 `DECISION_LOG.md`；新的寫在上面的檔案從尾端讀起；新增測試 |
| 重拍比較短的故事時，上一次編號比較大的圖留在資料夾 | 已修：換進新圖之前先清掉資料夾裡的 `slide-*.png`（其他檔案不動）；新增測試 |
| `frames` 某一頁失敗時留下前面的圖 | 同上，已修 |
| `build` 的檔案參數以目前資料夾為準，但 `draft` 印的是從專案根目錄算的路徑 | 已修：目前資料夾找不到就從專案根目錄找；找不到時說「不存在」而不是「不是 JSON」。`frames` 與 `video` 只收頁面路徑，沒有專案根目錄可以參考，改在 `story.md` 寫明印出的路徑從專案根目錄算起 |
| 判斷紀錄開頭模式的清單寫死在程式裡 | 已修：改用 `screen-history.mjs` 匯出的 `MODES` |
| 影片要等每一頁都拍完才第一次執行 ffmpeg | 已修：先問 ffmpeg 有哪些濾鏡，跑不起來就在拍照之前回報 |

**修正之後重跑的實機檢查。** 在示範故事上，用真的 Chrome 與機器上現成的那個 ffmpeg（只執行、沒有修改，不含 `xfade`）再跑一次修改過的 `build`（從另一個資料夾、用 `draft` 印出的相對路徑）、`frames`、`video`：6 頁、6 張 1920×1080 的 PNG、一支 H.264、1920×1080、36 秒、446,642 位元組的 MP4，回報 `cuts`。淡入淡出仍然沒有用真的 ffmpeg 跑過。

## 安裝副本（任務 4.3）

在 `7cc1047` 用 `--force` 重裝 Claude Code 與 Cursor 的 `uiux-director`，`diff -rq -x .DS_Store` 比對 repo 與兩份安裝副本都是 0 行。Codex 的副本沒有動。
