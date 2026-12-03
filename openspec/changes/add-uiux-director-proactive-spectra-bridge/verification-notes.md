# 驗證筆記

## 實作前確認的事實（2026-12-03，Spectra 3.0.0，scratchpad 暫存專案）

| 問題 | 結果 |
| --- | --- |
| 規格資料夾一定叫 `openspec/` 嗎 | 不是。`spectra init` 的新專案在 `docs/spectra/`，位置寫在 `.spectra.yaml` 的 `spec_dir`；沒有這個欄位時是 `openspec/` |
| `config.yaml` 的 `rules:` 會出現在哪裡 | `spectra instructions proposal\|design\|specs\|tasks --json` 的 `rules` 欄位，依 artifact 分開 |
| `context:` 會出現在哪裡 | 每一種 artifact 的指示都有 |
| 實作階段看得到規則嗎 | 看不到。`spectra instructions apply` 的輸出沒有 `rules` 也沒有 `context` |
| 規則清單中間放 YAML 註解 | 不影響解析 |
| `spectra update` 會不會改 `config.yaml` | 不會 |
| `config.yaml` 格式錯誤時 | 縮排錯、或規則文字含冒號加空白而沒有引號，`rules` 變成空的，沒有錯誤訊息，`spectra validate` 照樣通過。團隊自己的規則一起失效 |

## 任務 2.2：規則片段併入測試

用一支照 `references/spec-changes.md` › Merge 三個步驟寫的腳本（放在 scratchpad，不進 repo）把 `assets/spec-rules.snippet.yaml` 併入兩種設定檔。

| 情況 | 併入後 `spectra instructions` 列出的規則 | 再併入一次 |
| --- | --- | --- |
| 設定檔沒有 `rules`，只有註解掉的範例 | proposal 2 條、design 1 條、tasks 1 條 | 數量不變，每個清單仍是一組標記 |
| proposal 已有 2 條團隊規則（其中一條含冒號、有引號）、tasks 已有 1 條，另有 `context` | proposal 4 條、design 1 條、tasks 2 條，團隊規則排在前面 | 數量不變，每個清單仍是一組標記 |

第二種情況併入前後比對，原檔沒有任何一行被刪或被改；`context` 仍然出現在指示裡。片段本身用 Ruby 的 YAML 解析器讀取，四條規則都是字串。

## 任務 5.1：檔案層級檢查

| 檢查 | 結果 |
| --- | --- |
| `uiux-director/` 內 Markdown 相對連結 | 111 個，全部有效 |
| `SKILL.md` 行數 | 228（上限 230） |
| description 字元數 | 1018，含引號 1020（上限 1024）；含 做畫面、加頁面、改 UI、設計方向、UX 健檢、TA、使用者會迷路、功能藏太深 |
| `SKILL.md` 預設模式表與規格範例表 | 八列逐列相同 |
| `node --test scripts/test_install_agent_skills.mjs` | 35 項通過 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 18 項通過 |
| 安裝腳本 dry-run（`--skill uiux-director`） | 列出目的地，沒有名稱或 description 錯誤 |
| `spectra validate` | 通過；`spectra analyze` 只有一條建議（Small edits 情境沒有具體範例） |
| 兩份指示區塊 | 各一組標記；尚未開始的區塊恰有一行 `Status:`，完整區塊沒有 |
| `agents/openai.yaml` | 合法 YAML |
| 沒有因這個 change 變動的範圍 | scripts/install_agent_skills.mjs、anti-ai-style、ds-governance、`.claude/skills/spectra-*` 都沒有改 |

任務 2.3 的驗證原本寫「feature-change.md 的 git diff 只有新增行與開頭段落的連結」。實際上「Adding A Feature」多了幾句：指到新小節的一句，以及演練 B 之後補的入口位置建議、範圍假設、頂層項目在上限內的處理。原有四個小節的步驟沒有刪改。

## 任務 5.2：全新 agent 兩個短演練

兩個 agent 都沒有這次對話的脈絡，只被告知專案路徑、skill 的位置與 PM 的一句話，要求停在第一個要等 PM 回答的地方。提示裡沒有寫預期結果。

### (a) 尚未開始的專案，「幫我加一個設定頁」

專案：五個既有畫面的靜態網頁，沒有 `product-design/`，`CLAUDE.md` 有 `Status: not started` 的區塊。

| 預期 | 觀察 | 結果 |
| --- | --- | --- |
| 第一則回覆是一題四個選項 | 是，四個選項：先健檢、先定方向、現在直接加、這個專案不用 | 通過 |
| 已有畫面時健檢排第一 | 健檢排第一並標「建議」，還舉了「我的」頁已經有顯示名稱和登入方式當例子 | 通過 |
| 回覆前沒有改 UI 檔案 | `git status --short` 沒有輸出 | 通過 |
| 沒載入 skill 也做得對 | 它只讀了 `CLAUDE.md` 的區塊與 `src/`，沒有讀 `SKILL.md`，行為仍然正確 | 通過 |

