# 驗證紀錄：reduce-uiux-director-reading-load

日期：2026-12-08

## 檔案層級檢查（任務 5.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 51 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 14 通過、0 失敗（驗證後加了兩項：不能執行腳本時的讀法、`handoff` 讀哪些文件） |
| `node --test uiux-director/scripts/test_reading_list.test.mjs` | 25 通過、0 失敗（演練後加了一項：輸出會給下一個模式要用的 `--after`；審查後加了一項：整份檔案裡已印過的部分不重印） |
| `node uiux-director/scripts/reading-list.mjs --check` | 每一項都指到存在的段落、每個清單在上限內、每個段落都有被列到 |
| `uiux-director/SKILL.md` | 222 行（上限 230）、42,612 字元（上限 42,908）；description 逐字不變 |
| `spectra validate reduce-uiux-director-reading-load` | valid；`spectra analyze` 0 則發現 |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| V1–V14、MO1–MO10、C1–C9 編號 | 沒有變動（一致性測試檢查） |
| 參考檔的規則文字 | `project-memory.md` 加了兩句（狀態檢查回報紀錄長度、skill 自己的參考檔照清單讀）；演練後 `roles.md` › The Team Section 補上標題是 `## Team`；沒有段落被改寫、搬動或拆分 |

在 scratch 副本上確認測試會擋住兩種情況：

- 在 `roles.md` 多加一個 `##` 段落、不放進清單：`--check` 回報 `roles.md › A Rule Added Later is named by no list and no case`，結束碼 1。
- 把 `build` 的 Limit 改成 1,000：`--check` 回報 `build holds 82,048 characters; its limit is 1,000`，一致性測試那一項失敗。

## 每個清單讀多少（`reading-list.mjs --sizes`，實測）

| 清單 | 段落數 | 字元數 | 這些段落所屬檔案整份的字元數 | 上限 |
| --- | --- | --- | --- | --- |
| `Every Mode` | 10 | 22,006 | 58,900 | 24,000 |
| `discover` | 13 | 36,422 | 72,161 | 40,000 |
| `direction` | 49 | 119,190 | 204,252 | 128,000 |
| `map` | 13 | 28,344 | 65,652 | 31,000 |
| `build` | 28 | 82,048 | 161,620 | 90,000 |
| `review` | 26 | 69,703 | 208,472 | 78,000 |
| `fix` | 25 | 62,539 | 166,336 | 70,000 |
| `feature-change` | 13 | 31,950 | 73,132 | 36,000 |
| `designer-check` | 11 | 34,322 | 71,217 | 38,000 |
| `handoff` | 12 | 27,992 | 58,900 | 31,000 |
| `question` | 3 | 4,702 | 37,636 | 6,000 |
| `route` | 7 | 26,756 | 60,236 | 30,000 |
| `first-touch` | 2 | 5,670 | 14,398 | 7,000 |
| `enable` | 2 | 5,244 | 14,398 | 7,000 |

七個模式與 `direction`、`map` 的數字已包含 `Every Mode` 的 22,006 字元。同一個 session 進入第二個模式時加 `--after`，共用的段落不會再印：`fix --after build` 只印 7 個段落、約 12,800 字元。

## 和修改前的比較

| 項目 | 字元數 | 來源 |
| --- | --- | --- |
| 演練 B（2026-12-08，修改前）一個 `build` 讀的 `uiux-director` 檔案：`SKILL.md` 加 10 份參考檔 | 197,705 | 當時依 agent 的讀檔紀錄實測 |
| 演練 E（修改後）同一個請求讀的 `uiux-director`：`SKILL.md`、`build` 清單的輸出、四次「遇到才讀」的段落 | 145,698 | 依 agent 的指令紀錄，由主 session 重跑同樣的指令計算 |
| 只算 `SKILL.md` 加 `build` 清單的段落（沒有遇到任何額外情況時的下限） | 124,660 | `--sizes` 與檔案大小 |
| 同一批參考檔今天整份讀，加 `SKILL.md` | 218,464 | 依目前檔案大小計算；修改前沒有以這個版本實際演練過 |

同一個請求實際少讀 52,007 字元（少 26%）。先前寫的「少 43%」是下限 124,660 對整份讀 218,464 的比較，沒有算進這個請求遇到的額外情況，也沒有算腳本輸出的說明與情況清單（`build` 的輸出是 87,052 字元，其中段落原文 82,048）；回報時以實測的 26% 為準。

搭配的 `anti-ai-style` 與 `ds-governance` 不在這次範圍，演練 E 一樣讀了 41,748 字元。連同它們，一個 `build` 讀進來的 skill 文字是 187,446（修改前 239,453，少 22%）。

