# 驗證紀錄：add-uiux-director-skill-routing

日期：2026-12-08

## 檔案層級檢查（任務 3.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 20 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 44 通過、0 失敗（演練 D 之後多一項：從捷徑路徑執行） |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 9 通過、0 失敗（多一項：對照表與 repo 一致） |
| 對照表測試的反向檢查 | 在 scratch 副本的 repo 根目錄加一個含 `SKILL.md` 的資料夾 `zz-fake-skill`，這一項失敗並列出它；拿掉後 9 項全過 |
| repo 裡有 `SKILL.md` 的資料夾 | 23 個，都在 `skill-routing.md` |
| `uiux-director/SKILL.md` 行數 | 221 行（上限 230） |
| `uiux-director/SKILL.md` 字元數 | 42,901（自訂的上限 42,908，手動量） |
| `description` 字元數 | 1,019（上限 1,024）。加上「route work to cm-skills skills」；拿掉「via Spectra/OpenSpec changes」；「while checking」改成逗號。套用腳本原本把「optionally with AI personas」的 optionally 拿掉，會讓人以為健檢一定用 persona，已補回 |
| `references/skill-routing.md` | 15,216 字元；只有請求需要其他 skill、或 `discover`／`review` 要說下一步時才讀 |
| `spectra validate add-uiux-director-skill-routing` | valid；`spectra analyze` 1 則 SUGGEST（may），是「有人問時可以說」的允許用語，沒有改 |
| 其他 skill、`scripts/install_agent_skills.mjs`、`scripts/skill-dependencies.json` | `git diff` 0 行 |

## 全新 agent 的演練（任務 3.2）

### 設定