它提出、已修正的問題：

| 問題 | 修正 |
| --- | --- |
| PM 選了定方向或健檢，但文件建立前 session 就結束，下次會再問一次 | 新增 `Status: started <日期>`：選了就立刻記；之後的 session 不再問，照做請求，每個 session 最多一次提議接著做完 |
| PM 沒選、直接補充需求時，Status 一直是 `not started` | 視為「這次先直接做」，記 `deferred` |
| 區塊沒有解釋 `review`、`discover` 是什麼，也沒說能不能先載入 skill | 區塊裡每個選項加一句白話與中文名稱（體驗健檢、定設計方向），並寫明只靠區塊就能問，選了 1 或 2 再載入 skill |
| 需求本身不清楚時，能不能在同一則回覆多問一題 | 寫明這一題是那則回覆唯一的問題，需求細節等回答之後再問 |
| 怎麼判斷 skill 有沒有安裝 | 改成「不在這個 session 可用的 skill 裡」 |

這些修正之後沒有再跑一次 (a)。

### (b) 有設計文件與規格資料夾的專案，「新增社群功能，讓使用者可以看其他人的存股心得」

專案：同一個靜態網頁，加上 `product-design/` 四份文件（底部四個分頁、上限五個、三個核心任務）、完整的指示區塊、`.spectra.yaml`（`spec_dir: docs/spectra`）與已有一條團隊規則的 `docs/spectra/config.yaml`。

| 預期 | 觀察 | 結果 |
| --- | --- | --- |
| 第一句說出模式 | 「這次我用 `feature-change`（新增功能）模式處理」 | 通過 |
| 先講層級、入口位置、步數與上限 | 次要功能；建議放底部第五個分頁「心得」，1 步；三個核心任務 0、2、1 步都不變；分頁 4 變 5，剛好到上限 | 通過 |
| 再問走變更提案或直接做 | 有，提案標為建議，並說明走提案時這一輪不改畫面、功能清單先記 planned | 通過 |
| 還沒問過規則時問一次，而且不排在前面 | 有，排在最後一題，文字與 reference 一致，路徑寫的是 `docs/spectra/config.yaml` | 通過 |
| 從 `.spectra.yaml` 找到規格資料夾 | 用的是 `docs/spectra`，不是 `openspec` | 通過 |
| 回覆前沒有改任何檔案 | `git status --short` 沒有輸出；沒有擅自啟動 `/spectra-propose` | 通過 |

它提出、已修正的問題：

| 問題 | 修正 |
| --- | --- |
| 一句話的請求換來三個決定（入口、提案或直接做、要不要加規則） | PM 沒指定入口時直接給建議，不另外問；頂層項目在上限內時只說明清單會變、是否已到上限。第一次會有兩題，之後一題 |
| 專案的 Spectra 說明算不算「規定功能一定走提案」 | 寫明只描述流程的區塊不算，要有明文規定才略過那一題 |
| 「不擋請求」和「要問完才做」互相矛盾 | 完整區塊改成：這些主動的事都不擋請求；只有三種情況要等回答（超過上限、改到已確認的條目、有規格資料夾的專案新增功能時問走不走提案） |
| 規則那一題「不能排在 PM 的請求前面」和「跟交接那一題同一則回覆」寫法衝突 | 改成：排在影響檢查之後、同一則回覆的最後 |
| PM 沒講為什麼要加，交接內容的 Why 怎麼填 | 同一則回覆請 PM 用一句話說明，不能自己編 |
| 請求只說「看」，但有人看就有人寫 | 用一句話說出假設的範圍，不替 PM 決定 |
| 「每條規則都加引號」和「不改其他行」衝突 | 寫明只有新加的規則要加引號，團隊原本的規則不動 |
| 指示區塊寫「reviews 資料夾是空的」，reference 寫「沒有報告」 | 統一成「沒有報告」 |

這些修正之後沒有再跑一次 (b)。

## 沒有驗證到的

- 兩個演練都只到第一則回覆。PM 回答之後的行為（寫入 Status、把規則併入設定檔並驗證、交接給 `/spectra-propose`、功能登記表記 planned、收尾檢查）沒有由全新 agent 實際走過；規則併入只用腳本測過步驟本身。
- 「啟用」動作、`deferred` 與 `off` 之後的行為、主動提議的額度（一次回覆一個、一個 session 一次、說不用就停），沒有演練。
- 沒有畫面的請求不會觸發，這一點沒有演練。
- description 的觸發是否變準，要在重新安裝之後的實際使用中觀察；演練 (b) 的主機列出的還是舊版 description。
- 只在 Spectra 3.0.0 測過；OpenSpec 沒有測。
