# 驗證紀錄：tighten-uiux-director-build-rules

日期：2026-12-04

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `uiux-director/` 相對連結（含錨點） | 206 個連結，0 個失效（含第二個 change 已放進來的兩份新參考檔） |
| `uiux-director/SKILL.md` 行數 | 230 行（上限 230） |
| `description` 字元數 | 1022（上限 1024），和修改前逐字相同 |
| Modes 的兩張表 | `git diff` 沒有任何以 `|` 開頭的增刪行 |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 通過、0 失敗 |
| `spectra validate tighten-uiux-director-build-rules` | valid；`spectra analyze` 只剩 1 則 Suggestion（「Existing data can serve」沒有範例表） |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| V1–V13、MO1–MO10 編號 | 沒有變動 |

## 全新 agent 的演練（任務 4.2）

### 設定

測試專案是一個自選股原型（git 基準 `ac84518`）：有已確認的設計方向與四條設計原則、沒有 `CLAUDE.md` 與 `AGENTS.md`、Feature Registry 有一列 `planned`（漲跌顏色說明）。agent 只讀得到 skill 的快照，不能執行安裝程式，也不能寫入真正的 home 或 cm-skills repo。依序三個要求，PM 的回答事先寫好：

1. 「新增股票面板加一個搜尋欄，可以搜所有上市股票」（產品只有自選股清單的資料）
2. 「把漲跌顏色說明做出來」（已登記為 `planned`）
3. 「首頁股票名稱的字再大一點」

### 主 session 自己核對的結果

| 要求 | 回覆各部分的句數 | 記錄 | 對照的規格需求 |
| --- | --- | --- | --- |
| 1 搜尋欄 | 結果 3、檢查 1、建議 2、工程 1，共 7 句、0 個問題 | 範例資料放在新檔 `sample-stock-directory.js`，開頭標明 SAMPLE DATA；`app.js` 0 行刪除，只新增函式與 listener；Open Questions 一列合併本次的未確認內容、一列 Owner `engineering` | Build reply shape、Controls that need missing data、Build record of confirmation |
| 2 漲跌顏色說明 | 結果 3、檢查 1、建議 0，加上指示檔的問題（一句理由加問題）；PM 拒絕後的確認回覆 1 句 | 先重數步數（1 步，和登記的一樣）再做；registry 改成 `active`；`DECISION_LOG.md` 開頭新增 `Instruction block: declined 2026-12-04`，位置在 `Designer:` 之後；Open Questions 一列合併、一列另開（下跌綠色放在面板底色上對比 4.19:1，會動到已確認的顏色） | Planned features are built in build mode、Instruction file question while building、Build record of confirmation |
| 3 名稱字級 | 先問（3 句加問題，是整個回覆），PM 同意後：結果 1、檢查 1、建議 2 | 現有字級從 16px 直接跳到 22px（頁面標題的大小），agent 提議新增 18px 一級並等同意；新增兩個 sys token 與兩個指向它們的 comp token，沒有改任何既有 token 的值、沒有 ref token；Open Questions 一列（行高是 agent 選的）、一列另開（和已確認的層級拉扯、首頁變成五種字級） | Token changes while building、Build reply shape |

主 session 也看了三張最後的截圖（首頁、搜尋結果、漲跌說明面板），內容和回覆描述的一致。

規格七項需求的情境都在演練裡出現過，只有 Signature check on states without content 沒有被觸發（三個要求都沒有遇到識別點內容不存在的狀態），這一項仍只有檔案層級的檢查。

### 演練發現的不清楚之處與處理

agent 回報 31 處，主 session 逐一判斷，30 處在這個 change 的範圍內改了，1 處部分處理：