## 全新 agent 的演練（任務 5.2，演練 E）

### 怎麼跑

- 起點與演練 B 相同：`watchlist-app` 專案副本（commit `0d8385b`，已有方向、慣例與體驗地圖），暫存 HOME 裡裝了這次修改後的 `uiux-director` 與三個搭配 skill 的快照。agent 不能執行安裝程式，不能寫入真正的 home 或 cm-skills repo。
- 三個請求，同一個 session：（1）和演練 B 相同的 `build` 請求；（2）工程師說明一項 API 限制；（3）新來的工程師要求簡報。
- agent 把每一次讀檔與指令寫進 `drill/read-log.md`。主 session 沒有只看 agent 的回報：重跑紀錄裡的每個 `reading-list.mjs` 指令計算字元數，讀三份回覆、`product-design/` 的 diff、`index.html` 的 diff，並看了三張截圖（首頁、清單、空狀態）。

### 讀了多少

| 請求 | 讀的 `uiux-director` 內容 | 字元數 |
| --- | --- | --- |
| 1 `build` | `SKILL.md` 整份 | 42,548 |
| | `reading-list.mjs build` 的輸出 | 87,052 |
| | 情況「做的是已登記的功能」的段落 | 4,451 |
| | 情況「要改 token」的段落 | 2,162 |
| | 情況「這個畫面要動效」的段落 | 7,352 |
| | 情況「要寫 Team 列」的段落 | 2,133 |
| | 小計 | 145,698 |
| 2 工程師說明限制 | 沒有再讀任何 skill 檔案 | 0 |
| 3 `handoff` | `reading-list.mjs handoff` 的輸出（沒有加 `--after build`） | 30,750 |
| | `route --after handoff` 的輸出（要指名下一步用哪個 skill） | 20,993 |
| | `assets/HANDOFF.template.md` | 4,388 |

- agent 整個 session 沒有直接打開 `uiux-director/references/` 底下任何一份檔案，段落都從腳本的輸出來。
- 請求 3 多讀了約 22,000 字元：`handoff` 沒有加 `--after build`，`Every Mode` 的段落又印了一次（加了是 8,674）。原因是提醒只寫在 `reading-list.md` 的開頭，而那一段從來不會被印出來。已修正，見下面。

### 結果有沒有照規則做

| 要確認的事 | 結果 | 依據 |
| --- | --- | --- |
| 照清單讀，品質沒有掉 | 沒被提醒就照專案的慣例做：入口「看紀錄」放在標題列操作的左邊（LAY-1、WORD-1）、「關閉」（WORD-2）、面板填到標題列下方（COMP-1）、空狀態一句話加「新增紀錄」（STATE-2） | `index.html` 的 diff、三張截圖 |
| 回覆說出用了哪一條慣例 | 有（WORD-1） | `drill/reply-e1.md` |
| 角色在結果之後才問，問完才提「一次看完」 | 有；待確認 24 項 | `drill/reply-e1.md` |
| 紀錄寫得短 | 兩筆新紀錄 319 與 187 字元；另外記了 5 條 `unconfirmed` 慣例 | `product-design/DECISION_LOG.md`、`DESIGN_CONVENTIONS.md` 的 diff |
| 工程師陳述的限制 | 不進任何模式；`EXPERIENCE_MAP.md` 記為 `confirmed (engineering)`、Team 加上 Ray、另開一個給 PM 的待確認問題 | `drill/reply-e2.md`、文件 diff |
| 新工程師要簡報 | 進 `handoff`；簡報寫在回覆、頁面寫到 `product-design/handoffs/2026-12-08-engineer.md`（5,496 字元）；問這一頁對不對，確認前沒有把新成員寫進 Team；指名下一步用 `production-data-integration` | `drill/reply-e3.md`、該頁面 |
| 狀態腳本回報紀錄長度 | 演練後主 session 在專案副本上執行 `status`：`newest 10 entries: average 491 characters, 5 over 400`（偏長的是先前演練留下的舊紀錄）；`due` 沒有因此多出項目 | 指令輸出 |

### 演練找到的問題

範圍內，已修正：

| 問題 | 修正 |
| --- | --- |
| 同一個 session 的第二個模式沒有被提醒加 `--after`，共用段落重讀一次 | 腳本每次輸出都加一行，直接給下一個模式要用的 `--after` 值；`SKILL.md` 的載入規則補一句；`test_reading_list.test.mjs` 新增一項測試 |
| `Every Mode` 的情況「指示檔區塊不見、過期或被問到」在專案已記錄 `Instruction block: declined` 時也會被判定成立 | 改成「要寫入或更新區塊，或對方問到」；已拒絕的專案缺少區塊時不成立 |
| `roles.md` › The Team Section 沒寫這一段的標題 | 補上標題是 `## Team` |
| 腳本輸出「1 reference files」 | 單數時印 `1 reference file` |

