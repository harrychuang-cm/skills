## Context

`scripts/install_agent_skills.mjs` 有兩種安裝方式：

- 一般安裝：把 `--skill` 點名的 skill 資料夾複製到 Claude Code、Codex、Cursor 的 skills 資料夾（使用者範圍或專案範圍）。目的地已存在而沒有 `--force` 就報錯。迴圈是一個一個複製，遇到已存在的才停，前面已經複製的會留著。
- `--record-usage`：只能用在專案範圍。它讀 `scripts/skill-dependencies.json`，把點名的 skill 連同 `required`、`support` 相依一起裝進專案，並寫 `docs/SKILL_USAGE.json` 與 `CLAUDE.md`、`AGENTS.md` 裡的紀錄區塊。

登記表目前有六個 skill 的相依關係。`uiux-director` 登記了 `anti-ai-style` 與 `ds-governance`（都是 `support`）。`storybook-product-prototype` 沒有登記，因為現有規格規定「不能只因為某個 skill 是下一階段的接手者就把它裝進來」。

實測（2026-12-03）：這台電腦的 `~/.claude/skills`、`~/.cursor/skills`、`~/.agents/skills` 都有 `uiux-director`、`anti-ai-style`、`storybook-product-prototype`，都沒有 `ds-governance`，另外有來自舊發佈版的 `design-system-governance`。登記表裡出現的 11 個 skill 名稱在 repo 裡都有對應的資料夾。

使用者的決定（2026-12-03）：安裝時帶上相依 skill，使用時缺少也要補裝；適用所有 skill，並提供 `--no-deps`；`figma-m3-variables` 維持有裝才用。

## Goals / Non-Goals

**Goals:**

- 只打 `--skill uiux-director` 就會把它需要的與搭配的 skill 裝好，其他有登記相依的 skill 也一樣。
- 不覆蓋使用者沒有點名的既有 skill。
- 這一版之後安裝的 `uiux-director` 缺少搭配的 skill 時（例如用 `--no-deps` 單獨安裝），下次使用時能自動補上，或至少得到一行可以照做的指令。更早的版本沒有這段檢查，要手動執行一次 `--missing-only` 或 `--force`（這一句在封存前檢查時修正，原本寫成舊版也會自動補上）。
- `--record-usage` 的交付內容與紀錄格式不變。

**Non-Goals:**

