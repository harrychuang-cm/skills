## Context

`uiux-director` 現在靠三件事被用到：description 比對到關鍵詞、`product-design/` 第一次建立後寫進 `AGENTS.md`／`CLAUDE.md` 的指示區塊、以及 skill 已經在跑的時候的內部提醒（文件過期、三個畫面還沒給設計師看）。前兩件事都要 PM 先講到設計相關的詞，或專案先跑過一次 `discover`／`review`。PM 平常說的是「加一個頁面」「改這個畫面」，沒有任何一句會帶到 skill。

用 Spectra 的專案另外有一套變更流程（提案、設計、規格、任務、驗證、封存）。現有規格只規定「既有規格用連結、不複製」，沒有規定變更提案要看體驗地圖，也沒有規定變更做完要回頭更新 `product-design/`。

實作前已在暫存專案用 Spectra 3.0.0 確認的事實（2026-12-03 量測）：

- 規格資料夾不一定叫 `openspec/`。新專案初始化在 `docs/spectra/`，位置寫在專案根目錄 `.spectra.yaml` 的 `spec_dir`；沒有這個欄位時是 `openspec/`。
- `<規格資料夾>/config.yaml` 的 `rules:` 以 `proposal`、`design`、`specs`、`tasks` 為鍵，內容會出現在 `spectra instructions <artifact> --json` 的 `rules` 欄位；`context:` 會出現在每一種 artifact 的指示裡。
- `spectra instructions apply` 的輸出不帶 `rules` 也不帶 `context`，所以實作、驗證、封存階段看不到 config 規則。
- 規則清單中間的 YAML 註解不影響解析；`spectra update` 不會改 `config.yaml`。
- `config.yaml` 只要有一處格式錯誤（縮排錯，或規則文字含 `: ` 而沒有加引號），Spectra 不報錯、`spectra validate` 也照樣通過，但所有規則一起消失，包含團隊自己寫的。
- `spectra config` 管的是使用者層級的設定檔，不是專案的 `config.yaml`。

限制：`SKILL.md` 不超過 230 行（目前 223）、description 不超過 1024 字元（目前 1023）；不修改 `anti-ai-style`、`ds-governance`、任何 `/spectra-*` skill 與 scripts/install_agent_skills.mjs。

## Goals / Non-Goals

**Goals:**

- PM 沒講到設計相關的詞，只要請求會改到使用者看得到的畫面，AI 就照設計方向做，並在對的時機提醒。
- 從沒用過這個 skill 的專案，第一次碰到畫面工作會被問一次，之後不再重複問。
- 主管可以先替專案啟用，不必自己先跑完訪談。
- 用 Spectra／OpenSpec 的專案，變更提案會寫出體驗影響，變更做完會更新 `product-design/`，兩邊用變更名稱互相找得到。
- 沒有規格資料夾的專案行為完全不變。

**Non-Goals:**

- 不做 Claude Code hooks。Hook 只有 Claude Code 有，Cursor 與 Codex 用不到，而且會真的攔住請求，和「只建議不阻擋」衝突。
- 不做「健檢發現自動變成變更提案」。這條延後，先看交接流程實際好不好用。
- 不改安裝腳本。腳本是所有 skill 共用的，沒有單一 skill 專屬文字的機制；要加屬於另一個 change。
- 不改 `/spectra-*` skill，也不把 Spectra 登記成相依。收尾檢查靠任務清單落實。
- 不讓主動提醒變成阻擋：不新增任何「沒做就不能繼續」的條件。
- 不記「永久不要提醒」這種跨 session 的偏好；提醒的條件本身會隨專案狀態消失（做過健檢就不再提議健檢）。

## Decisions

### 適用範圍以「使用者看不看得到」為界線

skill 沒被點名時是否適用，只看一件事：這個請求會不會改到使用者看得到的東西。

- 適用：新增或更動畫面、頁面、對話框、流程、導覽、功能入口、狀態畫面（空、載入、錯誤），以及畫面上的文案與樣式。
- 不適用：後端、資料模型、API、腳本、測試、建置、沒有畫面變化的重構與效能調整、文件。
- 混合的請求只對畫面的部分適用。

改文案、調間距這類小修改屬於適用範圍，但只是照設計方向做，不提議、不開變更。

description 改寫成先講這條界線，再列能力，並加上日常說法（做畫面、加頁面、改 UI）。原本的「Use when a PM starts from an idea…」一句由這條界線取代，騰出字元。

替代方案：列舉更多觸發詞。沒採用，因為 PM 的說法列不完，界線講清楚比加詞有效，而且字元上限只有 1024。