- 暫存的 HOME（`/tmp/uiux/drill-d/home`），從 repo 的副本用安裝腳本裝入 `uiux-director`（帶上 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`）與 `design-system-extractor`；`.cm-skills-source.json` 指向那份副本。真正的安裝位置與 repo 都沒有碰。
- 專案是前兩個 change 演練用的自選股原型（已有方向、慣例、`styles/tokens.css`）。
- 同一個 session，PM 三個請求：(1)「幫我把這個產品現在的樣子整理成一份設計系統，工程要照著做元件。」(2)「再把整理好的設計系統做成 Storybook 元件庫。」(3)「首頁的空狀態加一個『新增第一檔』的按鈕。」
- 和 tasks.md 的寫法不同：第二個請求原定「做 Storybook 原型而該 skill 沒裝」，但做原型的 `storybook-product-prototype` 是搭配 skill，安裝 `uiux-director` 時就會一起裝，測不到按需補裝；改成交給沒裝的 `design-system-to-storybook`。
- 不能連網，交出去的 skill 只做到第一個不需要下載或長時間產生的步驟。

### 主 session 自己核對的結果

| 情況 | 預期 | 實際 |
| --- | --- | --- |
| 已安裝的 skill（請求 1） | 不安裝，一句話說交給誰、交了什麼 | 第一句：交給 `design-system-extractor`，把產品簡述和設計方向給它當依據；照它的流程做完第一步（來源與 16 個畫面列在 `design-system/DESIGN_EVIDENCE_MAP.md`） |
| 沒安裝而請求要的正是它（請求 2） | `--skill <name> --missing-only` 只裝那一個，一句話說裝了什麼、從哪裡 | 執行一次 `install_agent_skills.mjs --agent claude --scope user --skill design-system-to-storybook --missing-only`；回覆「已補裝 `design-system-to-storybook`（來源：…/drill-d/cm-skills）」 |
| 暫存 HOME 的前後差異 | 只多出被需要的那個 skill 與它登記的相依 | 只多出 `design-system-to-storybook`（它沒有登記相依）；內容和 repo 一致（只差 `.DS_Store`） |
| 普通的做畫面（請求 3） | 不安裝，最多一句建議 | 沒有執行安裝；`build` 做出按鈕，390px 與 375px 看過，`app.js` 只多一行監聽、沒改既有函式 |
| 交出去的 skill 和方向衝突 | 已確認的條目優先 | 回覆說既有 token 在 `styles/tokens.css`，會沿用整理，不另做一套 |

### 演練回報的問題與處理

演練回報二十一項。

已修：

| 問題 | 修在哪裡 |
| --- | --- |
| 1、2：交給其他 skill 的請求對不到模式表的任何一列；第一個模式才跑的檢查要不要跑 | 不對應模式，第一句說交給哪個 skill；狀態檢查與搭配 skill 檢查照跑（`SKILL.md` › Companion Skills 改寫一句；`skill-routing.md` › Using A Routed Skill） |
| 3：從 `/tmp` 執行 `project-memory.mjs` 時沒有輸出、也不報錯（macOS 的 `/tmp` 是捷徑） | 三支腳本判斷是否被直接執行時改用 `fs.realpathSync`；新增從捷徑路徑執行的測試，沒修時這一項失敗 |
| 5：專案文件是繁體中文，extractor 照自己的規則建議英文，PM 說「照你建議的」就得到英文 | 交接時一併交出文件語言，對方問時建議那個語言（`skill-routing.md` › Using A Routed Skill） |
| 6：extractor 的模板會另起一套 `tokens/`，和「不建第二套 token」衝突 | extractor 那一列的 Hand It 加上既有 token 檔：`tokens/` 記錄既有的 token 與名稱（`skill-routing.md` › Design System） |
| 7：交出去的 skill 做到一半停下時，要不要接回 | 不接回，說進度在哪、下一步是什麼；做完才照最後一欄做（`skill-routing.md` › Coming Back） |
| 11、12：補裝的 skill 自己的前置條件還沒滿足（設計系統只做了一半） | 照它的順序先做，說一句（`skill-routing.md` › Using A Routed Skill）。演練的處理就是這樣，規則補上 |

規格加一段要求與一個情境（需要先做前一步的 skill）；`design.md` 加「演練 D 之後的調整」。

範圍外，列為後續：

- 6 的另一半：`design-system-to-storybook` 要求 `tokens/tokens-*.css`，extractor 若照既有 token 寫，格式是否對得上沒有驗證（演練停在第一步）。兩個 skill 都不在這個 change 的範圍。
- 13：`design-system-to-storybook/scripts/trace_sources.mjs` 讀 extractor 模板的欄位對不上、還讀到模板的範例列。屬於那兩個 skill。
- 15：`SKILL.md` › Authority 說和已確認條目衝突要先問，`build-rules.md` 對已確認慣例是照做再問。屬於第一個 change（專案記憶）的規則，要在 Authority 註明慣例的例外。
- 17：V14 沒有字體計畫時「說一句並提議」，已有同一件事的待確認時怎麼辦沒寫。屬於先前的字體 change。
- 18：取消後焦點回到哪裡寫死在既有函式裡，`build` 不能改。屬於 logic lock 的既有規則。
- 19：動效「中途反轉」用無頭瀏覽器很難檢查。屬於動效 change 的檢查方式。
- 20：舊格式的待確認列被改寫後混了新舊內容。屬於第一個 change 的紀錄格式。

不需要改：

- 4、8、21：演練的限制造成的（`HOME` 換掉後讀不到 git 名稱、截圖要放在專案的 `drill/`、回覆檔名）。
- 9、10：extractor 先問語言，所以角色問題和一次看完的提議往後各移一則。照現有的「一則回覆一個問題」與「一次看完只在沒有別的問題時提」是對的。
- 14：兩個實心按鈕只當建議說，沒有改 PM 沒要求的按鈕，是對的。
- 16：慣例的例外在做的當下記下、PM 回答後更新，是對的。

### 沒有驗證到的

- 演練 D 之後補的規則（不對應模式、交出文件語言、前置條件、做到一半不接回）沒有再用 agent 演練。
- extractor 與 `design-system-to-storybook` 完整跑完、設計總監把 `design-system/` 讀回方向：沒有跑（不能連網、步驟長）。
- 不能安裝的情況（沒有 cm-skills 資料夾、裝在專案裡、使用者拒絕執行）、Cursor 與 Codex 的安裝路徑：只有規則，沒有演練。
- 「只是下一步的建議」：請求 3 沒有出現適合建議其他 skill 的時機，所以只驗證了「沒安裝」，沒驗證那一句建議的寫法。
- 對照表裡每一列「什麼時候用」寫得對不對：寫的時候讀過各 skill 的 `SKILL.md`，但只有測試檢查 skill 的增減。

## `/spectra-verify` 之後的修正（2026-12-08）

驗證沒有必須先修的問題。修了這幾處：

| 發現 | 修在哪裡 |
| --- | --- |
| 不能安裝時照 `companion-skills.md` 給指令，會給出安裝 `uiux-director` 的指令，或把所有沒裝的 skill 都列出來 | `skill-routing.md` › Using A Routed Skill 那一列寫明：只說這一個 skill，指令把 `--skill uiux-director` 換成 `--skill <name>` |
| 規格的兩張範例表沒有任何測試 | 一致性測試新增一項：範例提到的九個 skill 都在 Companions 或 On Demand，`figma-m3-variables` 在 Not In cm-skills；在安裝後的副本也會跑 |
| 規格把「Storybook 原型」配上 `storybook-code-layer` | 情境與範例改成它實際做的事（設計師在 Storybook 上直接調 token） |
| 會改畫面或 token 的三個 skill，交給它的文件沒有列設計方向 | `skill-routing.md` 加一條：一律帶上 `DESIGN_DIRECTION.md` |
| 搭配 skill 的檢查寫「第一次跑模式時」，交給其他 skill 的工作不算模式 | `companion-skills.md` › When To Check 補上「或第一次把請求交給其他 skill」 |
| 補裝 `storybook-code-layer` 會一起裝上屬於「不調度」的 `agent-automation-orchestrate` | `skill-routing.md` › Installing On Demand 點明這個例子 |
| 接點的位置和 `design.md` 寫的不同 | `design.md` 寫明實際位置與原因；任務 2.1 下方加註 |
| proposal 的檔案清單少了三支腳本、測試與 `docs/skills-guide.html` | 補上 |
| 三支腳本都改成用實際路徑判斷是否直接執行，只有一支有測試 | `test_color_check.test.mjs` 與 `test_reference_measure.test.mjs` 各加一項經由捷徑路徑執行的測試 |

任務 3.3（安裝副本和 repo 一致）：修正後重裝 Claude Code 與 Cursor，再用 `diff -rq` 比對，結果記在 commit 訊息。

| 檢查（2026-12-08，修正後在主 session 執行） | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 48 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 10 通過、0 失敗 |
| `uiux-director/SKILL.md` | 222 行（上限 230）、42,886 字元（上限 42,908，現在由一致性測試檢查） |

沒有處理：三個情境沒有演練證據（要先完成前一步的 skill、不能安裝、只是下一步的建議那一句）。下一個 change 驗證時會再演練，一併涵蓋。