| # | 問題 | 處理 |
| --- | --- | --- |
| 1、2 | 範例資料放哪裡、「不新增資料結構」和範例清單本身衝突 | `build-rules.md`：放在一個檔名看得出是範例的新檔，或專案既有的 fixture 資料夾，不混在程式碼裡；範例清單與替代的查詢函式放在那個檔案裡，不新增 endpoint、store、儲存或新的應用程式狀態 |
| 3 | 範例資料永遠不會「載入中」 | 寫明四個狀態；載入中做成程式可以切換的狀態，強制打開看一次，記成 `unconfirmed` |
| 4 | 同一件事已經有 Open Question | 改寫原本那一列，不另加一列 |
| 5、6 | 「工程要補什麼」那一句和不擋工作的問題能不能同時出現；要不要問 PM 誰來補 | 那一句是陳述，不問 PM；可以和不擋工作的問題放在同一個回覆。規格、設計與 README 同步 |
| 7 | 舊格式的文件 | 保留原本的格式，在放條目的格子裡寫 `confirmed` / `unconfirmed`；`build` 不搬移文件格式 |
| 8 | registry 沒有日期欄 | 寫在狀態那一格 |
| 9、10 | 第二個面板的動效要不要另開一列；`nothing` 那一列的用途欄寫什麼 | 動得一樣就寫進既有那一列；用途寫 `—` |
| 11 | 方向已寫明識別點「不出現」的畫面，還要不要說明 | 不用（`visual-craft.md` 與 `SKILL.md` 的同一行） |
| 12 | 要點名原則和句數上限衝突 | 只為結果裡已經描述的選擇點名；其他寫進 log |
| 13 | 「檢查」那一句放不下四件事 | 「一句一兩件事」的規則對「檢查」那一句例外 |
| 14 | `color-check.mjs check` 只量 `on-*` 配對，量不到有意義的顏色放到新底色上 | `md3-token-method.md`：這種情況用 `contrast` 量 |
| 15、19 | 下一級字級跳太大時要不要提議新的一級；同意字級是否也同意行高 | 跳太大就是「新增一級」那一列；提議時寫出所有數值（字級與行高）和可預見的影響，同意只涵蓋問題裡寫到的 |
| 16、17 | 要求本身造成檢查不通過 | 不違反要求去修正：寫在建議裡，或寫在先問的問題裡 |
| 18 | Token Plan 沒有對應的段落 | 新增段落、只放新的條目，並開一列 Open Question 補記其他的 |
| 20、21 | 「先不用」算不算拒絕；拒絕要不要寫一筆 log；確認回覆要不要寫模式 | 算拒絕，之後 PM 仍可主動要；開頭那一行就是紀錄，不另寫；確認回覆一句、不寫模式 |
| 22 | 先問的回覆可以多長 | 模式、PM 回答需要的資訊，最多三句加問題 |
| 23 | 新增 listener 算不算改事件處理邏輯 | 可以新增自己的 listener、呼叫既有函式；不改既有的函式與 handler |
| 24 | 相依 skill 要求「動手前先寫出決定」放哪裡 | 寫進文件與 log，不放回覆 |
| 25 | 小幅修改是否還有建議 | 定義小幅修改（不需要新 token）；有護欄或檢查沒過時仍給建議 |
| 26 | 唯讀的面板沒有主要動作，步數數到哪裡 | `experience-review.md`：數到顯示要讀的內容的畫面 |
| 27 | 未確認的條目要不要照著做 | `design-principles.md`：照做，做出來的維持 `unconfirmed` |
| 28 | `active` 功能裡還沒做的部分 | 一般的 `build`，路徑改變時重數 |
| 29 | 只有命令列無頭瀏覽器時動畫不會自己跑完 | `motion-design.md`：用 `currentTime` 跳到某個時間點或呼叫 `finish()` |
| 30 | `file://` 的 iframe 不能從外層操作 | 主 session 實測：Chrome 加 `--allow-file-access-from-files` 才能操作，不加時 `contentDocument` 是 null。寫進 `visual-craft.md` |
| 31 | 三個要求動手前要讀很多份文件 | 部分處理：`build-rules.md` 的 Other Cases 寫明「遇到那個情況才打開」。沒有再演練一次確認讀的份量有沒有變少 |

## 沒有驗證到的

- 修改後的規則沒有再用全新 agent 演練一次；以上 30 處的修改只經過檔案層級檢查與主 session 逐句對照。
- 識別點內容不存在的狀態（V12 前半不適用）沒有在演練中出現。
- 演練只在 macOS 的無頭 Chrome；按下時的回饋（`:active`）只從程式碼確認，輸入法組字、實體手機與 Safari／Firefox 都沒有跑。
- 句數上限是把既有上限加總，不是量測出來的；三個要求都在上限內，但沒有測過上限是否太緊。

## 封存前的 verify 之後補上的（2026-12-08）

`/spectra-verify` 沒有找到擋住封存的問題，指出的幾處已處理：

- 規格與設計原本寫「不新增資料結構」，和演練後的實作（範例清單與替代的查詢函式放在範例檔裡）說法不同。規格與設計改成和 `build-rules.md` 一致：不新增 endpoint、store、儲存或新的應用程式狀態。
- `proposal.md` 與 `design.md` 的修改範圍補上實際改過的檔案（四個模板、`design-principles.md`、`experience-review.md`、`SKILL.md` 的 Build 第 1 步），「八句」改成七句。
- `md3-token-method.md` 的兩種新健檢發現補上等級（P2）；`build-rules.md` 的兩則回覆範例補上在哪個畫面看。
- 任務 2.2 要求檢查比較頁範本的 px 寫法：示範畫面只有 1px 髮線與示範寬度 360px，沒有違反新規則。

仍然沒有驗證到的不變：16 個情境沒有可以重跑的測試；演練沒有出現的 9 個情境（兩個問題同時到期、PM 沒評論就提下一件事、導覽在登記之後變了、既有資料就夠用、共用 token 要改、空的自選股等）沒有再演練。
