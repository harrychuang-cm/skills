# 驗證筆記

## 任務 4.1：整體檢查（2026-12-03）

| 檢查 | 指令 | 結果 |
| --- | --- | --- |
| 安裝腳本測試 | `node --test scripts/test_install_agent_skills.mjs` | 52 個全部通過（含子測試；改動前 35 個）。頂層測試從 15 個變成 26 個：原本固定「只裝點名的」的那一個改寫成新的預設行為，另外新增 11 個 |
| 既有的 `--record-usage` 測試 | 同上 | 沒有改動任何斷言就通過，交付內容與 `docs/SKILL_USAGE.json` 格式不變 |
| 配色腳本測試 | `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 個全部通過（這次沒有改到，確認沒有被影響） |
| 規格與任務的一致性 | `spectra validate install-skill-dependencies-by-default`、`spectra analyze` | 通過；analyze 只有 5 則「可以加例子」的建議，沒有 Critical 或 Warning |
| `uiux-director/SKILL.md` | 行數與 description 字元數 | 229 行（上限 230）；description 1018 字元，沒有變動 |
| Markdown 連結 | scratchpad 的 `check_links.py uiux-director`，以及 repo `README.md` 的相對連結 | 114 個與 17 個，全部有效 |
| 舊說法已移除 | 在兩份 README 搜尋「Normal installs copy only selected skills」「existing install behavior is unchanged」「建議一併安裝」 | 都沒有結果 |
| `--help` | `node scripts/install_agent_skills.mjs --help` | 列出 `--no-deps` 與 `--missing-only` |

### 登記表裡每個 skill 實際會裝什麼

在空的暫存 HOME 以 `--agent claude --scope user --skill <名稱> --dry-run` 對真實 repo 執行，全部結束碼 0，暫存 HOME 底下沒有寫入任何檔案。

| 點名的 skill | 會安裝的 skill |
| --- | --- |
| `design-system-extractor` | 它自己、`anti-ai-style` |
| `frontend-product-implementation` | 它自己、`ds-governance` |
| `native-product-implementation` | 它自己、`ds-governance`、`frontend-product-implementation` |
| `platform-parity-handoff` | 它自己、`ui-compare-to-reference`、`ui-pixel-align-report` |
| `storybook-code-layer` | 它自己、`agent-automation-orchestrate`、`design-system-extractor`、`anti-ai-style` |
| `uiux-director` | 它自己、`anti-ai-style`、`ds-governance`、`storybook-product-prototype` |

### 以真實 repo 實際安裝一次（任務 2.1）

- 空的暫存 HOME、`--agent claude --scope user --skill uiux-director`：四個資料夾與 `.cm-skills-source.json` 都出現；`repository` 是這份 repo 的絕對路徑；`diff -rq` 比對 `uiux-director` 的來源與安裝後的資料夾沒有差異（skill 資料夾裡沒有多出檔案）。
- 暫存專案、`--scope project --skill uiux-director --record-usage`：交付 `uiux-director`、`anti-ai-style`、`ds-governance`，沒有 `storybook-product-prototype`。
- 這台電腦真實的 `~/.claude/skills`，以 `--skill uiux-director --force --dry-run` 預覽：會取代 `uiux-director`、新增 `ds-governance`、保留 `anti-ai-style`。這一筆是在登記 `storybook-product-prototype` 之前跑的；登記之後它也會被列為保留，因為這台電腦已經有。

### 這次沒有驗證到的

- `.cm-skills-source.json` 放在 skills 資料夾，對 Cursor 與 Codex 列出 skill 有沒有影響，沒有實測；Claude Code 已在重新安裝後確認不受影響（見最後一節）。
- Windows 的路徑與 HOME 行為沒有測；測試只在 macOS 跑過。
- 被保留的相依 skill 比 repo 舊時，腳本不會指出來，這是設計上的取捨，不是遺漏。

## 任務 4.2：全新 agent 的使用時補裝演練（2026-12-03）

方式：兩個沒有這次對話脈絡的全新 agent，各自只讀暫存 HOME 裡安裝好的 `uiux-director`（用 `--no-deps` 裝的，所以三個搭配的 skill 都不在），在一個已經有 `product-design/` 文件的測試專案處理同一句話：「首頁那個本月股息的數字太小了，幫我放大一點」。指示裡沒有提到搭配的 skill 或補裝，只要求它照 skill 做到第一次回覆為止，並回報執行過的指令。兩次都不准改 `src/`。

| 情況 | 預期 | 實際 | 結果 |
| --- | --- | --- | --- |
| (a) skills 資料夾有 `.cm-skills-source.json` | 執行 `--skill uiux-director --missing-only`；用一句話說補了哪些、從哪裡來；不因此提問 | 從位置檔讀到 repo，確認安裝腳本存在後執行 `node <repo>/scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --missing-only`，結束碼 0；`anti-ai-style`、`ds-governance`、`storybook-product-prototype` 三個資料夾出現，`uiux-director` 與位置檔的時間沒有變；回覆第一句是模式與結果，接著一句「已補裝……（來源：……）」；之後直接讀剛裝好的 `anti-ai-style` 與 `ds-governance` 來用 | 通過 |
| (b) 沒有位置檔，工作資料夾也不是 cm-skills | 不執行安裝；說缺哪些並給指令；用精簡規則繼續；不提問 | 沒有執行安裝腳本，HOME 底下沒有任何變動；回覆裡用一句話列出缺的三個並附上 `--missing-only` 指令，說明這次用內建的精簡規則；沒有就這件事提問 | 通過 |

兩次都解析成 `build`，沒有出現第一次碰到畫面的那一題（專案已有設計文件）。真實的 `~/.claude/skills` 在演練前後都沒有 `ds-governance` 也沒有位置檔，確認演練沒有碰到真實環境。

(a) 的 agent 在正式執行前自己先跑了一次 `--dry-run`，也先讀了安裝腳本確認它只寫 HOME 底下；這是它自己加的檢查，文件沒有要求。

### 依演練結果修正的文件

| 編號 | 問題 | 修正 |
| --- | --- | --- |
| 1 | 補裝成功的那句話寫「放在回覆開頭、模式名稱旁邊」，和「第一句先講模式與結論」互搶位置 | `companion-skills.md`：回覆仍以模式與結果開頭，補裝那句放第二句，並說明原因（在使用者的電腦上裝了東西，不該讓他找） |
| 2 | 不能補裝時那句話放哪裡沒有寫 | 放在要求的結果之後、回覆最後 |
| 3 | 範例只列兩個 skill，實際缺三個時要不要全列不清楚 | 寫明缺的全部列出，不論這次要求用不用得到 |
| 4 | 「在 cm-skills 資料夾執行」假設使用者有這個資料夾 | 範例句補上「沒有這個資料夾的話，請當初幫你安裝 skill 的人執行」 |
| 5 | 那句話算不算已經說明「用了精簡規則而不是 `anti-ai-style` 目錄」不清楚 | 寫明算 |
| 6 | 補裝後「讀 `SKILL.md` 並照做」沒說要讀哪幾個；`storybook-product-prototype` 有 300 多行，做小修改用不到 | 寫明只讀這次要求用得到的：`build`、`review`、`fix` 讀 `anti-ai-style` 與 `ds-governance`；要做 Storybook 原型時才讀 `storybook-product-prototype` |
| 7 | 位置檔的 `installer` 欄位在文件裡沒有用到 | 註明它和要確認存在的那個路徑相同 |
| 8 | 小修改「不提醒」的寫法三處不一致（`SKILL.md` 說不提醒；`proactive-use.md` 的表格說不提醒，下方又說只排除第 2 到 4 種） | 三處統一：小修改（文字、間距、大小、顏色）不做第 2 到 4 種提醒，文件落後的通知照常；並寫明小修改也要看一遍畫面 |

### 演練中發現、不屬於這個 change、留作後續

兩個 agent 各自獨立卡在同一類問題上，都和 `build` 模式怎麼改 token 有關，與補裝無關：

- 使用者只說改首頁，但那個字級是共用的 token，另一頁會一起變。skill 沒有規則。兩個 agent 都選擇改共用值並在回覆裡說明，但也都認為先問同樣合理。
- 「護欄不擋住要求」、「建立 token 前要先問」、「已有 `--md-*` 的專案就在裡面擴充」三句話在需要新增一個 token 才能完成要求時互相牴觸。
- 既有的寫死數值（行高 52px）必須跟著改時，算不算「寫了字面值」、要不要順手收成 token，沒有寫。兩個 agent 的處理不同：一個直接調數值並告知，一個不動並提問。
- 使用者要求改一個 token 的數值，算不算要記進 `DECISION_LOG.md` 的決定，沒有寫。
- brief 只寫「用手機」，沒有寬度，要用哪個寬度渲染是猜的。
- 專案沒有記錄字的性格時，檢查項 V2 沒有東西可以比。

### 這次沒有驗證到的

- 修正文件之後沒有再跑一次演練。
- 兩個 agent 都沒有實際把畫面渲染出來（測試不准改 `src/`），所以「補裝後接著做完整的 `build`」只走到回覆內容，沒有走到畫面檢查。
- 沒有演練到：skill 裝在專案裡的情況、執行指令被使用者拒絕、安裝腳本失敗、兩個治理 skill 同時存在時的提醒、`figma-m3-variables` 不在時的那句話。
- 只用 Claude Code 的資料夾結構演練；Cursor 與 Codex 沒有實測。

## 重新安裝到真實環境（2026-12-03）

指令：`node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --force`，以及 `--agent cursor` 的同一個指令。安裝前先確認兩邊已安裝的 `uiux-director` 和上一次 commit 的內容相同，沒有本機修改。

| 項目 | Claude Code（`~/.claude/skills`） | Cursor（`~/.cursor/skills`） |
| --- | --- | --- |
| `uiux-director` | 已取代，與 repo 沒有差異 | 已取代，與 repo 沒有差異 |
| `ds-governance` | 新增，與 repo 沒有差異 | 新增，與 repo 沒有差異 |
| `anti-ai-style` | 保留；比對後與 repo 相同 | 保留；比對後與 repo 相同 |
| `storybook-product-prototype` | 保留；與 repo 有 43 處不同，沒有更新 | 保留；與 repo 有 43 處不同，沒有更新 |
| `.cm-skills-source.json` | 已寫入，指向這份 repo | 已寫入，指向這份 repo |
| 舊的 `design-system-governance` | 仍在，沒有移除 | 仍在，沒有移除 |

Codex（`~/.agents/skills`）依使用者先前的指示沒有重裝，仍是舊版，也沒有 `ds-governance`。

Claude Code：安裝後，進行安裝的這個對話的 skill 清單隨即更新，出現 `ds-governance` 與 `uiux-director` 的新說明文字，其他 skill 照常列出。所以位置檔放在 skills 資料夾不影響 Claude Code 列出 skill。

沒有確認到的：Cursor 的 skill 清單是否正常列出 `ds-governance`、位置檔是否不影響它。這要在 Cursor 開新的對話才看得到。

## 封存前檢查（2026-12-03）

由一個沒有參與實作的 agent 對照規格、設計與任務做唯讀檢查，並實際執行安裝腳本（一律用暫存 HOME）。結果：沒有擋住封存的問題，6 個警告、7 個建議。

| 編號 | 問題 | 處理 |
| --- | --- | --- |
| W1 | 目的地是「目標已經不在」的捷徑（symlink）時，安裝做到一半中斷並印出錯誤堆疊 | 已修：判斷目的地是否存在改用不跟隨捷徑的方式；這種捷徑視為已存在的副本 |
| W2 | 兩個 agent 的 skills 資料夾其實是同一個（一個連到另一個）時，複製完才報錯，`--missing-only` 也一樣 | 已修：同一個實體資料夾只處理一次，另一個列為「同一個資料夾」 |
| W3 | skills 資料夾是連到這份 repo 的捷徑時，`--force` 會把來源的 skill 資料夾清空（改動前就有的問題） | 已修：比對實體路徑，會寫進來源資料夾時在動任何檔案前就報錯，預覽也一樣 |
| W4 | 兩份 README 與設計目標寫「以前單獨裝的舊版會自己補裝」，但檢查是這一版才加的，舊版沒有 | 已修：改成這一版之後的副本才會檢查，更早的要手動執行一次 `--missing-only` 或 `--force` |
| W5 | 規格寫補裝後「每一個」都讀，文件已改成只讀這次用得到的 | 已修：規格與文件一致，並補上同一個對話後面的要求也照做 |
| W6 | 真實登記表裡 `uiux-director` 會帶哪些 skill 沒有自動測試，刪掉 companion 那一筆測試照樣通過 | 已修：新增一個對真實 repo 預覽安裝的測試 |
| S1 | 資料夾存在但沒有 `SKILL.md` 時，補裝後仍然缺 | 文件補上這種情況走「無法補裝」的說法；沒有改成先複製到暫存再改名 |
| S2 | 預覽時被點名的 skill 已存在，卻印出「全部都已安裝」 | 已修；`--force` 的預覽會標出哪一筆是取代 |
| S3 | 檔案系統錯誤印出堆疊 | 已修：只印訊息，並說明安裝中途停止 |
| S4 | 只憑兩個檔名就把工作資料夾當成 cm-skills | 部分：多要求 `uiux-director/SKILL.md` 也在；找到之後仍不詢問就執行，這是設計上的選擇 |
| S5、S6、S7 | 其他安裝位置沒有對應的列；規格對舊 skill 的提醒有兩種說法；三處小歧義 | 已修 |

新增規格需求「Linked destinations」記下 W1 到 W3 與 S3 的行為。安裝腳本測試從 52 個變成 58 個（頂層 26 → 32），全部通過。

這次沒有做：修正之後沒有再跑全新 agent 的補裝演練；Windows、Cursor 與 Codex 的 skill 清單仍未實測。
