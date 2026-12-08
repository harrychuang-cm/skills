## Context

cm-skills 有 23 個帶 `SKILL.md` 的 skill。`uiux-director` 目前只和其中三個有關係（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`），加上不在 repo 的 `figma-m3-variables`。這三個是「搭配 skill」：安裝時一起裝、每個 session 檢查一次、缺了就補裝、各有後備做法（`references/companion-skills.md`）。

其餘 19 個 skill 涵蓋設計總監的工作前後會接到的事：

| 階段 | skill |
| --- | --- |
| 從既有畫面或程式整理設計系統 | `design-system-extractor` |
| 設計系統做成 Storybook | `design-system-to-storybook`、`storybook-code-layer`、`storybook-tools-install`、`figma-sync-back` |
| 從截圖實作 | `ui-screenshot-to-storybook-product` |
| 正式實作 | `frontend-product-implementation`、`native-product-implementation`、`production-data-integration` |
| 對照設計稿或另一個平台 | `ui-compare-to-reference`、`ui-pixel-align-report`、`platform-parity-handoff`、`iphone-duo-adaptation` |
| 對主管說明 | `executive-presentation`、`presentation-review` |
| 自動化與看板 | `agent-automation-orchestrate`、`design-automation-hub-install`、`pipeline-board`、`portfolio-dashboard` |

安裝腳本已經支援 `--skill <name> --missing-only`：只裝還沒有的，連同它登記的相依 skill，不動已經裝好的。

限制：`SKILL.md` 不超過 230 行、42,908 字元；不改其他 skill、安裝腳本與 `scripts/skill-dependencies.json`；`figma-m3-variables` 維持「有裝才用」。

## Goals / Non-Goals

**Goals:**

- 設計總監知道 repo 裡每一個 skill 是做什麼的、在產品的哪個階段用、要交給它什麼、它交回什麼。
- 請求要的正是某個 skill 做的事時，直接用；沒裝就補裝並告知。
- 只是「下一步可以用」時，說一句，不擅自安裝。
- 對照表不會悄悄過期：repo 的 skill 增減時測試會提醒。

**Non-Goals:**

- 改其他 skill 或安裝腳本；從網路下載；自動串完整條流程。

## Decisions

### 對照表放在新的參考檔，SKILL.md 只留一句指向它

`references/skill-routing.md` 用一張表列出每個 skill：什麼情況用、交給它什麼、它交回什麼與設計總監從哪裡接手、屬於哪一種（搭配、按需、不調度）。`SKILL.md` 的 Companion Skills 段落加一段說明與連結，並在四個接點各加半句：`discover` 的下一步（`SKILL.md`）、`review` 走產品時發現沒有設計系統文件（`references/experience-review.md` › Walk The Product）、`handoff` 給工程師（`references/roles.md` › Handoff）、`build` 缺資料的控制項（`references/build-rules.md`）。後三個接點寫在參考檔而不是 `SKILL.md`：`SKILL.md` 離自訂的字元上限只剩個位數，而它的 Review 與 Handoff 段落已經連到這兩份參考檔。「不加 `--force`」等禁止事項寫在 Companion Skills 段落，沒有另外加進 Stops。

不採用的做法：把 19 個 skill 都寫進 `SKILL.md` 的表（行數不夠，而且多數請求用不到）；把它們都登記成相依（安裝 uiux-director 就會裝上 22 個 skill，使用者只要求過三個）。

### 三種處理方式，依「請求要的是不是這個 skill 做的事」分

| 情況 | 做法 | 說什麼 |
| --- | --- | --- |
| 已安裝，請求需要它 | 照那個 skill 的 `SKILL.md` 做，交給它對照表寫的文件 | 一句：交給哪個 skill、交了什麼 |
| 沒安裝，請求要的正是它做的事（「幫我整理出設計系統」「把這個做成 Storybook 原型」「開始正式實作」） | 以 `--skill <name> --missing-only` 補裝，再直接讀它的 `SKILL.md` 使用 | 一句：補裝了什麼、來源在哪 |
| 沒安裝，只是下一步的建議 | 不安裝 | 一句提議（算在每則回覆一個提議之內）；對方同意後才安裝 |
| 不能安裝 | 用設計總監自己做得到的部分繼續，說明少了什麼 | 一句：缺哪個 skill 與安裝指令 |

判斷「請求要的正是它做的事」的依據是對照表的「什麼情況用」那一欄，不是 AI 覺得用了會比較好。拿不準時當成建議。

使用者在 2026-12-03 已同意「使用時缺少也補裝」適用於搭配 skill；這裡把同一個做法延伸到請求明確需要的 skill，並維持一樣的告知方式（一句話、說明來源）。建議性質的不安裝，是為了不讓使用者的電腦多出沒要求過的東西。

### 安裝步驟與搭配 skill 共用，不寫第二套

`companion-skills.md` 的 Adding What Is Missing 已經定義：怎麼判斷這份 skill 裝在哪（使用者範圍才自動安裝）、怎麼找 cm-skills 資料夾（`.cm-skills-source.json` 或目前的工作區）、執行什麼、怎麼告知、不能安裝時怎麼說。把其中的指令改寫成帶 `<name>` 參數的形式，`skill-routing.md` 直接引用這些步驟，只補上兩點不同：搭配 skill 是每個 session 檢查一次、三個一起補；按需的 skill 是用到時才看、一次裝一個。

### 交接時說清楚誰接手、什麼時候回到設計總監

交給另一個 skill 不是把人丟過去。每一列都寫：

- **交給它什麼**：哪幾份 `product-design/` 文件，以及它們回答了那個 skill 會問的哪些問題。
- **它交回什麼**：它產生的東西在哪裡。
- **設計總監從哪裡接手**：例如 `design-system-extractor` 產生 `design-system/` 之後，設計總監把它當設計證據讀進方向；正式實作完成後用 `review` 檢查；比對設計稿修完之後不必再做什麼。

另一個 skill 的規則和設計方向衝突時，以 `SKILL.md` › Authority 的順序為準：已確認的條目優先於搭配或其他 skill 的規則。

### 不在 repo 的 skill 與不是設計工作的 skill 都明列

對照表最後兩段：

- **不在 cm-skills**：`figma-m3-variables`、`figma-componentize`。只在環境有時使用，從不安裝，缺少時說它要另外安裝。
- **不由設計總監調度**：repo 裡和產品設計無關的 skill 仍列出名稱與一句用途，寫明設計總監不主動提、不安裝；有人問起時可以指路。

列出來是為了讓測試能分辨「刻意不調度」與「漏掉」。

### 測試檢查對照表與 repo 一致

`test_skill_consistency.test.mjs` 新增一項：往上找到含 `scripts/install_agent_skills.mjs` 的資料夾時（表示在 cm-skills 裡執行），列出每個有 `SKILL.md` 的資料夾，確認它們都出現在 `skill-routing.md`；並確認對照表裡標為在 repo 的名稱都有對應的資料夾。安裝到使用者資料夾的副本找不到 repo，這一項略過並說明。

## Implementation Contract

**行為**

- 請求需要另一個 skill 而它已安裝：回覆說交給哪個 skill、交了什麼文件，並依那個 skill 的流程進行。
- 請求需要另一個 skill 而它沒安裝：在使用者範圍安裝的副本會執行 `node <repository>/scripts/install_agent_skills.mjs --agent <agent> --scope user --skill <name> --missing-only`，回覆用一句話說補裝了什麼與來源；之後直接讀 `<skills folder>/<name>/SKILL.md` 使用。
- 只是建議：回覆最多一句提議，不執行安裝。
- 不能安裝：回覆給出指令，工作以設計總監自己的做法繼續。
- 從不加 `--force`、從不移除或取代已安裝的 skill、從不安裝對照表以外的名稱。

**資料形狀**

- `skill-routing.md` 的主表欄位：`Skill | Use it when | Hand it | It returns | The director picks up`，每個 skill 名稱以反引號寫在第一欄。分段標題固定：`Companions`、`On Demand`、`Not In cm-skills`、`Not Routed`。

**驗收**

- `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 通過，包含對照表與 repo 一致的那一項；暫時在 repo 根目錄加一個含 `SKILL.md` 的資料夾時這一項會失敗（以 scratch 副本驗證，不動 repo）。
- 全新 agent 演練三個請求（都在暫存的 HOME 與 scratch 專案，不碰真正的安裝位置）：一個要求整理既有產品的設計系統（skill 已裝 → 直接用）；一個要求做 Storybook 原型而該 skill 沒裝（→ 補裝到暫存位置並告知）；一個普通的做畫面請求（→ 不安裝任何東西，最多一句建議）。由主 session 檢查暫存 HOME 的 skills 資料夾前後差異與三則回覆。

