# 驗證紀錄：add-uiux-director-project-memory

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 20 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 32 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 8 通過、0 失敗 |
| `uiux-director/SKILL.md` 行數 | 220 行（上限 230） |
| `uiux-director/SKILL.md` 字元數 | 42,907（自訂的上限 42,908；一致性測試不檢查這一項，是手動量的） |
| `description` 字元數 | 1,021（上限 1,024），和修改前逐字相同 |
| `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` | 0 個候選 |
| `spectra validate add-uiux-director-project-memory` | valid；`spectra analyze` 0 則發現 |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| V1–V14、MO1–MO10、C1–C9 編號 | 沒有變動 |

對 2026-12-04 build 演練留下的舊格式紀錄（條列寫法、沒有慣例文件）跑 `status`：

```
core documents: 17,136 characters
  PRODUCT_BRIEF.md              548
  DESIGN_DIRECTION.md         7,693
  DESIGN_CONVENTIONS.md     missing
  EXPERIENCE_MAP.md           2,085
  DECISION_LOG.md             6,810
decision log (bullets): 8 entries (limit 30), 12 open questions (pm 11, engineering 1), 0 resolved (limit 20)
conventions: no DESIGN_CONVENTIONS.md yet
waiting for the PM: 11 (11 open questions, 0 unconfirmed conventions; one pass is offered at 8)
freshness: 0 commits outside product-design/ since it last changed (2026-12-04)
instruction block: AGENTS.md no-file; CLAUDE.md no-file
due:
  - confirm-open-questions: offer to go through what waits for the PM in one pass
```

8 筆紀錄與 12 列待確認和人工數的一致；舊格式不用先轉換就能數。

## 全新 agent 的演練（任務 4.2）

### 設定

測試專案是同一個自選股原型，接在 2026-12-04 的演練之後：有已確認的設計方向與四條設計原則、四個畫面、Feature Registry 有兩列 `planned`（到價提醒、交易紀錄）、沒有慣例文件。agent 只讀得到 skill 的快照，不能執行安裝程式，也不能寫入真正的 home 或 cm-skills repo。PM 的回答事先寫好。

- 演練 A（一個 session，三個要求）：(1) 「把到價提醒做出來……以後按鈕的字都用動詞開頭」；(2) 「沒有提醒時那段說明太長，一句話就好」；(3) 「這個面板的標題改成『我的提醒』」。
- 演練 B（新的 session，一個要求）：「幫我把『交易紀錄』做出來：列出我最近的買賣，沒有紀錄的時候也要有畫面，可以新增一筆。」沒有提到任何規則。演練 B 用的快照已包含演練 A 之後修的規則。

### 主 session 自己核對的結果

以下都是讀檔案與截圖核對的，不是照 agent 的摘要。

| 情況 | 預期 | 實際 |
| --- | --- | --- |
| PM 說了一條規則（A-1） | 記成 `confirmed` 的慣例，回覆有一句話 | `WORD-1` `confirmed`，回覆有那一句 |
| 會再遇到的糾正（A-2） | 記成 `unconfirmed` 的慣例，回覆說「只限這一頁的話跟我說」 | `STATE-1` 停用、`STATE-2` `unconfirmed`，回覆有那一句 |
| 只限一頁的修改（A-3） | 只改那一頁，不記成慣例 | 標題改了，沒有新增慣例 |
| AI 在第二個畫面重複的選擇（A-1） | 記成 `unconfirmed` 的慣例，不另外說 | `LAY-1`、`WORD-2`、`COMP-1`、`STATE-1` 四條 |
| 新 session 做新畫面（B） | 沒被提醒就照慣例做 | 入口加在最左邊（`LAY-1`）、按鈕動詞開頭（`WORD-1`：「看紀錄」「新增紀錄」「儲存紀錄」）、關閉按鈕寫「關閉」（`WORD-2`）、面板撐到標題列下方（`COMP-1`）、空狀態只寫一句加一個按鈕（`STATE-2`）；主 session 看了清單、空狀態、表單三張截圖 |
| 回覆點名慣例（B） | 描述到那個選擇的句子裡寫編號 | 寫了 `WORD-1` 與 `STATE-2` |
| 照慣例做的選擇不再開待確認（B） | 沒有為它們新增 Open Question | 新增的三列是這次畫面自己的五項、一個和原則 3 有關的問題、工程要補的資料；沒有一列在問慣例已經回答的事 |
| 一次看完的提議 | 等 PM 的事達到八件時提出 | 演練 A 出現一次；**演練 B 沒有出現**（見下方第 3 點，已修） |

### 量到的數字

| 項目 | 舊規則 | 演練 A | 演練 B |
| --- | --- | --- | --- |
| 一筆決策紀錄的字元數 | 六筆平均 667 | 690、286、187（平均 388） | 402 |
| 一個請求共用的待確認列 | 沒有這條規則 | 636 | 213 |
| 「把已規劃的功能做出來」讓 `DECISION_LOG.md` 增加 | 沒有量 | 沒有單獨量（三個請求共 2,636） | 1,052 |
| 等 PM 的事 | 11 | 18 | 24 |

演練 B 一個請求（一個新畫面、四個狀態）讓五份核心文件從 25,308 增加到 28,248 字元：`DECISION_LOG.md` 1,052、`EXPERIENCE_MAP.md` 1,006、`DESIGN_CONVENTIONS.md` 613、`DESIGN_DIRECTION.md` 269。

