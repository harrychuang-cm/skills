## Context

uiux-director 在目標專案根目錄的指令檔裡維護一段管理區塊（`<!-- uiux-director:START -->` 到 `<!-- uiux-director:END -->`）。區塊有兩種：還沒有設計文件時的設定區塊（帶一行 `Status:`），以及有 `product-design/` 之後的完整區塊（帶版本行）。規則寫在 `uiux-director/references/proactive-use.md` 的 Writing The Block。

現況（已讀過原始檔確認）：

- 區塊只寫進已存在的 `AGENTS.md`、`CLAUDE.md`。兩個都不存在時先問使用者建哪一個；只有一個時寫進那一個，不處理另一個。
- 第一次碰到畫面工作的回答（`started`／`deferred`／`off`）在兩個檔案都不存在時不建立檔案，只說一句「這個答案不會被記住」。
- 寫入是 AI 照文件手動貼上。腳本 `uiux-director/scripts/project-memory.mjs` 只有 `refresh-block`，而且明確不建立檔案、不替沒有區塊的檔案加區塊。`status` 已經會回報兩個檔案各自的狀態（`no-file`、`no-block`、`setup`、`current`、`outdated`、`newer`、`broken`），但只有 `outdated` 會列為該做的事。

三個工具各讀哪個檔案（2026-12-16 查官方文件）：

| 工具 | 讀的檔案 | 備註 |
| --- | --- | --- |
| Codex | `AGENTS.md` | 檔名不在清單上的不讀，不讀 `CLAUDE.md` |
| Cursor | 根目錄與子資料夾的 `AGENTS.md`，以及 `.cursor/rules/*.mdc` | 文件沒有提到 `CLAUDE.md` |
| Claude Code | `CLAUDE.md` | 沒有 `CLAUDE.md` 時才改讀 `AGENTS.md`（需要 v2.1.277 以上）；兩個都有時只讀 `CLAUDE.md`。官方建議共用一份時在 `CLAUDE.md` 寫一行 `@AGENTS.md` |

限制：`uiux-director/SKILL.md` 目前 44,456 字元，`test_skill_consistency.test.mjs` 的上限是 44,500 字元與 230 行，幾乎沒有餘裕；規則要寫在參考文件，`SKILL.md` 那一段只能等長改寫。

## Goals / Non-Goals

**Goals:**

- skill 在專案開始使用後，不用問任何問題，`AGENTS.md` 與 `CLAUDE.md` 都讓對應的工具讀得到區塊。
- 寫入由腳本完成，可以重複執行，結果固定。
- 已經在使用、但只裝了一邊的專案，下一次使用時自動補齊。
- 使用者仍然可以拒絕，拒絕之後不再寫。

**Non-Goals:**

- 不改完整區塊與設定區塊的文字，不升區塊版本號。區塊內容已經要求「不用被要求就使用這個 skill」，這次只處理「區塊有沒有到每個工具手上」。
- 不寫 `.cursor/rules/`、`GEMINI.md`、`.github/copilot-instructions.md` 等其他工具的檔案。
- 不處理 monorepo 裡子資料夾的指令檔，只處理目標專案根目錄。
- 不替 skill 沒有被使用的專案寫任何東西；安裝 skill 本身不會動任何專案。
- 不替使用者 commit 新建立的檔案。

## Decisions

### 兩個指令檔都要有效，缺檔直接建立

開始使用後，`AGENTS.md` 與 `CLAUDE.md` 兩邊都要讓工具讀得到區塊，缺的檔案直接建立，不問「要建哪一個」。

「開始使用」指下列任一種：`product-design/DECISION_LOG.md` 已存在；第一次碰到畫面工作時選了健檢或定方向；使用者要求啟用。

理由：使用者明確要求自動寫入，而且團隊成員可能各用不同工具，只寫一邊等於另一邊的人永遠不會自動觸發。原本的問題還有一個副作用：使用者回「先不用」就永久記成拒絕，之後沒有任何工具會自動觸發。

替代方案：維持詢問，只把預設答案改成「兩個都建」。沒有採用，因為多一個問題正是使用者想拿掉的。

寫完用一句話告知（放在要求的成果之後）：寫了哪些檔案、要 commit 團隊其他人的 AI 才讀得到、不要的話說一聲就移除。沒有任何檔案被建立或第一次加上區塊時不說。

### CLAUDE.md 缺檔時只寫一行引用 AGENTS.md

`CLAUDE.md` 不存在時，建立成只有一行 `@AGENTS.md` 的檔案，不放區塊。`CLAUDE.md` 已存在時照舊放區塊；已存在、沒有區塊、而且已經有一行 `@AGENTS.md`（或 `@./AGENTS.md`）時不動它。

理由：Claude Code 在兩個檔案都存在時只讀 `CLAUDE.md`。如果專案原本只有 `AGENTS.md`（裡面有團隊其他指示），而我們建立一個只放區塊的 `CLAUDE.md`，Claude Code 會從「讀 `AGENTS.md`」變成「只讀新的 `CLAUDE.md`」，團隊原本的指示反而讀不到。一行引用可以避免這件事，也是官方文件建議的寫法，並且不會讓同一段區塊在 Claude Code 裡出現兩次。

