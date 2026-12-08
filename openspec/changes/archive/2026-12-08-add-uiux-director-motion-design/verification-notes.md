# 驗證紀錄

## 檔案層級檢查（2026-12-03）

| 檢查 | 結果 |
| --- | --- |
| `uiux-director/SKILL.md` 行數 | 230 行（上限 230） |
| description 字元數 | 1021（上限 1024）；規格要求的八個詞（設計方向、UX 健檢、TA、使用者會迷路、功能藏太深、做畫面、加頁面、改 UI）都在，並保留「不點名也適用」那一句 |
| `uiux-director/` 的 Markdown 相對連結 | 144 個，0 個失效 |
| `node --test scripts/test_install_agent_skills.mjs` | 58 個通過，0 個失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 個通過，0 個失敗 |
| `spectra validate add-uiux-director-motion-design` | valid |
| `spectra analyze` | 0 個 Critical、0 個 Warning；6 個 Suggestion（情境沒有具體範例），沒有處理 |
| `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` | 0 筆 |
| 比較頁範本的示範樣式 | 沒有色碼、沒有 `--md-ref-*`、沒有寫死的時間或曲線（只有 `visibility` 用的 `0s`）、px 只有 `360px` 與 `1px` |

為了騰出 description 的字數，拿掉了四個觸發詞：產品定位、色彩系統、找不到功能、找設計師（各有相近的詞留著：TA／目標客群、配色、使用者會迷路／功能藏太深、設計師確認／交接給設計師），並新增動效、動畫、轉場、motion design。`uiux-director/README.md` 列出的觸發詞已同步。

## 比較頁範本的動效（無頭 Chrome，2026-12-03）

做法：把範本複製到暫存資料夾，在結尾注入一小段 script 觸發開合，用 `document.getAnimations()` 讀出進行中的 transition，再把動畫停在指定進度後截圖。

| 項目 | 結果 |
| --- | --- |
| 靜止時 | 進行中的動畫 0 個 |
| 方向 A 開啟／關閉 | `grid-template-rows` 200ms `cubic-bezier(0.2, 0, 0, 1)`／150ms `cubic-bezier(0.3, 0, 1, 1)` |
| 方向 B 開啟／關閉 | `transform` 300ms `cubic-bezier(0.05, 0.7, 0.1, 1)`／200ms `cubic-bezier(0.3, 0, 0.8, 0.15)` |
| 方向 C 開啟 | 遮蓋層 `opacity` 200ms，接著內容 `opacity` 與 `transform` 250ms（延遲 200ms），合計 450ms |
| 方向 C 關閉 | 內容 100ms，接著遮蓋層 200ms（延遲 100ms），合計 300ms |
| 播到一半反向 | 三個方向都從當下位置反向，時間自動縮短，結束狀態正確 |
| `--force-prefers-reduced-motion` | 開啟時進行中的動畫 0 個，面板直接出現 |
| 畫面 | 1440 寬的靜止、開始、中間、結束、關閉中間，`#no-color` 的開啟狀態，375 寬（iframe）的開啟狀態，都看過截圖 |

過程中改了一次設計：方向 C 原本是整個面板一起淡入，中間影格會看到新舊兩個畫面的文字疊在一起。改成先淡出原畫面、再淡入新內容之後，中間影格沒有重疊。

## 全新 agent 的 build 演練（2026-12-03）

做法：一個沒有前文的 agent，在暫存資料夾的測試專案（自選股清單，已有確認過的 `DESIGN_DIRECTION.md` 與動效計畫，「新增股票」按鈕按了沒有反應）依 `uiux-director/SKILL.md` 做「新增股票」底部面板。它回報後，由主 session 讀它的 diff，並另外用無頭 Chrome 量一次。

| 項目 | 結果 |
| --- | --- |
| 模式 | `build`，回覆第一句有說明 |
| 動效 token | 面板開啟 `--md-comp-sheet-enter-duration`（medium2）與 `-enter-easing`（emphasized-decelerate），關閉 `--md-comp-sheet-exit-duration`（short4）與 `-exit-easing`（emphasized-accelerate）；新增的 17 個 comp token 全部指向既有的 sys token |
| 寫明屬性 | `transition` 只寫 `transform` 與 `visibility`，沒有 `all` |
| 離場不比進場慢 | 主 session 量到開啟 300ms `cubic-bezier(0.05, 0.7, 0.1, 1)`、關閉 200ms `cubic-bezier(0.3, 0, 0.8, 0.15)` |
| 靜止時 | 進行中的動畫 0 個，面板 `visibility: hidden` |
| reduce-motion | 有 `@media (prefers-reduced-motion: reduce)` 規則；以 `--force-prefers-reduced-motion` 量到開啟與關閉都是 0 個動畫，面板直接出現與消失 |
| 相依套件 | 沒有新增；專案沒有 `package.json`，也沒有引入外部檔案 |
| 邏輯 | `addStock`、`removeStock`、`render` 沒有改動；新增的程式只負責開合面板與呼叫既有的 `addStock` |
| 動效表 | 新增四列（面板開啟、面板關閉、搜尋欄取得焦點、清單新增一列），都標 `unconfirmed` |
| 回覆裡的動效檢查 | 「動效已在瀏覽器裡觸發並逐格看過（開始、中間、結束），中途反向和開啟減少動態也各試一次：時間與曲線都對上 token，全部通過。只有「按下按鈕的變色」沒辦法在這裡按住看，是從程式碼確認的。」 |
| 關閉後 | 焦點回到「新增股票」按鈕，`aria-expanded` 同步 |