同一次演練，agent 動手前讀的 skill 檔案是 15 份、239,453 字元（`uiux-director` 自己的 11 份是 197,705）。專案的設計文件只佔它讀進去內容的一成多。

### 演練回報的問題與處理

演練 A 回報十項，演練 B 回報二十四項。

已修（都在這個 change 的範圍內）：

| 問題 | 修在哪裡 |
| --- | --- |
| A：存不進去的「儲存」算不算缺資料的控制項 | `build-rules.md` › A Control That Needs Missing Data 第 3 項 |
| A：Stops 說不改寫，另一處說改寫那一列 | 慣例的句子不改寫，停用舊的、新增一條；`project-memory.md` › When One Is Written |
| A：還沒確認的慣例又開了一列待確認 | 不開列，由 Confirmation 欄記；狀態腳本把它算進等 PM 的事 |
| A：已經照舊做法做的畫面怎麼辦 | 不改，開一列問，回覆那一句最後寫幾個 |
| A：一次看完的提議算不算那則回覆的問題 | 算 |
| A：`no-file` 的區塊狀態沒寫怎麼處理 | `project-memory.md` › The Status Check |
| A：搭配 skill 要求先寫的決定、token 數量寫進了紀錄 | 寫進文件，不寫進回覆與紀錄 |
| B-1：決定細節的原則該寫在紀錄還是畫面條目，兩處說法不同 | 寫在畫面條目；`build-rules.md` › The Reply |
| B-2：少了搭配 skill 的那一句放哪裡，兩處說法不同 | 帶安裝指令的那一句放回覆最後；`build-rules.md` › The Reply |
| B-3：`due` 說要提議一次看完，Offers 的順序卻讓「建議健檢」排在前面 | 一次看完排在設計師確認、第一次健檢、起草原則之前；到期與否在寫回覆時判斷；`proactive-use.md` › Offers |
| B-4：已規劃功能登記的入口用字（「紀錄」）和後來確認的慣例（動詞開頭）衝突，兩個 session 做法不同 | 紀錄沒寫是 PM 選的字，就照已確認的慣例，並在結果裡說；`project-memory.md` › Deciding With Conventions |
| B-5：動效、沿用元件算不算慣例；同一個畫面上第三次出現算不算「第二個畫面」 | 動效有動效表、元件本身就是紀錄，都不算；「第二個畫面或第二個同類元素」 |
| B-6：同一個主題已經是別列裡的一個子句 | 改那個子句，新的一列不重複寫 |
| B-19：慣例編號和原則各「最多兩個」是不是合計 | 合計兩個 |
| B：紀錄仍有 402 字元 | 指到文件與標題就好，不寫在那裡做了什麼、搬了什麼。這一條補上後沒有再量 |

範圍外，列為後續：

- 回覆「結果」三句的上限在兩次演練都很緊（要放做了什麼、在哪看、改了的入口用字、範例資料、重數的步數）。這是先前 change 訂的回覆格式。
- V14、MO10 不適用時「提議補上」沒有列在 `proactive-use.md` › Offers，是否每個 session 都說一次也沒寫（A-6、B-14）。
- `build` 用範例資料時要不要做「讀不到」的錯誤畫面（B-8）。
- 沿用以別的功能命名的 class 與 token（`.alert-*` 用在交易紀錄）時要不要改名，屬於 `ds-governance`（B-10）。
- `build` 要做哪幾項尋路檢查（B-12）；提議是問句時排在工程那一句之前（B-20）。
- 一個請求要先讀約 24 萬字元的 skill 檔案（B-22）。這是固定成本，和專案紀錄多寡無關，值得另開一個 change 處理。
- 少了搭配 skill 時要列出這次用不到的那幾個（B-23）；自訂安裝路徑時指令裡的 `--agent` 寫什麼（B-16）。

不需要改：

- A-9：PM 已規劃的功能和一條原則方向相反時，照做並把問題記下來，是對的。
- B-5 的整理成本（把搬到慣例的項目從舊條目移除、重新編號）：兩個地方寫同一件事的代價更高。
- B-7：有已記錄的方向時，`anti-ai-style` 要求先寫的八項決定就是 `DESIGN_DIRECTION.md`，不用再列一次。
- B-9、B-11、B-13、B-17、B-21：是 agent 的判斷或說明，規則沒有問題。回覆裡的慣例編號（`WORD-1`）是讓 PM 能指著說「這條不對」的代號，保留。
- A-10、B-15、B-16：演練的限制造成的（截圖要放在專案裡、搭配 skill 視為沒裝）。

### 沒有驗證到的

- 30 筆以上的搬移、十二條滿了的整理、三個例外之後的詢問、PM 同意之後的一次看完：只有腳本測試與規則，沒有 agent 實際跑過。兩次演練累積到 13 筆紀錄、9 條慣例。
- 演練 B 之後補的規則（提議的順序、入口用字、紀錄只留指標）沒有再用 agent 演練。
- 設計師確認變成 `confirmed (designer)` 的慣例、`review` 在沒有慣例文件時記下觀察到的做法、`fix` 修在共用層時記成慣例：沒有演練。
- 沒有 Node 時照「Without The Script」手動做的流程：沒有演練。
- 每類 12 條、30／20 筆、8 件這些上限是預設值，只有一個演練專案的數字，沒有長期專案的資料。
