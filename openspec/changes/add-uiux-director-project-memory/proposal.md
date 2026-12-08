## Why

使用者希望 uiux-director 成為「最了解這個專案的設計總監」：做過的設計決策累積起來，之後的畫面在排版、文字、顏色與字的用法上會愈來愈符合這個產品。現在的紀錄做不到這一點，而且會愈用愈慢，有三個原因：

- **細的決定沒有變成產品的規則。** 方向層級的決定（概念、原則、密度、顏色、字體、動效）有記錄也會被沿用，但做畫面時 PM 糾正的事（「標題太長」「按鈕用動詞開頭」）與 AI 自己選的事（空狀態怎麼寫、主要按鈕放哪）只留在 `DECISION_LOG.md` 的長段落與各畫面的條目裡。下一個畫面沒有地方可以查「這個產品都怎麼做」，同一件事會再選一次、再被糾正一次。
- **紀錄只會變長。** 演練專案（2026-12-04 的 build 演練）實測：6 筆 AI 寫的紀錄平均 667 字元（388 到 1,002），`DECISION_LOG.md` 在 4 個 build 請求後從 2,480 增加到 6,810 字元，Open Questions 累積到 12 列、沒有一列被解決。依這個速度估計（未實測），100 個請求後光這一份就超過 60,000 字元。
- **每次都全部讀。** `SKILL.md` 寫的是「In every mode, read the existing documents first」，沒有說哪些一定要讀、哪些有需要才讀，所以歷史紀錄、舊的 review 報告與設計師確認頁都可能在每次改畫面時被讀進來，佔用上下文也稀釋真正要遵守的決定。

另外，已啟用專案的指示檔區塊（`CLAUDE.md`／`AGENTS.md`）不會自己更新：skill 改版後，舊專案裡的區塊還是舊規則。這次要讓區塊提到新文件，所以一併處理。

## What Changes

- **新文件「設計慣例」**：`product-design/DESIGN_CONVENTIONS.md`，由新模板 `uiux-director/assets/DESIGN_CONVENTIONS.template.md` 建立。一列一條、一句話，分六類：排版、文字、顏色的用法、字的用法、元件與常用做法、狀態與回饋。每列有固定編號、出處（哪個畫面、誰說的）、確認狀態與日期。
- **從對話學**：PM（或設計師）說出一條會重複用到的規則，記成 `confirmed`；糾正了一個之後也會遇到的做法，記成 `unconfirmed` 並在回覆用一句話說「之後的畫面也會照這樣做」；AI 在第二個畫面做了同一種選擇，改記成一條慣例而不是每個畫面各記一次；接受畫面、設計師的答覆、review 修掉的跨畫面問題也會變成慣例。第一次 review 既有產品時，最多記下八條產品已經一致在做的事。
- **照慣例做**：做畫面時，這個畫面自己的已確認條目優先，其次是慣例，再來是設計原則。照慣例做的選擇不再逐畫面記錄。請求和已確認的慣例不同時照做，用一句話說它和哪一條不同、並問是這一頁的例外還是要改規則。
- **紀錄不會無限變長**：`DECISION_LOG.md` 每筆紀錄只寫改了什麼與為什麼、各一句，內容留在它所屬的文件。Entries 超過 30 列時，把最舊的原文搬到 `product-design/log/<YYYY>.md`、留下最新的 20 列；Resolved Questions 超過 20 列時留 10 列。搬的時候一個字都不改。Open Questions 由 PM 負責的達到八列時，提議一次看完。每類慣例最多 12 條，滿了要先合併、升級成方向或 token、或停用。
- **依需要讀**：每次改畫面只讀五份核心文件（brief、方向、慣例、體驗地圖、決策紀錄），這五份都有上限；歷史紀錄、review 報告、設計師確認頁、persona、兩個 HTML 頁面在該模式用到時才讀。
- **狀態腳本**：新增 `uiux-director/scripts/project-memory.mjs`。`status` 回報各文件大小、紀錄與待確認的列數、各類慣例的條數、文件多久沒更新（原本 SKILL.md 裡的兩個 git 指令）、指示檔區塊是否是最新的，以及現在該做什麼；`rotate` 做上面那個搬移。附測試。
- **指示檔區塊**：`uiux-director/assets/agent-pointer.snippet.md` 列出新文件，並要求沒有載入 skill 的 agent 也照慣例做、把新的規則記進去。專案裡的區塊和目前的不一樣時，每個 session 第一次執行模式時換成新的，用一句話告知。
- **一致性測試**：新增 `uiux-director/scripts/test_skill_consistency.test.mjs`，把目前每次手動做的檢查（連結、`SKILL.md` 行數與 description 字元數與必要的詞、V1–V14 與 MO1–MO10、模板的必要段落）變成 repo 裡可以重跑的測試。
- **SKILL.md 不變長**：三段步驟搬到參考檔，標題與摘要留在原處：Document Language 的六個步驟搬到新的 `uiux-director/references/project-memory.md`，The Designer 的四個步驟搬到 `uiux-director/references/designer-check.md`，Build 步驟 5 各情況的建議內容搬到 `uiux-director/references/build-rules.md`。文件表多一列，新增「從對話學」與「依需要讀」的規則。

## Non-Goals (optional)

- 不做角色區分與交接（PM、設計師、工程師）：這是下一個 change。這次的規則仍寫「PM」，對設計師沿用既有的 `confirmed (designer)`。
- 不做「什麼時候用哪個 skill」的調度：這是第三個 change。這次只在慣例可以由 token 或共用元件承接時提醒一句。
- 不把既有專案的舊紀錄自動改寫成慣例。舊紀錄原文保留；慣例從之後的對話累積，或由 `review` 觀察產生。
- 不用向量資料庫、摘要模型或任何外部服務。全部是目標專案裡的 Markdown 檔案與一支不連網的 Node 腳本。
- 不改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`。
- 不改 description（下一個 change 會連同定位一起改）、不改八項決策的名稱與編號、不重新編號 V1–V14 與 MO1–MO10。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 新增設計慣例文件與從對話學習的規則、照慣例決定的順序、決策紀錄的長度上限與搬移、依需要讀文件、狀態腳本；修改「Durable product-design documents」（四份文件變五份、讀取範圍）與「Agent instruction pointer」（區塊列出新文件、過期的區塊會被換新）。

## Impact

- Affected specs: `uiux-director-skill`（修改既有能力）
- Affected code:
  - New:
    - uiux-director/references/project-memory.md
    - uiux-director/assets/DESIGN_CONVENTIONS.template.md
    - uiux-director/scripts/project-memory.mjs
    - uiux-director/scripts/test_project_memory.test.mjs
    - uiux-director/scripts/test_skill_consistency.test.mjs
  - Modified:
    - uiux-director/SKILL.md
    - uiux-director/README.md
    - uiux-director/assets/DECISION_LOG.template.md
    - uiux-director/assets/agent-pointer.snippet.md
    - uiux-director/references/build-rules.md
    - uiux-director/references/proactive-use.md
    - uiux-director/references/design-principles.md
    - uiux-director/references/designer-check.md
    - uiux-director/references/experience-review.md
    - uiux-director/references/review-report-template.md
    - README.md
    - docs/skills-usage.md
  - Removed: (none)