### 第一次碰到畫面工作只問一次，答案記在指示區塊的 Status

專案沒有 `product-design/PRODUCT_BRIEF.md`、PM 沒點名 skill、請求是做或改畫面或增刪功能時，先問一題，四個選項，建議的放第一個（專案沒有畫面時建議先定方向，已有畫面時建議先健檢）：

| 選項 | 結果 | 記錄 |
| --- | --- | --- |
| 先定方向 | 進 `discover`，方向定了再做原本的請求 | 立刻記 `Status: started <日期>`；文件建立後由完整的指示區塊取代 |
| 先健檢現有畫面 | 進 `review` | 同上 |
| 這次先直接做 | 照專案既有的 token 與元件、基本規則做完請求，不寫 `product-design/` | `Status: deferred <日期>` |
| 這個專案不用 | skill 停手，請求照一般方式做 | `Status: off <日期>` |

`deferred` 之後不再問，只在一個 session 最多一次、在回覆最後用一句話提醒還沒有設計方向。`off` 之後完全不提，PM 點名才用。`started` 是演練後補上的：PM 選了定方向或健檢，但 `product-design/` 還沒建立 session 就結束時，原本的設計會在下一個 session 再問一次，違反「只問一次」；記成 `started` 後不再問，照做請求，每個 session 最多一次用一句話提議接著做完。PM 沒選、直接補充需求時，視為「這次先直接做」。這一題是那則回覆裡唯一的問題，需求的細節等回答之後再問。

答案寫在已存在的 `AGENTS.md`／`CLAUDE.md`。兩個檔都沒有時不為了記一個「先不要」去建檔，也不多問一題，只說一句這個選擇不會被記住。主機沒辦法問問題時，直接做請求、說一句目前沒有設計方向、不改 Status。

PM 點名 skill、或請求本身就是定方向／健檢時，不出現這一題，照現有的模式判斷走。

替代方案：先做完再提議定方向。沒採用，因為方向定了之後剛做的畫面要重做，先問一題比較省。

### 啟用動作只寫指示區塊，不改安裝腳本

PM 或主管說「在這個專案啟用 uiux-director」（或 enable、set up）時，這是設定動作，不是六個模式之一：不訪談、不建 `product-design/`，只把 `Status: not started` 的區塊寫進已存在的 `AGENTS.md`／`CLAUDE.md`（兩個都沒有時照現有規則問要建哪一個），並告訴對方把檔案 commit 之後，團隊每個人的 AI 都會在第一次碰到畫面工作時提出。專案已經有 `product-design/` 時，啟用等於補寫完整區塊。

替代方案：安裝腳本在 `--scope project` 時自動寫區塊。沒採用，理由見 Non-Goals。

### 指示區塊分兩種：尚未開始與已有設計文件

兩種區塊用同一組標記 `<!-- uiux-director:START -->`／`<!-- uiux-director:END -->`，一個檔案永遠只有一個區塊。

- 尚未開始的區塊來自 assets/agent-pointer.setup.snippet.md：一行 `Status:`（`not started`、`started <YYYY-MM-DD>`、`deferred <YYYY-MM-DD>`、`off <YYYY-MM-DD>`）加上每種狀態該怎麼做。區塊自己講得完，agent 沒載入 skill 也知道要提議。
- 已有設計文件的區塊來自 assets/agent-pointer.snippet.md：保留現有內容，加上三件事：改到使用者看得到的東西時，不必被要求就用對應的模式（畫面用 `build`、增刪搬移功能用 `feature-change`）；主動的時機；沒裝 skill 時照區塊裡的規則做並說明沒跑 skill 的檢查。

`product-design/` 建立後，完整區塊取代尚未開始的區塊。重寫尚未開始的區塊時保留原本的 Status 值，除非這次動作就是要改它。

### 主動提議共用兩句建議的額度，一次回覆最多一個

已有設計文件時，除了既有的兩個（文件過期十次提交、三個畫面還在等設計師），新增一種提議：

| 時機 | 條件 | 提議 |
| --- | --- | --- |
| 畫面累積 | `product-design/reviews/` 沒有任何報告，而且 `EXPERIENCE_MAP.md` 的 Screens And States 有五個以上畫面 | 一句話提議 `review` |
| 上線前 | PM 提到上線、發版、送審、demo、交接，而且七天內沒有健檢報告（看報告檔名的日期） | 一句話提議 `review`；團隊有設計師且 Designer check 還是 `waiting` 時改提 `designer-check` |

