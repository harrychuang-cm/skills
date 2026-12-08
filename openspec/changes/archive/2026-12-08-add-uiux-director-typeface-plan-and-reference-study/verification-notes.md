# 驗證紀錄：add-uiux-director-typeface-plan-and-reference-study

日期：2026-12-04

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `uiux-director/` 相對連結（含錨點） | 217 個連結，0 個失效；演練後修改完再跑一次是 222 個，0 個失效 |
| `uiux-director/SKILL.md` 行數 | 230 行（上限 230） |
| `description` 字元數 | 1021（上限 1024） |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 17 通過、0 失敗 |
| `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` | 0 個候選 |
| `spectra validate add-uiux-director-typeface-plan-and-reference-study` | valid；`spectra analyze` 只剩 2 則 Suggestion（「A display face is proposed for body text」與「A card with a filled button」沒有範例表） |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| V1–V13、MO1–MO10 編號 | 沒有變動，V14 接在 V13 後面 |

### 比較頁的三種字體情況（macOS 的無頭 Chrome）

把範本複製到暫存資料夾，只改兩個候選的字體清單與 `data-face` 標記，再用 `--dump-dom` 讀每個候選下方「這台電腦顯示」那一格：

| 情況 | 字體清單與標記 | 頁面寫出的句子 |
| --- | --- | --- |
| 預定的字體這台電腦有 | 範本原樣（A：`PingFang TC`） | 這台電腦有預定的「PingFang TC」，現在看到的就是。 |
| 預定的字體這台電腦沒有 | brand 標 `Noto Serif TC`，清單 `"Noto Serif TC", "Songti TC", "PMingLiU", serif` | 這台電腦沒有預定的「Noto Serif TC」，現在改用「Songti TC」顯示。 |
| 預定的字體排在另一個已安裝的字體後面 | brand 標 `Helvetica Neue`，清單 `"Arial", "Helvetica Neue", "Songti TC", serif` | 預定的「Helvetica Neue」排在「Arial」後面，現在顯示的是「Arial」。 |

三句都和實際顯示的字體一致。頁面沒有從網路載入任何字體（範本裡沒有外部網址；`@font-face` 只出現在開頭的說明註解，沒有真的規則）。

## 全新 agent 的演練（任務 4.2）

### 設定

測試專案是一個家計簿原型（git 基準 `cda6a7a`）：`PRODUCT_BRIEF.md` 已確認（35–55 歲、有人開始老花、手機為主）、沒有品牌素材、`DECISION_LOG.md` 記 `Designer: none`。`product-design/references/budget-home.png` 是主 session 用已知的 CSS 產生的 1170×2532 截圖（說明 13px、帶頭數字 48px、各列 16px、小字 13px、區塊間距 64px、強調色 `#1f6f5c`），PM 說「我喜歡它很乾淨，數字一眼就看到」。agent 只讀得到 skill 的快照，不能執行安裝程式、不能寫入真正的 home 或 cm-skills repo、不能下載字體。PM 的回答事先寫好：參考研究「對，就是這幾點。」、深色模式「先不用。」、下載字體「先不要下載，用電腦上有的就好。」、原則「都可以。」、更接近的參考「沒有了。」、選 B。

### 主 session 自己核對的結果