替代方案一：只有 `AGENTS.md` 時不建 `CLAUDE.md`，靠 Claude Code 新版自動改讀 `AGENTS.md`。沒有採用，因為舊版與部分環境（文件提到 Bedrock、關閉遙測的工作階段）只讀 `CLAUDE.md`。
替代方案二：建立符號連結 `CLAUDE.md → AGENTS.md`。沒有採用，官方文件指出 Claude Code 的編輯工具不寫入連結，Windows 取出時可能變成純文字檔。

`AGENTS.md` 不存在時建立成只放區塊的檔案。這不會讓 Codex 或 Cursor 少讀任何東西，因為它們原本就不讀 `CLAUDE.md`。

兩個檔名指向同一個實體檔案（已有的符號連結）時當成一個檔案處理，只寫一次。

### 用 write-block 腳本寫入

在 `uiux-director/scripts/project-memory.mjs` 新增 `write-block` 指令，判斷與寫入都由它完成；參考文件只說什麼時候執行、帶什麼參數。

理由：要判斷的條件變多了（哪一種區塊、檔案在不在、有沒有引用、有沒有拒絕紀錄、狀態要不要保留），手動貼上容易漏。腳本可以測試，而且和既有的 `refresh-block` 共用讀區塊的函式 `readBlock`、`currentBlock` 與寫檔的 `writeAll`。

`refresh-block` 維持原樣（只換舊版完整區塊），兩個指令職責分開：`refresh-block` 不建檔，`write-block` 是唯一會建立指令檔的指令。

`status` 在沒有拒絕紀錄、而且有檔案缺檔、缺區塊、或有設計文件卻還是設定區塊時，把 `write-block` 列為該做的事。這讓已經在使用的專案在下一次執行任何模式時自動補齊，不需要另外的遷移步驟。

### off 與 deferred 不建立新檔案

第一次碰到畫面工作時回答「這個專案不用」（`off`）或「這次先直接做」（`deferred`），狀態只寫進已存在的檔案，不建立新檔案；兩個檔案都不存在時維持現在的做法，說一句答案不會被記住。

理由：這兩個回答的意思是「還沒有要用」，替一個說了不用的專案新增兩個檔案不合理。使用者的要求是「開始使用後」才自動寫入。

替代方案：`deferred` 也建檔，好讓答案被記住。沒有採用；這會讓只想先做完一個畫面的人多出兩個沒要求的檔案。

### 拒絕紀錄 Instruction block: declined 繼續有效

`DECISION_LOG.md` 檔頭有 `Instruction block: declined` 的專案，`write-block` 不寫任何東西，`status` 也不把它列為該做的事。使用者要求啟用時才移除這一行並寫入（`write-block --enable`）。

使用者在被告知之後說不要、或要求移除區塊時：移除兩個檔案裡的區塊，記下 `Instruction block: declined <日期>`；移除後變成空檔的 `AGENTS.md` 刪除，同時刪除只有一行 `@AGENTS.md` 的 `CLAUDE.md`。還沒有設計文件時沒有地方記拒絕，維持現在的做法：把區塊改成 `Status: off <日期>` 並留在檔案裡。

理由：之前回答過「先不用」的專案不應該因為升級 skill 就被自動寫入。

### Cursor 不另外寫 .cursor/rules

不建立 `.cursor/rules/uiux-director.mdc`。

理由：Cursor 的文件說明根目錄的 `AGENTS.md` 可以取代 `.cursor/rules`，同一份區塊已經讀得到；多寫一份會讓同一段內容載入兩次，也多一個要維護版本的檔案。

## Implementation Contract

**指令**

```
node project-memory.mjs write-block <project-root> [--status <not-started|started|deferred|off>] [--enable] [--date <YYYY-MM-DD>] [--dry-run] [--json]
```

- 不需要 `product-design/` 存在（其他指令仍然需要 `product-design/DECISION_LOG.md`）。
- 區塊種類：`product-design/DECISION_LOG.md` 存在時寫完整區塊（`assets/agent-pointer.snippet.md`），否則寫設定區塊（`assets/agent-pointer.setup.snippet.md`）。
- 設定區塊的 `Status:`：有 `--status` 時寫入新值（`not-started` 寫成 `Status: not started`，其餘寫成 `Status: <值> <日期>`，日期取 `--date`，沒給就是今天）；沒有 `--status` 時保留檔案裡已記錄的那一行；都沒有時是 `Status: not started`。寫完整區塊時 `--status` 不適用，輸出裡說明已忽略。
- 拒絕紀錄：`DECISION_LOG.md` 檔頭有 `Instruction block: declined` 而且沒有 `--enable` 時，不寫任何檔案，每個檔案回報 `declined`，結束碼 0。有 `--enable` 時移除那一行再寫入。
- `--status off` 或 `--status deferred`：不建立不存在的檔案。

**每個檔案的處理**