規則：提議算在 `build` 既有的「最多兩句建議」裡；一次回覆最多一個提議，多個同時成立時依序取第一個：文件過期、上線前、等設計師、畫面累積；同一種提議一個 session 只提一次；PM 說不用提醒，這個 session 就不再提。提議永遠放在做完的結果後面，不擋請求。

「五個畫面」「七天」是預設的門檻，沒有實測依據；寫在 references/proactive-use.md 一個地方，日後依使用回饋調整。

### 規格資料夾用 .spectra.yaml 的 spec_dir 判斷，連結是選用的

規格資料夾＝目標專案根目錄 `.spectra.yaml` 的 `spec_dir`（有設定時），否則 `openspec/`。只有 `<規格資料夾>/config.yaml` 存在時才適用這個 change 的連結行為；不存在時 skill 完全照原本的方式運作，不提 Spectra。

不寫死 `openspec/`，因為 Spectra 3.0.0 的新專案在 `docs/spectra/`。OpenSpec 專案用同樣的 `config.yaml` 格式，但這次只在 Spectra 上實測；reference 會寫明其他工具要先確認規則有出現才算數。

### 規則寫進 config.yaml 的 rules，放在註解標記之間

要讓「之後的變更提案」不靠人記得就帶上體驗影響，唯一每次產生 artifact 都會被讀到的地方是 `config.yaml` 的 `rules:`。

- 內容來自 assets/spec-rules.snippet.yaml，三組：`proposal`（動到畫面、導覽或功能入口時寫出體驗影響；沒有時寫 `Experience impact: none`）、`design`（用連結指到 `product-design/` 的條目，不複製）、`tasks`（體驗影響不是 none 時，任務清單最後要有三項收尾任務）。
- 每一組的項目夾在 `# uiux-director:START` 與 `# uiux-director:END` 兩行註解之間，放在團隊既有規則的後面。重跑只替換標記之間的項目。
- 每一條規則都是雙引號字串，因為沒加引號的冒號會讓所有規則失效。
- 寫入前先問，說明這會影響之後每一個變更提案、通常由管規格流程的人決定。答案記在 `DECISION_LOG.md` 標題下的 `Spec rules:` 一行（`added <日期> (<路徑>)` 或 `declined <日期>`）；沒有這一行代表還沒問。拒絕後不再問。PM 說要先問別人時，不寫這一行，開一筆 Open Question。
- 寫入後一定要驗證：有現成的變更時跑 `spectra instructions proposal --change <名稱> --json`，確認 `rules` 同時有團隊原本的規則與新加的；沒有變更可測時用主機上有的 YAML 解析器讀回來。規則變少或讀不到時，還原成寫入前的內容並回報。兩種都做不到時，說明沒有驗證。
- 詢問的時機：`discover` 的 Pointer 步驟，或第一次 `feature-change` 做完影響檢查之後（和「走提案或直接做」同一則回覆），先到的那個。不放在 `feature-change` 一開始，因為那會讓一個設定問題擋在 PM 的請求前面；`review` 交回報告時已經有好幾個問題，也不在那裡問。

替代方案一：寫在 `context:`。沒採用，`context:` 是一整段文字，沒辦法只替換自己的部分，而且會出現在不相關的 artifact。替代方案二：只寫在 `AGENTS.md`／`CLAUDE.md`。沒採用，產生提案時 `/spectra-propose` 以 `spectra instructions` 回傳的規則為準，指示檔的文字容易被忽略。

### 收尾檢查靠任務清單落實，不改 /spectra-* skill

實作、驗證、封存階段看不到 config 規則，所以「做完要更新體驗地圖」不能靠規則在那個階段出現。做法是在提案階段用 `tasks` 規則要求任務清單最後有三項收尾任務：

1. 更新 `product-design/EXPERIENCE_MAP.md`（Feature Registry、Screens And States、受影響核心任務的目前步數）。
2. 渲染有變動的畫面、重數受影響核心任務的步數、跑 `uiux-director` 的工藝清單；沒裝 skill 或不能渲染時寫明略過。
3. 在 `product-design/DECISION_LOG.md` 加一筆，寫上變更名稱。

這三項進了 tasks.md，`/spectra-apply` 就會做，`/spectra-verify` 會檢查有沒有做，沒勾完也封存不了。skill 這邊在 references/spec-changes.md 寫清楚這三項任務各自要做到什麼（Closing A Change），PM 也可以直接說「封存前幫我檢查設計」來跑。重數的步數和提案寫的不一樣時，回報差異，不默默改數字。