演練找到的六個不清楚的地方，以及這次的處理：

| 編號 | 問題 | 處理 |
| --- | --- | --- |
| 1 | 一個操作同時造成兩個變化（面板收起、清單多一列）時，「清單變化要讓鄰居讓位」「一次一個焦點」「不延後操作效果」互相拉扯；也沒有地方記「決定不做動效」 | 已改 `motion-design.md`：工藝規則 8 寫明使用者操作的那個是焦點，另一個同時同長度地動或直接變化，依編排決定，兩者都不等對方；動效表可以有 What moves 為 `nothing` 的列並寫原因（模板同步）；MO3 的「不跳動」改寫成載入交接給內容時不跳動 |
| 2 | 「按下、hover、focus 用 state layer」不適用文字輸入欄 | 已改 `motion-design.md` 的常用做法：文字欄用外框或指示線表示焦點 |
| 3 | 檢查的三個層級假設有瀏覽器工具；只有命令列無頭瀏覽器時介於兩者之間，而且做檢查用掉約三成的工具呼叫 | 已在 `motion-design.md` › Check The Motion 加一段：這種環境仍可做到第一層，用一份放在專案外的暫存頁面與一段 script；按住才看得到的回應改從程式碼確認並說明；一份、一輪就夠 |
| 4 | 功能在 `EXPERIENCE_MAP.md` 已登記為 `planned`、專案又沒有規格資料夾時，該用 `build` 還是 `feature-change` 不明確 | 這次沒有處理。是動效之前就有的模糊地帶 |
| 5 | `build` 的回覆要放的句子愈來愈多（模式、識別點、視覺檢查、動效檢查、沒有指示檔時的提問） | 這次沒有處理。大部分是既有的，動效只多一句 |
| 6 | 線條粗細與版面最大寬度沒有被 token 規則禁止也沒有被豁免；被要求做的控制項（搜尋欄）需要還不存在的資料時，`build` 沒有說怎麼辦 | 這次沒有處理。兩者都是既有的缺口，和動效無關 |

另外把 `motion-design.md` 範例裡 `visibility 0s linear …` 的 `linear` 拿掉：演練的 agent 照抄了這個關鍵字，雖然它只影響 `visibility` 的切換點，但和「曲線不寫死」的規則看起來矛盾。

## 沒有驗證到的

- 動效只看了停格的畫面與讀出的數值，沒有用真正的瀏覽器視窗看連續播放，流暢度與掉格無法判斷。
- 只用了 Chrome；Safari 與 Firefox 沒有跑。範本用到 `color-mix()` 與 `grid-template-rows` 的 transition，舊版瀏覽器不支援時，按下的換色會沒有、方向 A 的面板會直接出現，功能不受影響。
- 鍵盤操作只確認了關閉後焦點回到開啟的按鈕；面板開著時，後方的控制項仍然可以用 Tab 走到（方向示意頁沒有處理）。
- 原生平台（iOS、Android）的動效做法沒有演練。
- `review` 模式的動效檢查沒有另外演練。
- 演練只跑了一次、一個專案（純 HTML 與 CSS）；有前端框架、有既有動畫套件，或沒有動效計畫的專案沒有演練。
- 演練之後對 `motion-design.md` 做的三處補充沒有再用新的 agent 演練一次。

## 封存前的 verify 之後補上的（2026-12-08）

`/spectra-verify` 沒有找到擋住封存的問題。規格範例「第一層沒有確認不到的項目」已改成和實作一致（只有命令列無頭瀏覽器時，按住或懸停才出現的回應要讀程式碼並說明），另外修了三處文字：

- 「100ms 內回應」改成「100ms 內開始變化，在這個性格的小變化時長內完成」（`motion-design.md` 的 Press 那一列與 MO2），避免把 200ms 的按下回應判成不通過。
- `md3-token-method.md` 的 `long` 那一列寫明 `long1`、`long2` 用於整個畫面，`long3`、`long4` 用於招牌時刻，和「整個畫面最多 500ms」一致。
- 受眾調整節奏的說法改成和例子一致：年長或謹慎的使用者用該列原值或慢一級（一級是下一個時長 token，50ms，不超過上限）；熟手最快到「專業」那一列。

仍然沒有驗證到的不變：14 個情境沒有可以重跑的測試；連續播放、Safari／Firefox、原生平台與 `review` 的動效檢查沒有演練。
