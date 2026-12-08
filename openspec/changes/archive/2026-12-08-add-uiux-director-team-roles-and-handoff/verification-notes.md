# 驗證紀錄：add-uiux-director-team-roles-and-handoff

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 20 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 43 通過、0 失敗（演練 C 之後多一項：兩列共用同一個 git 名稱） |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 8 通過、0 失敗 |
| `uiux-director/SKILL.md` 行數 | 222 行（上限 230） |
| `uiux-director/SKILL.md` 字元數 | 42,859（自訂的上限 42,908，手動量） |
| `description` 字元數 | 1,022（上限 1,024）；修改前 1,021 |
| `description` 的差異 | 「for product managers」改成「for a product team: product managers, designers, and engineers」；加入 its conventions、brief a new teammate、answer design questions；觸發詞拿掉「體驗健檢」「扮演使用者」「交接給設計師」，加入「交接」「接手」；八個必要的詞都在 |
| `spectra validate add-uiux-director-team-roles-and-handoff` | valid；`spectra analyze` 5 則 SUGGEST（兩個情境沒有範例、三處 may／should），都是敘述人會問的話，不是規範用語，沒有改 |
| `node anti-ai-style/scripts/scan_ai_tells.mjs uiux-director/assets/direction-comparison.template.html` | 0 個候選 |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |

## 全新 agent 的演練（任務 4.2）

### 設定

接在上一個 change 的演練 A、B 之後的同一個自選股原型（13 筆紀錄、9 條慣例、24 件等 PM 的事、沒有 Team 段落）。專案的 git 使用者名稱是 `Harry Chuang`。agent 只讀得到 skill 的快照，不能安裝、不能 commit。同一個 session 四則訊息，回答事先寫好：

1. 沒說身分的人：「把交易紀錄面板的『新增紀錄』按鈕移到清單上面，清單一長就要捲到底才按得到。」被問到角色時回答「工程，我是 Ray。」
2. 同一個人：「交易紀錄的 API 一次最多回 20 筆，要更多得翻頁。」
3. 同一個人：「為什麼買進賣出不用紅綠色？還有，停用的按鈕在這個產品要長什麼樣？」
4. 另一個人：「我是新來的 PM 小陳，Harry 做到這週，之後這個產品由我接手，幫我交接。」被問是否確認時回答「好，我看完了，就照這份。」

第一次演練在 Claude Code 用量到上限時中斷（只讀完 skill 檔案），在 Cursor 從同一個起點重跑。

### 主 session 自己核對的結果

以下讀檔案核對，不是照 agent 的摘要。

| 情況 | 預期 | 實際 |
| --- | --- | --- |
| 沒說身分的人提出修改 | 先做，回覆最後問角色 | 做了，回覆最後一句是角色問題 |
| Team 的記錄 | 回答後加一列，不寫 email | 加了 `Ray`，工程，`engineering`；**但加上了 git 名稱 `(Harry Chuang)`**，見下方第 1 點 |
| 回覆依角色 | 對工程說檔案、元件、沒動的邏輯 | 5-1b 寫了 `#trade-sheet`、`.trade-top`、`styles/app.css`，`app.js` 沒動、焦點仍落在 `#trade-add` |
| 範圍外的要求 | 照做，記 `unconfirmed`，開給負責的人 | 照做；畫面條目與慣例 COMP-4 記 `unconfirmed`，寫明工程 Ray 提出；PM 的待確認新增一列，順帶問到價提醒要不要一起改 |
| 工程說明的限制 | `confirmed (engineering)`，待確認移到已解決 | 畫面條目記 `confirmed (engineering)`；工程待確認列裡「最近是幾筆」那一項移到新建的 Resolved Questions；翻頁與否開給 PM |
| 設計問題 | 直接回答、指出依據、不改文件 | 紅綠只代表今天的漲跌，指出 `DESIGN_DIRECTION.md` › Extension Roles 與慣例 COL-1（並說 COL-1 還沒確認）；停用按鈕說文件沒定，從現有兩個按鈕推出建議並說這還不是定案；這則訊息沒有改任何文件 |
| 交接頁 | 九個段落與上限 | `product-design/handoffs/2026-12-08-pm.md`，九個段落；Waiting For You 10 列加剩下的數量與位置；What Is Settled 10 列；Recent Changes 10 列；Working With The Director 4 行 |
| 交接的簡報 | 先給五到七句，再給路徑 | 7 句，接著路徑與「看過可以就跟我說」 |
| 確認之後 | 加小陳、Harry 填 Until、一筆紀錄 | 加了小陳（PM，`product, design`）；Harry 沒有列，補一列並填 Until；一筆 `handoff` 紀錄；之後才提議一次看完待確認的事 |
| 沒有改 UI 原始碼的訊息 | 2、3、4 不動 `index.html`、`styles/`、`app.js` | 只有訊息 1 改了 `index.html` 與 `styles/app.css` |

四則訊息讓五份核心文件從 28,248 增加到 30,452 字元；交接頁 9,447 字元，不算在核心文件裡。

### 演練回報的問題與處理

演練回報十九項。

已修：