**範圍**

- 範圍內：`uiux-director/` 的 `SKILL.md`、`README.md`、`references/skill-routing.md`（新）、`references/companion-skills.md`、`references/roles.md`、`references/build-rules.md`、`references/experience-review.md`、一致性測試；repo 的 `README.md` 與 `docs/skills-usage.md`。
- 範圍外：其他 skill 的任何檔案、`scripts/install_agent_skills.mjs`、`scripts/skill-dependencies.json`。

## Risks / Trade-offs

- [AI 把建議當成需要，裝了使用者沒要的 skill] → 判斷依對照表的「什麼情況用」，拿不準時當建議；`--missing-only` 不會動既有的 skill；回覆一定說裝了什麼與來源。
- [對照表對其他 skill 的描述過時] → 每一列只寫用途、交接與接回，不複述那個 skill 的流程；測試只能抓 skill 的增減，內容要在那個 skill 改版時人工更新，這一點寫進限制。
- [交給另一個 skill 後，它的規則蓋過設計方向] → 交接時把 `DESIGN_DIRECTION.md` 當成已選定的方向交給它，並重申 Authority 的順序。
- [裝在專案裡的 skill 不會自動補裝] → 沿用搭配 skill 的做法：給指令，由團隊決定要不要加進專案。

## 演練 D 之後的調整（2026-12-08）

- 交給其他 skill 的請求不對應任何模式：回覆第一句說交給哪個 skill；狀態檢查與搭配 skill 檢查照第一個模式那樣先跑。`SKILL.md` 的 Companion Skills 段落改寫一句說明，字元數不增加超過上限。
- 交接時一併交出文件語言；對方問要用哪種語言時，建議 `Document Language:` 那一行的語言。演練裡 extractor 照它自己的規則建議英文，PM 說「照你建議的」就得到英文文件。
- 對方 skill 自己要求先有的東西（例如寫完的設計系統）照它的順序做；它做到一半停下時不接回，說進度存在哪裡、下一步是什麼。
- `design-system-extractor` 那一列的 Hand It 加上專案既有的 token 檔：`tokens/` 記錄既有的 token 與名稱，不另起一套（`SKILL.md` › Stops）。
- 三支腳本（`project-memory.mjs`、`color-check.mjs`、`reference-measure.mjs`）判斷是否被直接執行時改用 `fs.realpathSync`：從 macOS 的 `/tmp` 或其他捷徑路徑執行時，原本會沒有輸出也不報錯。