| 項目 | 結果 |
| --- | --- |
| Reference Study | 4 項讀數（構圖、字級對比、間距節奏、顏色比例），都標 `measured (screenshot)`，字重與構圖類型另標目視估計；每項都寫了帶進這個產品的做法與對應的決策。灰色小字（對比 3.32:1）因受眾老花列為不借，對方的綠色、文案與數字也不借 |
| 重跑腳本 | 整張與兩個 `--region` 的輸出和 agent 記錄的逐行相同：彩色 5.29% 單一色相群 173°、帶頭數字 45pt、金額欄 15pt、間距 12／23／70pt。45 ÷ 15 = 3.0，和產生截圖時的 CSS（48 ÷ 16 = 3.0）一致 |
| 比較頁的字體說明 | A、B：「這台電腦有預定的「SF Pro」「PingFang TC」，現在看到的就是。」C：「這台電腦沒有預定的「Noto Serif TC」，現在改用「Songti TC」顯示。」並帶 `data-typeface-substitute`。C 的示範畫面在截圖裡確實是宋體 |
| 離線與下載 | 頁面沒有外部網址，也沒有 `@font-face`；沒有下載任何字體，`product-design/fonts/` 不存在 |
| 字體計畫 | `DESIGN_DIRECTION.md` › Typescale 七列齊全；iPhone 的字體 `confirmed`、Android 的字體 `unconfirmed`（這台電腦看不到），交付方式 `system faces only` 並引用 PM 的回答 |
| 回覆 | 4 則：參考研究 5 句加 1 個問題；深色模式與字體 2 個問題；比較頁 15 句（三個方向各兩句與四條原則）加 2 個問題；選定後 5 句。`discover` 沒有句數上限，這裡只記錄 |
| 掃描 | 比較頁 anti-ai-style 0 個候選 |

規格裡的情境：參考研究（量測、來源標記、借關係、和受眾衝突的不借）、比較頁誠實說明字體（替代字體、選定後維持 `unconfirmed`）、先問才下載字體（PM 拒絕後用同類替代）都在演練中出現。`build` 與 `review` 裡的 V14、加字體檔之前先問，沒有在這次演練出現，只有檔案層級的檢查。

### 主 session 另外發現的

- 參考研究確認的是「帶頭數字約是其他金額的 3 倍」，選定的 B 卻是 2.4 倍（44 對 18），而且沒有寫明。已在 `reference-study.md`、`design-direction.md`、規格與設計補上：只帶走一部分關係時，要在參考條目寫明並說理由。
- 這台 Mac 另外裝了 SF Pro，所以 `"SF Pro"` 用名字叫得到；一般的 Mac 叫不到。主 session 以無頭 Chrome 量測：`system-ui` 的英數字就是 SF Pro，`-apple-system` 在 Chrome 不會變成 SF Pro，只寫 `system-ui` 時中文會變成 PingFang TC 以外的字體，`system-ui, "PingFang TC", …` 則英數字是 SF Pro、中文是 PingFang TC。照這個寫法改了比較頁的範本後，頁面寫出「這台電腦有預定的「PingFang TC」，現在看到的就是。」，沒有誤報順序。

### 演練發現的不清楚之處與處理

agent 回報 22 處，主 session 逐一判斷：13 處在這個 change 的範圍內改了；6 處不在範圍內，留作後續建議；3 處不需要改。