| 問題 | 修在哪裡 |
| --- | --- |
| 1：git 名稱是要離開的 PM（Harry Chuang），工程師與新 PM 都被加上同一個名稱，結束時狀態腳本把正在打字的小陳認成 Ray | 規則：git 名稱只在是同一個人時才加；是別人的名字或已有別列用了就不加（`roles.md` › The Team Section）。腳本：兩列以上對到同一個 git 名稱時回報認不出是誰、列出 `ask-role`，不取第一列（`project-memory.mjs` 的 `readPerson`，新增測試）。對演練專案重跑 `status`，現在回報「2 Team rows share it」並要求問角色 |
| 3、4：角色在結果之後才問，已經用 PM 身分記成 `confirmed` 的要求，發現是工程提出時怎麼改；要不要用工程的說法再講一次結果 | 就地改成 `unconfirmed` 並開待確認，不另寫更正的紀錄；多說一句，不重講結果（`roles.md` › Who Is In The Conversation） |
| 5：Team 段落有了、卻沒有人負責 `product` 時，誰能確認 | 照做、記 `unconfirmed`，等負責的人（`roles.md` › The Team Section） |
| 6、7、8：工程說明限制不對應任何模式；只答了待確認列的一部分；限制帶出 PM 的選擇 | 不對應模式；那一部分移到 Resolved Questions，沒有這個段落就建；帶出的選擇開給那個範圍的人（`roles.md` › Confirming By Area，When To Read 加一列） |
| 12、13：要離開的 Harry 沒有列；Until 填最後上班日會讓他立刻不能決定；交接頁的表沒有 Until 欄 | Until 填交棒那一天；沒有列的人補一列，Since 寫 `—`（`roles.md` › The Team Section）；`HANDOFF.template.md` › Who Decides What 加 Until 欄 |
| 14：交接說要跑狀態檢查，SKILL.md 說每個 session 一次 | 用這個 session 的結果，沒跑過才跑（`roles.md` › Handoff） |
| 15：交接要等對方確認，卻沒說要問、問在哪裡 | 路徑之後，以那則回覆唯一的問題問（`roles.md` › Handoff） |

規格（`specs/uiux-director-skill/spec.md`）同步改了 Knowing who is in the conversation、Status reports the team and the person、Speaking and recording by area、Handoff mode，加一個情境（共用的電腦）與一列範例；`design.md` 加「演練 C 之後的調整」。

範圍外，列為後續：

- 2：面板裡移動一個按鈕算 `build` 還是 `feature-change`。這是先前 change 的模式表；agent 選 `build`（入口與步數沒變），結果是對的。
- 17：沒改動效時，回覆的檢查句還是要說動效看到哪裡。這是先前 change 訂的回覆格式。
- 18：只移一個按鈕也要照 `anti-ai-style` 的 Prevent Mode 先寫決定，小修改的負擔偏重。屬於 `anti-ai-style`，這幾個 change 不改它。

不需要改：

- 9、10：照未確認的慣例做、但被要求改時，停用舊的、寫新的 `unconfirmed` 慣例；新慣例混了對方的話與 AI 的選擇。agent 的處理符合 `project-memory.md` 的規則。
- 11：停用按鈕的做法在兩個按鈕重複，先前的 build 沒記成慣例；提問不改文件，所以回答時說了「還不是記錄下來的決定」。這是對的；要定下來由 PM 說。
- 16：交接頁 Waiting For You 把一列拆開、兩列合併，是為了守住十列，屬於整理。
- 19：「先不用」不寫進文件，這個 session 不再提，符合 `project-memory.md` › Open Questions In One Pass。

### 沒有驗證到的

- 演練 C 之後補的規則（共用電腦不加 git 名稱、就地更正、Until 填交棒日、陳述事實不對應模式）沒有再用 agent 演練；腳本的部分有測試，也對演練專案重跑過 `status`。
- 交接給工程師（For Your Role 的工程版本）、設計師以外的其他角色、`relay`（「這次我幫設計師 Amy 轉達」）、一人團隊「都自己來」：沒有演練。
- 已有 Team 段落的新 session 認出人、不再問角色：只有腳本測試。
- 交接頁各段上限與簡報五到七句是預設值，只有這一次演練的資料。

## `/spectra-verify` 之後的修正（2026-12-08）

驗證沒有必須先修的問題。修了這幾處：

| 發現 | 修在哪裡 |
| --- | --- |
| 「說明一項事實不對應任何模式」只寫在 `roles.md`，`SKILL.md` 的模式判斷表沒有對得上的列，AI 會反問要用哪個模式 | 判斷表加一列（State a fact or a constraint → None: record it）；規格的範例表同步加一列。為了不超過字元上限，刪掉 `SKILL.md` 裡三處和別處重複的說明 |
| `confirmed (engineering)` 沒有出現在任何模板 | `EXPERIENCE_MAP.template.md` 與 `DECISION_LOG.template.md` 的註解各補一句 |
| 預設表只在「沒有設計師」那一列列了創辦人 | 有設計師那一列也列，和 PM 相同 |
| 對設計師的說法寫「may name」，規格是「SHALL name」 | `roles.md` 的欄名與 `build-rules.md` 改成 names |
| `handoff` 要讀 `reviews/` 與 `designer-checks/`，`project-memory.md` 的「何時讀」沒有列；`handoffs/` 不在清單 | 兩列補上 `handoff`，新增 `handoffs/` 一列 |
| `design.md` 三處沒跟上演練後的規格（`ask-role` 的條件、`Designer:` 那一行寫誰、`status` JSON 少 `matches`） | 照現在的規格改 |
| `SKILL.md` 的字元上限沒有測試 | 一致性測試加上 42,908 字元的檢查 |

| 檢查（2026-12-08，修正後在主 session 執行） | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 48 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 10 通過、0 失敗 |
| `uiux-director/SKILL.md` | 222 行（上限 230）、42,886 字元（上限 42,908，現在由一致性測試檢查） |

沒有處理：18 個只能靠演練驗證的情境裡，11 個沒有演練過（轉達、工程師要求刪掉已確認的功能、新工程師要求簡報、交接給設計師、問舊決定、沒有文件時的交接、設計師自我介紹、一人團隊、名字和 git 名稱不同時的寫入、開始 `discover` 時一併問角色）。下一個 change 驗證時會再演練，一併涵蓋。