| 檔案狀態 | `AGENTS.md` | `CLAUDE.md` |
| --- | --- | --- |
| 不存在 | 建立，內容是區塊（`created`） | 建立，內容是一行 `@AGENTS.md`（`created-import`） |
| 存在、沒有區塊 | 空一行後附加區塊（`added`） | 有一行 `@AGENTS.md` 或 `@./AGENTS.md` 時不動（`imports-agents`）；否則空一行後附加區塊（`added`） |
| 設定區塊、舊版或同版完整區塊 | 兩個標記之間換成該寫的區塊；內容相同時不寫（`replaced`／`unchanged`） | 同左 |
| 版本比 skill 新的完整區塊 | 不動（`newer`） | 同左 |
| 標記不成對 | 不動（`broken`） | 同左 |
| 與 `AGENTS.md` 是同一個實體檔案 | — | 不另外處理（`same-file`） |

- 標記以外的內容一個位元組都不改。
- 連續執行兩次，第二次每個檔案都是 `unchanged`、`imports-agents` 或 `same-file`，沒有任何寫入。
- `--dry-run` 回報會做什麼，不寫入。`--json` 輸出 `{ form: "full" | "setup", status, entries: [{ file, action }] }`。
- 錯誤：`--status` 不是四個值之一、`--date` 不是 `YYYY-MM-DD`、專案根目錄不是資料夾時，結束碼 1 並說明原因。

**`status` 的改變**

- `CLAUDE.md` 那一筆多一個欄位 `importsAgents`（布林值）。
- 沒有拒絕紀錄，而且下列任一成立時，`due` 多一項 `write-block`：`AGENTS.md` 是 `no-file`、`no-block` 或 `setup`；`CLAUDE.md` 是 `no-file` 或 `setup`；`CLAUDE.md` 是 `no-block` 而且沒有引用 `AGENTS.md`。
- 該做的事的文字：執行 `write-block`，並在有檔案被建立或加上區塊時用一句話告知。

**skill 的行為（寫在參考文件）**

- 模式第一次執行時的狀態檢查列出 `write-block` 就執行它；`discover` 與 `review` 第一次建立 `product-design/` 之後也執行。
- 第一次碰到畫面工作的回答：健檢或定方向執行 `write-block --status started`；先直接做執行 `--status deferred`；不用執行 `--status off`。
- 啟用執行 `write-block --enable`。
- 不能提問的執行環境照樣寫入。
- 告知的那一句話只在輸出裡有 `created`、`created-import` 或 `added` 時說一次。

**驗收**

- `node --test uiux-director/scripts/*.test.mjs` 全數通過，包含這次新增的 `write-block` 與 `status` 測試。
- `node --test scripts/test_install_agent_skills.mjs` 全數通過。
- `node uiux-director/scripts/reading-list.mjs --check` 通過。
- `uiux-director/SKILL.md` 不超過 230 行與 44,500 字元。
- 在暫存資料夾對四種起始狀態各執行一次 `write-block`，結果符合上表（任務 4.2 的表）。

**範圍**

- 範圍內：`write-block` 指令、`status` 的新項目、相關參考文件與使用者文件、測試。
- 範圍外：區塊文字與版本號、`refresh-block` 的行為、其他工具的指令檔、子資料夾的指令檔、其他 skill。

## Risks / Trade-offs

- [專案刻意不放 `CLAUDE.md` 或 `AGENTS.md`，卻被建立了] → 建立時用一句話告知並說明可以移除；移除後記 `Instruction block: declined`，之後不再寫。
- [新建立的檔案沒有 commit，團隊其他人的 AI 讀不到] → 告知的那一句話寫明要 commit；`status` 每次都會檢查，檔案不見了會再補。
- [`CLAUDE.md` 只有一行引用，舊版 Claude Code 不支援 `@` 引用] → `@` 引用是 `CLAUDE.md` 既有的功能，不是新版才有；風險低。萬一不支援，結果等同現在沒有 `CLAUDE.md` 的狀態，不會更差。
- [已有 `CLAUDE.md` 的專案，Codex／Cursor 新建的 `AGENTS.md` 只有區塊，看不到 `CLAUDE.md` 裡的其他團隊指示] → 這些工具原本就讀不到 `CLAUDE.md`，沒有變差；把其他指示搬到 `AGENTS.md` 是團隊自己的決定，不在這次範圍。
- [三個工具讀檔的規則之後改變] → 規則集中在 `write-block` 一處與本文件的表，之後改一個地方。
- [`SKILL.md` 只剩 44 字元的餘裕] → 那一段等長改寫，細節放 `proactive-use.md`；`test_skill_consistency.test.mjs` 會擋住超過上限。

## Migration Plan

不需要手動遷移。已經在使用的專案下一次執行任何模式時，狀態檢查會列出 `write-block` 並補齊缺的檔案。要回復時，把 `uiux-director/` 還原到這次改動之前的版本；已經寫進專案的區塊與檔案可以留著（舊版 skill 看得懂），也可以手動移除。

## Open Questions

（無）