| # | 問題 | 處理 |
| --- | --- | --- |
| 1、2 | 參考研究要先記錄還是先告訴 PM；告訴 PM 之後要不要等回答 | `reference-study.md` 對調第 5、6 步：先告訴 PM 並問「是這幾點嗎」，PM 同意或糾正之後才記錄。在 `discover` 和研究摘要放在同一則訊息，一次確認。`product-research.md`、規格與設計同步 |
| 3 | 數字和中文在同一行，量不到數字本身 | `reference-study.md` › How To Measure：用 `--region` 框住數字欄與帶頭數字各量一次；region 用原圖的像素 |
| 4 | 跳過研究時，每個方向湊不到兩個參考 | `product-research.md` › Output 與 `design-direction.md` 第 4 步：有幾個就附幾個，並在 Research Limits 寫明 |
| 5 | 原生 App 用系統字，和「品牌角色可以載入字體」看起來互相矛盾 | `typeface-plan.md`：系統字指的是內文與資料；語氣需要時，品牌角色仍可以附字體檔 |
| 6、7 | 每個平台的系統字沒辦法標記；`system-ui` 不能用名字標記 | `typeface-plan.md`：英數字的系統字寫成 `system-ui`，放在中文字體前面（附上述量測）；只標記名字，泛用字體族用文字說明；另一個平台的字體放在後面、不標記，並寫「這頁看不到」。範本開頭的說明同步 |
| 8 | 離線時問不出檔案大小與授權 | `typeface-plan.md` › Showing 第 4 步：問題裡照實說，授權寫記得的名稱並標 `unverified`，大小寫「下載後才知道」 |
| 9、10 | 深色模式和字體檔的問題什麼時候問；答案在 `DESIGN_DIRECTION.md` 寫出來之前要記在哪 | `design-direction.md` 第 3 步：方向草稿完成、比較頁做出來之前，兩題放在同一則訊息問；答案先記在 `DECISION_LOG.md`，寫 `DESIGN_DIRECTION.md` 時再抄進 Direction Summary |
| 12 | 專案的 brief 沒有 Reference Study 表 | `reference-study.md` 第 6 步：照 `PRODUCT_BRIEF.template.md` 在 PM References 下補一張 |
| 14 | 同一列一半已確認、一半未確認 | `typeface-plan.md` › The Plan：分平台寫，例如 `confirmed (iOS) / unconfirmed (Android)` |
| 15 | 系統字體的授權寫 `unverified` 不合理 | `typeface-plan.md` 對齊規格的範例：寫 `system faces, no license to record`，也不把系統字體的檔案複製進專案 |
| 11 | 專案的 `DECISION_LOG.md` 是舊格式 | 不在範圍內。`build-rules.md` 已有「保留原本的格式」，但只寫在 `build` 的規則裡；建議之後寫成各模式共通的規則 |
| 16 | 分兩段進場的動效，退場時間要怎麼算 | 不在範圍內（`motion-design.md`）。建議之後寫明：以第一段開始到最後一段結束的總長來算 |
| 17、18、19 | 示範畫面的寬度沒定；加上頁首後示範畫面不在第一屏；範本格線放不下 375 寬的示範 | 不在範圍內（比較頁的版面）。範本的 `.demo` 最寬 360px、欄寬最小 340px，示範畫面會縮小；建議之後另開 change，處理裝置寬度與第一屏 |
| 20 | 範本的原則區塊沒有放例子的地方 | 不在範圍內。建議之後在範本的原則區塊加「例」一列 |
| 13 | 沒有 `EXPERIENCE_MAP.md` | 不需要改：測試專案刻意沒放，`discover` 的訪談步驟本來就會建立 |
| 21 | 同一個要求裡的每則回覆都要寫模式嗎 | 不需要改：每則回覆都寫，agent 的做法正確 |
| 22 | 回覆比預期多一則 | 不需要改：預期是主 session 自己估的；選定後告訴 PM 配色頁在哪，本來就要另一則回覆 |

## 沒有驗證到的

- 修改後的規則沒有再用全新 agent 演練一次；以上 13 處的修改只經過檔案層級檢查與主 session 逐句對照，`system-ui` 的寫法另外用無頭 Chrome 實測過。
- `build`、`fix`、`review` 裡的字體規則與 V14 沒有演練。
- 只在一台 Mac 的 Chrome 測過；Safari、Windows、Android 上字體怎麼落、頁面寫出的句子是否一樣，都沒有跑。Windows 的 Segoe UI 與 Android 的 Roboto 是一般知識。
- 參考截圖是主 session 用已知的 CSS 產生的乾淨畫面；真實 App 的截圖（有照片、狀態列、半透明）只靠腳本的單元測試與 Limits 的說明。
- Noto Serif TC 的授權原文與檔案大小沒有查（離線、沒有下載）。

## 封存前的 verify 之後補上的（2026-12-08）

`/spectra-verify` 沒有找到擋住封存的問題，指出的幾處已處理：