- 不從網路下載 skill，也不搜尋硬碟找 cm-skills。
- 不安裝、不檢查 `figma-m3-variables`（不在這個 repo）。
- 不移除或更新舊的 `design-system-governance`；只在兩個同時存在時提醒。
- 不替其他 skill 加上「使用時補裝」；這次只有 `uiux-director` 做。
- 不替其他 skill 新增 `companion` 登記；登記表其餘項目不動。
- 不改 `--skill` 遇到不存在名稱時的既有行為（一般安裝仍只裝找得到的）。
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype` 的內容。
- 不偵測被保留的 skill 是否比 repo 舊。

## Decisions

### 一般安裝預設帶上登記的相依 skill

`--skill` 是明確清單（不是 `all`）時，安裝腳本讀登記表，把點名的 skill 加上它們的 `required`、`support` 相依（一路往下）與 `companion`（見下一項）一起安裝。`--no-deps` 跳過這一步，只裝點名的 skill。`--skill all` 已經包含全部，不讀登記表。

理由：相依關係已經登記，卻只有 `--record-usage` 會用，README 只好寫「記得一併安裝」，而這句話會被略過。把預設改成帶上相依，比要求每個人記得多打名稱可靠。

登記表格式錯誤、相依的 skill 在 repo 裡不存在、相依形成循環時，在複製之前就報錯，錯誤訊息提到 `--no-deps` 可以略過。

考慮過的替代做法：維持預設不變、另外加 `--with-deps`。沒有採用，因為問題正是「沒有人會多打那個參數」。

### 被帶進來的 skill 已存在時保留原樣

相依與搭配的 skill 在目的地已經有資料夾時，不覆蓋也不報錯，輸出列為「已安裝，保留」。`--force` 只取代被點名的 skill。要更新被保留的 skill，就用 `--skill` 點名它並加 `--force`；輸出會印出這句提示。

理由：`--force` 是使用者同意取代他點名的東西。沒有點名的 skill 可能來自別的來源或被改過（這台電腦的 `storybook-product-prototype` 就是另外安裝的），不能因為它剛好是相依就被換掉。代價是被保留的 skill 可能比 repo 舊，而腳本不會指出來；使用者要自己比對。

### 複製之前先檢查所有目的地

一般安裝先算出每個目標、每個 skill 要做的動作（安裝、取代、保留），再開始複製。被點名的 skill 已存在而沒有 `--force` 時，列出所有衝突並結束，此時還沒有複製任何檔案。

理由：加上相依之後，一次安裝會複製好幾個資料夾。照原本一個一個複製的寫法，相依會先被裝進去，然後才在被點名的 skill 上報錯，留下裝到一半的狀態。

### companion 關係只帶一層，不進 record-usage

登記表的 `role` 增加第三個值 `companion`：這個 skill 會把工作交給對方，或和對方搭配使用。規則：

- 一般安裝時，只有被點名的 skill 的 `companion` 會被帶進來。被帶進來的 skill（不論是相依還是搭配）自己的 `companion` 不再往下帶，但它的 `required`、`support` 相依會帶。
- `--record-usage` 不帶 `companion`，交付內容與 `docs/SKILL_USAGE.json` 的格式都不變。
- `uiux-director` 登記 `storybook-product-prototype` 為 `companion`。

理由：這個 repo 的 skill 是一條流水線（抽取設計系統 → Storybook → 原型 → 前端或原生 → 接資料）。如果搭配關係可以一路往下帶，裝一個 skill 會把整條流水線都裝進來。只帶一層可以守住現有規格「不能只因為是下一階段的接手者就裝進來」的用意：要裝進來必須明確登記，而且登記只對直接點名的 skill 生效。`--record-usage` 記的是「這個專案用了什麼」，沒用到的搭配 skill 不該出現在紀錄裡，所以不帶。

考慮過的替代做法：把 `storybook-product-prototype` 登記成 `support`。沒有採用，因為它不是提供參考資料的 skill，而是下一個階段，而且會讓 `--record-usage` 把它寫進專案紀錄。

### --missing-only 只補上還沒有的 skill

新增 `--missing-only`：照同樣的方式算出要裝的清單，但目的地已存在的一律保留，包含被點名的那個；不存在的才安裝。全部都在時印出「沒有需要安裝的」並正常結束。它不能和 `--force`、`--record-usage` 一起用。

理由：這是給 skill 自己在使用時執行的指令。指令固定是 `--skill uiux-director --missing-only`，不需要 AI 先算出缺哪幾個，也不會因為某個 skill 其實已經在而報錯，更不可能覆蓋任何東西。

### 來源位置記在 skills 資料夾，只在使用者範圍寫

使用者範圍的安裝成功後，在每個目標的 skills 資料夾寫入 `.cm-skills-source.json`：

```json
{
  "schemaVersion": 1,
  "repository": "<這份 cm-skills 的絕對路徑>",
  "installer": "scripts/install_agent_skills.mjs"
}
```

內容相同時不重寫；`--dry-run` 不寫；專案範圍不寫。

理由：安裝後的 skill 是一份複製品，不知道自己從哪裡來，要補裝就得知道安裝腳本在哪。放在 skills 資料夾而不是 skill 資料夾裡，是因為 `--record-usage` 會比對 skill 資料夾的內容雜湊，多一個檔案會讓比對失敗，也會讓使用者比對差異時多出雜訊。專案範圍不寫，是因為那些資料夾會被 commit，裡面不該出現某個人電腦上的絕對路徑。

### uiux-director 每次對話檢查一次，只在使用者範圍自動補裝

`uiux-director` 在一次對話中第一次執行模式時，檢查 `anti-ai-style`、`ds-governance`、`storybook-product-prototype` 在不在：出現在這次對話可用的 skill 清單，或它的資料夾和 `uiux-director` 的資料夾放在同一層，都算在。

- 都在：不說話。
- 有缺、這份 skill 裝在使用者範圍、而且找得到 cm-skills（先讀同一層的 `.cm-skills-source.json`，再看目前的工作資料夾是不是 cm-skills）：執行 `node <repository>/scripts/install_agent_skills.mjs --agent <agent> --scope user --skill uiux-director --missing-only`，用一句話說補了哪些、從哪裡來，然後直接讀剛裝好的 `SKILL.md` 在這次對話使用。
- 其他情況（找不到 cm-skills、這份 skill 裝在專案裡、環境不能執行指令、指令失敗或使用者拒絕）：用一句話說缺哪些並給出安裝指令，然後照原本的後備做法繼續。

第一次碰到畫面工作時的那個問題、啟用動作、沒有畫面的要求都不觸發檢查。同一次對話只檢查一次、只說一次。

理由：使用者選了「使用時缺少就自動補裝」。限制在使用者範圍，是因為在專案的 skills 資料夾補裝會多出要不要 commit 的檔案，那是團隊的決定。舊的 `design-system-governance` 不算 `ds-governance`；兩個同時存在時說一次，由使用者決定要不要移除舊的。

### figma-m3-variables 維持有裝才用

`figma-m3-variables` 不登記、不安裝、不列入檢查。做到 Figma Variables 而它不在時，用一句話說它不在 cm-skills、設計師需要時另外安裝，並把 token 計畫表交給設計師。

理由：它不在這個 repo 維護，安裝腳本沒有東西可以複製。

### 檢查與補裝的步驟放在新的 reference

步驟寫在 `uiux-director/references/companion-skills.md`。`SKILL.md` 的 Companion Skills 段落保留表格與「沒有 `anti-ai-style` 時用精簡規則」那句，把表格後的說明換成一行指向新檔案，並在 Resource Map 加一行。`SKILL.md` 維持 230 行以內（目前 228 行），description 不動。

## Implementation Contract

**行為（操作者看到的）**

| 指令 | 結果 |
| --- | --- |
| `--skill uiux-director`（目的地是空的） | 安裝 `uiux-director`、`anti-ai-style`、`ds-governance`、`storybook-product-prototype`；輸出列出後三個是誰需要的 |
| `--skill uiux-director --force`（`anti-ai-style` 已存在） | 取代 `uiux-director`；`anti-ai-style` 保留並列為已安裝；缺的補上 |
| `--skill uiux-director`（`uiux-director` 已存在，沒有 `--force`） | 報錯結束，沒有複製任何檔案 |
| `--skill uiux-director --no-deps` | 只裝 `uiux-director` |
| `--skill uiux-director --missing-only` | 只補缺的；`uiux-director` 本身已存在也不報錯、不取代 |
| `--skill storybook-product-prototype,uiux-director --record-usage` 以外的 `--record-usage --skill uiux-director` | 交付 `uiux-director`、`anti-ai-style`、`ds-governance`，不含 `storybook-product-prototype` |
| `--skill all` | 與現在相同 |
| `--scope user` 的任何成功安裝 | 每個目標的 skills 資料夾有 `.cm-skills-source.json` |

**介面**

- 新參數：`--no-deps`、`--missing-only`。`--help` 的說明列出兩者，並說明預設會帶上相依。
- 登記表 `role` 可接受的值：`required`、`support`、`companion`。其他值仍是格式錯誤。
- 輸出分成兩段：會安裝或取代的（相依的那幾行標出是誰需要、哪種關係），以及保留的（附一行如何更新的提示）。`--dry-run` 印出同樣的內容但不寫任何東西。
- `.cm-skills-source.json` 的三個欄位如上。

**失敗時**

- `--no-deps` 或 `--missing-only` 與 `--record-usage` 併用、`--missing-only` 與 `--force` 併用：報錯，不寫任何東西。
- 登記表格式錯誤、相依缺少、循環：一般安裝與 `--record-usage` 都在複製之前報錯。
- `uiux-director` 補裝失敗時不擋住要求，改用後備做法並給指令。

**驗收**

- `node --test scripts/test_install_agent_skills.mjs` 全部通過，其中包含新增的測試：預設帶相依、`--no-deps`、保留已存在的相依、衝突時沒有任何複製、companion 只帶一層、`--record-usage` 不含 companion、`--missing-only`、來源位置檔、真實登記表的每個名稱都存在。
- 在暫存的 HOME 底下以真實 repo 執行 `--skill uiux-director --scope user --agent claude`，四個 skill 與來源位置檔都出現。
- `uiux-director/SKILL.md` 不超過 230 行，Markdown 連結都找得到檔案。
- 以全新的 agent 演練一次：在只有 `uiux-director` 的暫存 skills 資料夾與有效的來源位置檔之下，它會執行 `--missing-only` 指令並用一句話告知。

**範圍**

- 範圍內：安裝腳本、它的測試、登記表的 `uiux-director` 項目、`uiux-director` 的 Companion Skills 說明與新的 reference、兩份 README 的安裝說明。
- 範圍外：其他 skill 的內容與登記、`docs/SKILL_USAGE.json` 的格式、`--skill` 名稱不存在時的處理、Codex 的重新安裝。

## Risks / Trade-offs

- [原本只裝一個 skill 的指令現在會多裝幾個] → 已存在的一律保留，只會新增資料夾；輸出明確列出；`--no-deps` 可回到舊行為；兩份 README 更新。
- [被保留的相依 skill 可能比 repo 舊，腳本不會指出] → 輸出附上如何更新的提示。是否加上比對留待之後，因為執行過 Python 腳本的 skill 會多出快取檔，直接比對會誤報。
- [登記表有錯時，一般安裝也會失敗，以前不會] → 錯誤訊息提到 `--no-deps`；新增一個測試檢查真實登記表的每個名稱都有資料夾。
- [skills 資料夾多一個以點開頭的檔案，可能影響某個工具列出 skill] → 三個工具都以子資料夾裡的 `SKILL.md` 辨認 skill，這台電腦的 `~/.claude/skills` 已經有 `.DS_Store` 與 `.trash`。Claude Code 會在重新安裝後確認；Cursor 與 Codex 沒有實測。
- [AI 沒有先問就執行安裝指令] → 只補缺的、不覆蓋、只在使用者範圍、只用本機已有的 cm-skills；會要求核准指令的環境仍會跳出核准，使用者拒絕就改給指令。
- [來源位置檔指到的資料夾後來被搬走或刪除] → 使用前先確認安裝腳本存在，不存在就當作找不到。
- [`ds-governance` 與舊的 `design-system-governance` 同時存在，兩個說明相近] → 不自動移除；`uiux-director` 提醒一次，由使用者決定。