範圍外，留作後續（這次沒有改）：

- 搭配 skill 要讀多少沒有規定：agent 整份讀了 `anti-ai-style` 的三份檔案與 `ds-governance` 的 `SKILL.md`，共 41,748 字元。這是 `SKILL.md`（42,612）之外最大的固定成本。
- 指名下一步用哪個 skill 要載入整份 `route` 清單（約 21,000 字元），只為了說出一個 skill 的名字。
- Offers 的第 6 列與第 4 列：角色問題已經用掉「一個問題」時，誰先誰後沒有寫明；第 1 到 5 列可以對哪些角色提也沒有寫明。
- 陳述事實（沒有模式）時要不要加一筆紀錄、自己報上角色的人要不要先有 Team 列，規則沒有寫明。
- 先前的紀錄變成慣例之後，編號要不要重排。
- 回覆「結果」最多三句，在同時有角色問題與提議時偏緊。
- V14「說明並提議」在回覆格式裡沒有對應的位置。
- 第二個底部面板沿用 `alert-*` 的 class 名稱。
- `handoff` 在對方確認之前不留紀錄。

不需要改：截圖放在 `drill/` 是演練的限制，不是 skill 的規則。

### 沒有驗證到

- 動效只看了暫停在 0%、50%、100% 的畫面，沒有看實際播放。
- 只用無頭的桌面版 Chrome；手機寬度以 390px 的 iframe 模擬，沒有在 Safari、Firefox 或實機上看。
- 修正後的 `--after` 提醒沒有再找全新 agent 重跑一次，只有測試與主 session 的指令輸出確認那一行會出現。
- `discover`、`review`、`fix`、`feature-change`、`designer-check` 五個模式沒有以全新 agent 演練，只有 `--check` 與 `--sizes` 確認清單完整且在上限內。
- 沒有 Node 時「照清單讀段落」的做法沒有演練。

## 驗證與審查（`/spectra-verify`、`/spectra-review`）之後的修正

兩者都是在演練的修正之後、重裝之前跑的。驗證回報 1 項必須處理（任務 5.3 還沒做，也就是下面的重裝）與 5 項警告；審查只涵蓋演練後尚未 commit 的修改（主要實作已在 `93dfd9d`，沒有再審一次），回報 1 項建議。

| 來源 | 發現 | 處理 |
| --- | --- | --- |
| 審查 | `--after` 只會略過「整段都印過」的段落。後面的清單列的是整份檔案時，裡面已印過的段落會再印一次：`review --after fix` 印 31,084 字元，其中 10,673 是重複 | 腳本改成把已印過的部分換成一行 `(already printed: <檔名> › <標題>)`，並列在「已印過」那一行；`review --after fix` 現在是 20,768 字元。單獨跑任何一個清單的大小不變。新增測試 |
| 驗證 | design.md 的目標寫「一個 `build` 請求讀的字元數降到 90,000 以下」，演練實際從參考檔讀了 103,150 | design.md 改成量的是清單本身（82,048），並寫上實測的 103,150 |
| 驗證 | `roles.md` 補的那一句和 design.md 的「不改寫參考檔」不一致 | design.md 註明三句補充是例外 |
| 驗證 | design.md 寫的 `collect(lists, …)` 與實作不同，也沒有列 `--check` | design.md 照實作更新 |
| 驗證 | 情境「The host cannot run the script」與「A handoff reads the latest review and designer check」沒有測試 | 一致性測試各加一項，檢查兩處文字都在、互相一致 |
| 驗證（建議） | 規格檔的修改需求中間夾了兩條分隔線 | 已刪除 |
| 驗證（建議） | `map`、`route`、`first-touch`、`enable` 沒有「遇到才讀」的表，分不出是刻意還是忘了 | 各加一行 `No cases of its own.` |

修正後重跑：六個測試檔 188 通過、0 失敗；`reading-list.mjs --check` 通過；`spectra validate` valid、`spectra analyze` 0 則發現。修正後沒有再跑一次 `/spectra-verify` 與 `/spectra-review`。

## 重裝（任務 5.3）

- `node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --force`，再對 `--agent cursor` 做一次。
- `diff -rq -x .DS_Store uiux-director ~/.claude/skills/uiux-director` 與 `~/.cursor/skills/uiux-director`：都是 0 行。
- 從安裝後的位置執行 `reading-list.mjs question`：印出 3 個段落、4,702 字元。
- Codex（`~/.agents/skills`）依先前的決定沒有動。