### feature-change 交接給變更提案，功能登記表先記 planned

`feature-change` 做完影響檢查（超過上限時等 PM 選完方案）之後，專案有規格資料夾時問一題：走變更提案（建議），或現在直接做。PM 在這個 session 回答過就沿用，不每次問。專案的指示檔已經規定所有功能都要走變更時，照規定，不問。

走變更提案時：

- 整理交接內容：做什麼、為什麼（PM 的原話）、完成條件、層級、入口位置、受影響核心任務的前後步數、頂層導覽項目的前後數量、PM 選的方案、要連結的設計方向條目（檔名與標題）、三項收尾任務。
- 交給專案的提案步驟（Spectra 專案是 `/spectra-propose`）；主機沒有這個步驟時把內容給 PM。`feature-change` 這時不改 UI，畫面在變更實作時依 `build` 的規則做。
- Feature Registry 新增一列 `planned`，Notes 寫 `change: <變更名稱>`；移除或搬移則在原列的 Last change 註明已排入哪個變更。`DECISION_LOG.md` 加一筆，寫 PM 的理由與變更名稱。收尾時 `planned` 改成 `active`（或 `removed`）。

`planned` 是 Feature Registry 新增的第四個狀態值。

哪些事走變更：新增、移除、搬移功能，改導覽模式。哪些不走：`build` 的畫面調整、文案、間距、`fix` 的純 UI 修正、`discover`／`review`／`designer-check` 產生的文件。團隊另有規定時以團隊為準。

### 一件事只放一個地方，用變更名稱互相指到

- `product-design/`：使用者是誰、設計方向、導覽與步數、設計決定與理由。
- 規格資料夾：功能的行為、這次變更為什麼做、怎麼做、任務。
- 互相指到的方式：`DECISION_LOG.md` 的紀錄與 Feature Registry 的 Notes 寫變更名稱；變更的 proposal 與 design 寫 `product-design/` 的檔名與標題。任何一邊都不複製另一邊的內容。

這是既有需求「Existing specifications are linked, not copied」的延伸，該需求不修改。

### Agent Instruction Pointer 的步驟搬到 references/proactive-use.md，SKILL.md 維持 230 行內

`SKILL.md` 現有的 Agent Instruction Pointer 小節（四個步驟）搬進新的 references/proactive-use.md，和適用範圍、第一次詢問、啟用、兩種區塊、提議的時機與額度放在一起。`SKILL.md` 只留一個短小節說明什麼時候讀它。規格變更的連結全部放 references/spec-changes.md，`SKILL.md` 只在 Feature Change 與 Discover 的 Pointer 步驟各加一句指過去。

## Implementation Contract

**行為（完成後觀察得到的）**

- 在沒有 `product-design/`、指示檔有 `Status: not started` 區塊的專案，對 AI 說「幫我加一個設定頁」，第一則回覆是一題四個選項的詢問，還沒有改任何 UI 檔案。
- 同一個專案把 Status 改成 `deferred 2026-12-03` 後說同一句話，AI 直接做，回覆最後最多一句提醒沒有設計方向。改成 `off 2026-12-03` 後，回覆不提 skill。
- 對 AI 說「在這個專案啟用 uiux-director」，結果是指示檔多一個 `Status: not started` 區塊、沒有 `product-design/` 資料夾、沒有訪談問題。
- 在有 `product-design/` 與規格資料夾的專案說「新增社群功能」，回覆先講層級、入口位置、步數與是否超過上限，然後問要走變更提案還是直接做。
- 同意加規則後，`<規格資料夾>/config.yaml` 的 `rules.proposal`、`rules.design`、`rules.tasks` 各多出一組夾在標記之間的項目，原有規則還在；`spectra instructions proposal --change <名稱> --json` 的 `rules` 同時列出兩者；再跑一次後每個清單仍只有一組標記。
- 沒有規格資料夾的專案，任何模式的回覆都不提 Spectra、OpenSpec 或變更提案。
- 「幫我改 API 的回傳欄位」這類沒有畫面的請求，不觸發 skill、不出現提議。

**檔案與資料格式**