- **量測腳本的錯誤（已修）**：內容列的左邊界原本取該列任何一條邊，高度不到 40pt 的 chip 或按鈕，側邊會被當成內容的左邊界。改成取文字的起點。新增兩個斷言（圓角按鈕上的標籤回報標籤的起點；24px 高的 chip 上的標籤回報標籤的起點），舊版腳本在這兩個測試會失敗，新版通過。演練用的截圖重量一次，間距與高度不變，左邊界是 25pt ×14、36pt ×1、171pt ×1。
- **規格的 scale 範例表**：四列（1170×2532、780×1688、1000×700、1000×700 `--scale 2`）寫成斷言。非 PNG 檔的錯誤訊息也檢查有沒有說明怎麼轉檔。`node --test uiux-director/scripts/test_reference_measure.test.mjs` 現在是 19 通過、0 失敗。
- **比較頁另外兩種字體情況（無頭 Chrome）**：
  - 預定的字體沒有、清單裡也沒有任何已安裝的字體：「這台電腦沒有預定的「Nowhere Sans TC」，現在改用系統預設字體顯示。」
  - 字體檔放在頁面旁邊的 `fonts/`、用 `@font-face` 以相對路徑載入（family 名稱 `Brand Serif`）：「這台電腦有預定的「Brand Serif」「PingFang TC」，現在看到的就是。」把檔案路徑改成不存在的檔案再開一次，同一格變成「這台電腦沒有預定的「Brand Serif」，現在改用「Songti TC」顯示。」，所以判斷確實跟著載入的檔案走。測試用的字體檔是暫存的，測完已刪除。
- **範本的示範和字體計畫一致**：三個候選的字體清單改成 `system-ui` 在前、中文字體在後，字型那一列改寫成「中文用 PingFang TC，英文與數字用各平台的系統字」。改完重新掃描 0 個候選，三個候選的說明都是「這台電腦有預定的…，現在看到的就是。」，截圖看過數字欄仍然對齊。
- `proposal.md` 的修改清單補上實際改過的檔案。

仍然沒有驗證到的不變：`build`、`fix`、`review` 裡的字體規則沒有演練；規格的範例數值（Songti TC 加 PingFang TC 的計畫、2% 單一色相）沒有出現在演練裡。

## code review 之後補上的（2026-12-08）

`/spectra-review` 只看得到今天還沒 commit 的修改（主要實作在 `9d73e4b`，不在它的比較範圍內），找到兩個問題，都已修：

- **左邊界的修法會漏掉開頭很窄的字。** 只取「密集的文字」當起點時，數字「1」的那一豎（每列只有兩條邊、離下一個字超過 8pt）不算文字，左邊界會跳到第二個字。改成：左邊界從文字起算，再把「只出現在這一行自己的列裡」的邊加回來；形狀的側邊會延伸到這一行的上下，所以不會被算進去。新增測試「a figure that starts with a narrow 1 keeps the 1 as its left edge」。`node --test uiux-director/scripts/test_reference_measure.test.mjs` 現在是 20 通過、0 失敗；演練截圖的左邊界回到 24pt ×14、27pt ×1、171pt ×1。
- **`system-ui` 放最前面時，頁面查不出它自己顯示了中文。** 在這台 Mac 的 Chrome，放在最前面的泛用字體族（`system-ui`、`serif`、`fangsong`、`cursive`、`ui-serif`、`ui-rounded`、`monospace`）都不會顯示中文，中文會落到後面有名字的字體；Windows 沒有測。頁面的 script 現在會比較「整份清單」和「拿掉最前面泛用字體族的清單」顯示同一句中文的量測結果，不同時寫出「字體清單最前面的 system-ui 在這台電腦會直接顯示中文，排在後面的中文字體沒有用到」。這條路徑在 Mac 上沒辦法自然發生，所以用測試用的頁面複本驗證：把一個有名字的明體當成泛用字體族放在最前面，頁面寫出了這一句；範本原樣則三個候選都寫「這台電腦有預定的…，現在看到的就是。」。Windows 上實際會不會發生，沒有驗證。
- `proposal.md` 的修改清單去掉重複的五項。