- assets/agent-pointer.setup.snippet.md：以 `<!-- uiux-director:START -->` 開頭、`<!-- uiux-director:END -->` 結尾，含一行 `Status: not started`，並說明三種狀態各自的做法與不適用的工作。
- assets/agent-pointer.snippet.md：同一組標記；保留現有內容，新增「不必被要求就用對應模式」、主動時機、沒裝 skill 時的做法、有規格資料夾時變更要寫體驗影響。
- assets/spec-rules.snippet.yaml：合法 YAML；`rules` 下有 `proposal`、`design`、`tasks` 三個清單；每個清單的項目都是雙引號字串，夾在 `# uiux-director:START` 與 `# uiux-director:END` 之間。
- `DECISION_LOG.md` 模板：`Designer:` 之後、空一行，可有 `Spec rules: added <YYYY-MM-DD> (<path>)` 或 `Spec rules: declined <YYYY-MM-DD>`；問過之前不寫這一行。
- `EXPERIENCE_MAP.md` 模板：Feature Registry 的 Status 多一個 `planned`，說明它代表已排入變更、尚未做出來，Notes 寫 `change: <name>`。
- references/proactive-use.md 與 references/spec-changes.md：`SKILL.md` 的 Resource Map 各有一行。
- `SKILL.md`：description 含 做畫面、加頁面、改 UI 與既有規格要求的 設計方向、UX 健檢、TA、使用者會迷路、功能藏太深；預設模式表與規格的範例表逐列一致。

**失敗與略過**

- 兩個指示檔都沒有而 PM 選「先直接做」或「不用」：不建檔，說一句不會被記住。
- 主機不能問問題：做請求，說一句沒有設計方向，不改 Status。
- `config.yaml` 寫入後驗證失敗：還原成寫入前的內容，回報原因，`Spec rules:` 不寫 `added`。
- 沒有 Spectra CLI 也沒有 YAML 解析器：寫入後說明沒有驗證。
- 收尾時重數的步數與提案不同：在回覆與 `DECISION_LOG.md` 寫出差異，體驗地圖記實際數字。

**驗收**

- `wc -l uiux-director/SKILL.md` 不超過 230；description（含引號內文字）不超過 1024 字元。
- uiux-director 內所有 Markdown 相對連結都指到存在的檔案。
- `node --test scripts/test_install_agent_skills.mjs` 35 項通過；`node --test uiux-director/scripts/test_color_check.test.mjs` 18 項通過；`node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --dry-run` 不報名稱或 description 錯誤。
- 暫存 Spectra 專案中，把 assets/spec-rules.snippet.yaml 併入「空的 config」與「已有團隊規則的 config」兩種情況，`spectra instructions proposal|design|tasks --json` 的 `rules` 都列出預期項目；重複併入後每個清單只有一組標記。
- 全新 agent 兩個短演練：尚未開始的專案收到「幫我加一個設定頁」；有設計文件與規格資料夾的專案收到「新增社群功能」。各自停在第一個要等 PM 回答的地方，回報它會送出的回覆。
- `spectra validate add-uiux-director-proactive-spectra-bridge` 通過。

**範圍**

- 範圍內：uiux-director 資料夾內的 SKILL.md、references、assets、README、agents/openai.yaml，以及 repo 根目錄 README 中 uiux-director 的段落。
- 範圍外：scripts/install_agent_skills.mjs、其他 skill、`/spectra-*` skill、Claude Code hooks、健檢發現轉提案、說明頁 artifact 與重新安裝（實作完成後另外做，不屬於這個 change 的任務）。

## Risks / Trade-offs

- [觸發太寬，PM 覺得每次做畫面都被打擾] → 第一次詢問一個專案只問一次；小修改只套用方向不提議；提議一次回覆最多一個、一個 session 每種一次；`off` 之後完全不提。
- [description 講「不必點名就適用」後，在不是產品的 repo（例如這個 skills repo）也被載入] → 第一次詢問有「這個專案不用」，記成 `off` 後不再出現；沒有指示檔的專案只會多一句話。
- [`config.yaml` 寫壞會讓團隊所有規則靜默失效] → 規則一律雙引號；寫入後必驗證、失敗就還原；先問再寫。
- [規則對不改畫面的變更也會被讀到] → `proposal` 規則第一句就是條件，沒有畫面影響時只寫一行 `Experience impact: none`，其餘規則略過。
- [`planned` 的功能一直沒做，登記表留著過期的列] → 既有的文件過期檢查與 `review` 會把登記表對回程式碼；Notes 有變更名稱可以查它是否還在進行。
- [五個畫面、七天這兩個門檻沒有實測依據] → 只寫在 references/proactive-use.md 一處，標明是預設值。
- [只在 Spectra 3.0.0 驗證過規則的呈現方式] → reference 寫明版本；其他工具要求先確認規則出現，否則說明未驗證。
- [`deferred` 的專案每個 session 都會被提醒一句] → 一句、放最後、每個 session 一次；PM 定了方向或選 `off` 就消失。
