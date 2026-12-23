## Context

`uiux-director` 交棒給其他 skill 的規則寫在兩個地方：三個 companion（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`）寫在 `SKILL.md` › Companion Skills 與 `references/companion-skills.md`，其餘 cm-skills 的 skill 列在 `references/skill-routing.md`。`SKILL.md` 明寫「Never `--force`, and no skill that file does not name.」，所以 cm-skills 以外的 skill 一律不會被使用。

前置 change：`slim-uiux-director-reading-lists` 先做。它會縮短 Every Mode、把 `build` 的上限調回 90,000、新增 `build-small` 清單，並把 `project-memory.md` 的 Without The Script 改成獨立段落 The Status Check Without Node。這個 change 開始時要重新量一次下列數字。

現況與限制（2026-12-23 在 `main` 量測，前置 change 之前）：

- `SKILL.md` 230 行、44,478 字元；一致性測試的上限是 230 行、44,500 字元，只剩 22 字元。
- `node uiux-director/scripts/reading-list.mjs --sizes`：Every Mode 25,873／26,000、`build` 91,948／92,000、`route` 33,753／34,500。Every Mode 已經含 `proactive-use.md › Offers` 與 `companion-skills.md › Is A Companion Present`，這兩段每多一個字，每份模式清單都會多一個字。
- 規格「Reading list by mode」寫的是 `build` 加 Every Mode 不超過 90,000，實測 91,948 已經超過；由前置 change 處理。
- 規格規定 `reading-list.mjs` 只讀 skill 自己的資料夾，所以它不能讀專案的登記檔。
- `project-memory.mjs status` 每次對話第一次跑模式時會執行，它已經讀專案（`walk`、`readRoute`、`readDeclinedOffers`），並印出 `skill route` 一行。
- skill 路線圖（change `add-uiux-director-skill-route`）已合併到 `main` 但還沒封存：`Skill offers declined:` 行、Offers 第 4 列、`readRoute` 都在 `main` 的程式與 references 裡，規格還沒合併到主 spec。
- 一致性測試要求 `SKILL.md` 連結每一個 references 檔與每一個非測試腳本，並在 Resource Map 列出每個產品文件的範本。

## Goals / Non-Goals

**Goals:**

- 團隊可以在專案裡登記自己的 skill，說清楚它在哪一步用、什麼條件下用、交給它什麼、做完怎麼接回來。
- 團隊可以用自己的 skill 取代內建的 companion 或 On Demand skill，也可以停用內建 skill；狀態檢查每次都顯示取代與停用。
- director 發現「已安裝但沒登記」的 skill 正好涵蓋這次的工作時，用一句話問要不要登記。
- 原本的保護規則不變：只用已安裝的、不安裝未知名稱、已確認的設計決定最優先、模式的禁止事項照舊。
- 沒有登記檔的專案，行為和現在完全一樣。

**Non-Goals:**

- 使用者層的登記檔（例如 `~/.claude/` 底下一份所有專案共用的清單）：每個專案用的 skill 不同，使用者決定只做專案層。
- 安裝第三方 skill，或從登記檔觸發任何安裝。
- `designer-check`、`handoff`、`story` 的接入點：這三個模式不改畫面，目前沒有需要插入 skill 的步驟。
- 把 `skill-routing.md` 改寫成登記檔格式：內建清單維持原樣，取代與停用直接用它的名稱，不搬資料。
- 不登記就自動判斷並使用已安裝的 skill。
- 修改其他 skill、`scripts/install_agent_skills.mjs`、`scripts/skill-dependencies.json`。
- 同步到 `harrychuang/cursor-skills` 公開版。

## Decisions

### 登記檔只放在專案的 product-design/SKILLS.md

登記檔是 `product-design/SKILLS.md`，和其他設計文件一起 commit，團隊共用。範本是 `uiux-director/assets/SKILLS.template.md`。

理由：每個專案用的 skill 不一樣（使用者的決定）；`product-design/` 本來就是 director 的記憶，放在這裡，換人接手或換 agent 都讀得到。

替代方案：放在 skill 資料夾裡——重裝或 `--force` 會被覆蓋，而且所有專案共用；放在 `AGENTS.md`／`CLAUDE.md` 的受管區塊——那是 director 寫的指引，不是團隊的決定，而且多個 agent 的指引檔要同步。

### 一個 skill 一個段落，欄位用固定英文名稱

每個 skill 是一個 `## <skill 名稱>` 段落，底下是 `- <欄位>: <值>` 的清單。欄位名稱固定用英文，讓腳本可以解析；值用文件語言（`DECISION_LOG.md` 的 `Document Language:`）。

理由：七、八個欄位的表格在 Markdown 裡太寬、難以編輯；段落加清單讓人和 AI 都容易讀，也容易用 diff 看出改了什麼。

替代方案：YAML 或 JSON——對 PM 和設計師不友善，而且 `product-design/` 其他文件都是 Markdown。

### 九個接入點對應 SKILL.md 的步驟

接入點是固定的詞彙，每個都指向 `SKILL.md` 裡一個已經存在的步驟（見 Implementation Contract 的接入點表）。一致性測試檢查：`skill-registry.md` 的接入點表、`project-memory.mjs` 裡的接入點清單、`SKILL.md` 的步驟名稱三者一致。

理由：「何時用」要可靠，就不能只靠一句自由文字。固定接入點讓 director 在流程裡有明確的時間點去查看登記檔；新增接入點時必須同時改這三處，不會悄悄失效。

替代方案：只用 `When` 自由文字讓 AI 隨時判斷——每個步驟都要重新判斷所有登記的 skill，容易漏掉也容易誤用；讓 skill 自己在它的 frontmatter 宣告接入點——第三方 skill 不會知道 `uiux-director` 的存在。

### 接入點加條件決定何時用，每個接入點每次最多兩個

director 走到某個接入點時，只看 `Slots` 含這個接入點、`Status: active` 的條目，再判斷它的 `When` 是否符合這次的工作；符合才讀那個 skill 的 `SKILL.md`（同一次對話只讀一次）。同一個接入點在一次回覆裡符合的條目超過兩個時，用檔案裡排最前面的兩個，其餘在回覆裡用一句話列名（`review` 寫進報告的 Limits）。不確定 `When` 是否符合時不使用。

理由：每多讀一份第三方 `SKILL.md` 就多佔 context，而 `build` 清單已經接近上限。「兩個」是政策選擇，沒有實測依據；驗證時若發現常常超過，再調整這條規則。

替代方案：不設上限——一次回覆可能讀進五、六份 skill 說明；每個接入點只准一個——圖表和無障礙這種互不衝突的 skill 會互相排擠。

### 取代與停用只作用在 skill-routing.md 列出的 skill

`Relation` 有三種值：

- `add`（預設）：在它的接入點和內建 skill 一起用。
- `replace <skill>`：`<skill>` 必須是 `skill-routing.md` › Companions 或 › On Demand 列出的 skill。被取代的 skill 原本會被使用的每個地方（例如 `anti-ai-style` 在 `build` 前與 `review` 第 5 步），改由這個 skill 執行，交給它的文件和原本相同；它的 `Slots` 可以另外再加。同一個 skill 只能被一個條目取代。
- `disable`：段落名稱本身就是 `skill-routing.md` 列出的 skill。被停用的 skill 不會被交棒、不會被提議、不會成為路線上的下一站，companion 檢查也不會為它跑安裝程式。被停用的 companion 改用它的 fallback（例如 `anti-ai-style` 改用 baseline rules），並照原本的規則說明。

有人直接點名要用一個被停用的 skill 時，照他的要求做，並用一句話說 `SKILLS.md` 停用了它，問要不要移除那個條目；不會自動改檔。

理由：使用者同意可以取代（決定 2）；限制取代對象，可以避免一個條目取代 director 自己的模式步驟。`SKILLS.md` 是團隊 commit 的檔案，所以點名使用時不自動改它，這和 `Skill offers declined:` 那行（個人的回答）不同。

替代方案：允許取代任何名稱——取代 `uiux-director` 或不存在的名稱沒有意義，只會造成混亂。

### 只用已安裝的 skill，登記檔不會觸發安裝

一個登記的 skill 存在的條件，和 companion 相同：它在這次對話可用的 skill 之中，或者它的資料夾裡有 `SKILL.md`。腳本會找兩個地方：`<skills folder>/<name>/`（`<skills folder>` 是放 `uiux-director/` 的資料夾），以及專案根目錄下的 `.claude/skills/`、`.cursor/skills/`、`.agents/skills/`。名稱含 `:` 的（plugin skill，例如 `figma:figma-use`）不會有資料夾，腳本標成 `host only`，由 agent 對照這次對話的 skill 清單判斷。

不存在時，在接入點略過它，並在回覆結尾用一句話列出這次對話中找不到的登記 skill（每次對話一次），不給安裝指令；如果那個名稱剛好是 cm-skills 的 skill，就照原本的 Installing On Demand 處理。

理由：`SKILLS.md` 會跟著 repo 被 clone，如果登記檔能觸發安裝，任何 repo 都能讓 director 在使用者電腦上裝東西。

### 登記的 skill 和 companion 同在 Authority 第 4 層，模式的禁止事項照舊

登記的 skill 的規則在 Authority 第 4 層，和 companion 一樣：已確認的設計決定、設計證據、對話中的要求都比它優先；有衝突時要說出來，不能默默照它做。接入點所在模式的禁止事項同樣約束它：`review` 不改 UI 原始碼；`fix` 與 `build` 不改資料結構、狀態管理、API 呼叫、事件處理邏輯。登記的 skill 的指示如果會越過這些界線，就不做那一部分，標記為需要工程確認，或者改成 `on-request` 交棒。

### 解析與檢查放進 project-memory.mjs，不新增腳本

`project-memory.mjs` 新增匯出函式 `readSkillRegistry(text)`、`checkSkillRegistry(entries, context)`、`findUnregisteredSkills(context)`、`applyRegistryToRoute(route, entries)`，`status` 多印一行 `project skills`，並新增 `skills <project root>` 子命令。

理由：`SKILL.md` 必須連結每一個腳本，只剩 22 字元；而且狀態檢查本來就在每次對話第一次跑模式時執行，放在這裡就不用多一個步驟。

替代方案：新增 `scripts/skill-registry.mjs`——結構比較乾淨，但要在 `SKILL.md` 多一個連結，agent 也要多跑一個指令。

### 閱讀清單用情況列載入，reading-list.mjs 不讀專案

`reading-list.md` 的 Every Mode 情況表加三列：

- 狀態檢查的 `project skills` 列出 active 條目 → `skill-registry.md` 的 Slots、Using Registered Skills、Replacing And Disabling。
- 有人要登記、修改、暫停或移除 skill，或有條目的格式有問題 → 再加上 The Registry File 與 Registering A Skill。
- 有未登記的已安裝 skill，而且這次回覆的工作是它的說明涵蓋的範圍 → `skill-registry.md` › Offering To Register。

沒有登記檔的專案不會載入這些段落，`build` 清單不會變大。

理由：規格規定 `reading-list.mjs` 只讀自己的資料夾；情況列本來就是「有這種狀況才讀」的機制。

### Skill offers declined 行保留原樣，不併入登記檔

`DECISION_LOG.md` 的 `Skill offers declined:` 行維持原本的意思：某個人說「這個專案不用再提議這個 skill」。未登記提議被回答「這個專案不用」時，也寫進這一行；`DECISION_LOG.template.md` 對這一行的說明從「路線上的 skill」擴大為「路線上的 skill 或未登記的已安裝 skill」。`disable` 則是團隊決定不用某個內建 skill。狀態檢查兩邊都會讀：在任一邊的 skill 都不會被提議。

理由：那一行屬於還沒封存的 `add-uiux-director-skill-route`，現有專案的紀錄裡可能已經有；併入登記檔需要搬資料，卻沒有好處。兩者的意思也不同：一個是「不要再問我」，一個是「我們不用它」。

替代方案（第一版對話裡的構想）：把 `Skill offers declined:` 併進 `SKILLS.md` 的 `disable`——會把「不要提醒」升級成「停用」，例如被拒絕提議的 `design-system-extractor`，以後有人直接要求整理設計系統時也會被當成停用。

### 未登記 skill 的提議排在 Offers 最後一列

`proactive-use.md` › Offers 加第 10 列「Installed skill not registered」：這次回覆的工作是某個已安裝、未登記的 skill 的說明涵蓋的範圍時，結尾用一句話問要不要登記。這一列排在所有提議之後；每次對話最多一次（整列一次，不是每個 skill 各一次）；小修改不提（範圍改成第 2 到 10 列）；說過「不用提醒」後不提。候選不包含 `skill-routing.md` 已經列出的 skill、`SKILLS.md` 已登記的、`Skill offers declined:` 上的。

理由：使用者同意主動提醒（決定 3）。一台電腦可能裝了幾十個和設計無關的 skill，所以只在「這次的工作正好是它涵蓋的」時才提，而且整列每次對話最多一次。

### SKILL.md 靠移走重複文字騰出空間

`SKILL.md` 需要新增：文件表一列 `SKILLS.md`、Authority 第 4 項提到登記的 skill、Companion Skills 那句話承認 `SKILLS.md`、Resource Map 連結 `skill-registry.md` 與範本。估計要多約 450 字元與 1 行（估計值，實作後用一致性測試的「SKILL.md stays within its limits」實際驗證）。騰出空間的方法，是把 references 已經重複寫過的文字移走，例如 Companion Skills 段落中 `figma-m3-variables` 的說明（`companion-skills.md` › `figma-m3-variables` 已有完整版本），以及 cm-skills 其他 skill 種類的括號列舉（`skill-routing.md` 已有完整版本）。上限不調高。

理由：`SKILL.md` 的上限是為了每次對話都讀它時的成本；之前的 change 也都是靠把文字移到 references 來守住上限。

### 登記內容是團隊的決定，但交出去的只限專案裡的檔案

`SKILLS.md` 的條目被當成團隊的交棒決定來執行；但 `Hand it` 只能指 `product-design/` 的文件或專案根目錄底下的路徑。不在專案裡的路徑，以及 `.env`、金鑰、憑證這類檔案，一律不交出去，並把該條目列為格式問題。

## Implementation Contract

### `product-design/SKILLS.md` 格式

```md
# Skills

## dataviz

- Slots: build.compose, review.checks
- When: 畫面上有圖表、KPI 數字卡或趨勢線
- Hand it: DESIGN_DIRECTION.md › System Color Roles; EXPERIENCE_MAP.md › Screens And States
- Returns: 圖表型式與配色
- Pick up: 新增的圖表色寫回 Token Plan，記一筆 log
- Relation: add
- Status: active
- Registered: 2026-12-23, engineering

## brand-guard

- Relation: replace anti-ai-style
- Status: active
- Registered: 2026-12-23, design

## storybook-product-prototype

- Relation: disable
- Status: active
- Registered: 2026-12-23, product
```

- 段落名稱是 skill 名稱，符合 `^[a-z0-9][a-z0-9:_-]*$`。
- 欄位：`Slots`（逗號分隔）、`When`、`Hand it`（分號分隔）、`Returns`、`Pick up`、`Relation`（`add` | `replace <skill>` | `disable`，沒寫等於 `add`）、`Status`（`active` | `paused`）、`Registered`（`<YYYY-MM-DD>, <area>`，只寫角色或區域，不寫 email）。
- 必填：`add` 需要 `Slots`、`When`、`Hand it`、`Returns`、`Pick up`、`Status`、`Registered`；`replace` 需要 `Relation`、`Status`、`Registered`，其餘欄位沒寫就沿用被取代的 skill 在 `skill-routing.md` 的寫法；`disable` 需要 `Relation`、`Status`、`Registered`。
- `paused` 的條目完全不作用，取代與停用也不作用。
- HTML 註解與 `#` 標題下的說明文字不解析。

### 接入點表

| 接入點 | SKILL.md 的步驟 |
| --- | --- |
| `discover.research` | Discover › 3. Research |
| `discover.direction` | Discover › 4. Direction |
| `build.before` | Build › 1. Read the direction（寫 UI 之前，`anti-ai-style` prevent mode 的時間點） |
| `build.compose` | Build › 2. Tokens and components 到 4. Motion |
| `build.check` | Build › 6. Look at the result |
| `review.checks` | Review › 5. Visual and design-system checks |
| `fix.recheck` | Fix › 3. Re-check |
| `feature-change.impact` | Feature Change：實作前的影響檢查（Add 的 tier、入口、深度說明） |
| `on-request` | 對方要求的正是 `When` 寫的事：不屬於任何模式，照 `skill-routing.md` › Using A Routed Skill 的「Present」列處理 |

### 格式問題

`checkSkillRegistry` 回傳 `{ name, problem }`，`problem` 是以下其中一個代碼：`unknown-slot`、`unknown-field`、`missing-field`、`bad-name`、`duplicate-entry`、`self`（段落名稱是 `uiux-director`）、`replace-target`（取代對象不在 Companions／On Demand）、`replace-twice`（同一個 skill 被取代兩次，第二個以後的條目算問題）、`disable-target`（停用的名稱不在 `skill-routing.md`）、`outside-project`（`Hand it` 指向專案外或憑證類檔案）、`bad-status`、`bad-relation`。有問題的條目不使用；其他條目照常使用。

### `status` 的 `project skills` 一行

```
project skills: 4 registered (dataviz: build.compose, review.checks; brand-guard replaces anti-ai-style; storybook-product-prototype disabled; a11y-check: build.check), 1 not found on disk (a11y-check), 1 problem (run skills for details); 4 installed skills not registered
project skills: none registered; 2 installed skills not registered
project skills: none registered
```

- 只有 `active` 而且沒有格式問題的條目計入 registered；`paused` 不列出。
- `not found on disk` 不含 `disable` 的條目（停用的 skill 本來就可以沒裝），也不含名稱有 `:` 的條目（那些標成 `host only`，只在 `skills` 子命令裡列出）。
- 這一行永遠不會讓 `due` 多出項目。
- 有條目需要判斷 `When` 時（active、沒有格式問題、有接入點、不是停用），下面多一行：`  judge an entry's When against this request first; when it does not hold, leave that skill's SKILL.md unread`。`skills` 子命令也印這一行。這是演練後加的：AI 先在這份輸出看到 skill 名稱，接著把登記規則和那些 skill 的說明放在同一個指令裡一起讀，等看到「條件符合才讀」時已經讀完了。
- `status --json` 多一個 `projectSkills`：`{ entries: [{ name, slots, when, handIt, returns, pickUp, relation: { kind, target }, status, registered, presence: "folder" | "host-only" | "not-found" }], problems: [{ name, problem }], unregistered: [{ name, folder, description }] }`。其他欄位不變。

### `skill route` 一行的調整

- 下一站的 skill 被 active 條目取代 → `next <replacing skill> (replaces <skill>; <原本的理由>)`，提議時說的是取代它的 skill。
- 下一站的 skill 被停用 → 結尾改成 `disabled in product-design/SKILLS.md, never offered`。
- 由 `applyRegistryToRoute(route, entries)` 處理，`readRoute` 的簽名與回傳值不變。

### `skills <project root>` 子命令

印出每個條目（名稱、接入點、關係、狀態、存在與否、問題；有接入點的條目下一行是它的 `When`）以及未登記 skill 清單（名稱、所在資料夾、說明的第一句，最多 160 字元）。不寫任何檔案，結束代碼為 0；專案根目錄不存在時，結束代碼為 1，和其他子命令相同。沒有 `SKILLS.md` 時印 `no product-design/SKILLS.md`，再印未登記清單。

### 未登記 skill 的掃描

掃描範圍和「存在」的判斷相同（`<skills folder>` 與專案的三個 skills 資料夾），只算裡面有 `SKILL.md` 的資料夾。排除：`skill-routing.md` 表格列首的每個 skill 名稱、`uiux-director`、`SKILLS.md` 的段落名稱、`Skill offers declined:` 上的名稱。說明取自那份 `SKILL.md` frontmatter 的 `description`。不讀其他資料夾，不搜尋整個硬碟。

### Companion 檢查

被 active 條目取代或停用的 companion 不算缺少：只有它缺少時，不跑安裝程式，也不說缺少。另一個 companion 缺少而需要跑 `--skill uiux-director --missing-only` 時，安裝程式可能會一併裝上被停用的 companion；這時在那一句話裡照實說出裝了哪些，不另外處理。

### 登記流程（不屬於任何模式）

觸發語句如「把 X 接進 uiux-director」「登記 X」「讓 director 用 X」「導入 skill」。

1. 確認 X 存在；不存在就說要先安裝，然後停止（X 是 cm-skills 的 skill 時，照原本的 Installing On Demand 處理）。
2. 讀 X 的 `SKILL.md`，擬一份條目：從接入點表選接入點，用文件語言寫 `When`、`Hand it`、`Returns`、`Pick up`；對方說要取代或停用時，就寫成那種關係。
3. 在對話中顯示這份條目，只問一個問題：照這樣登記嗎？還沒有記錄文件語言時，同一則訊息裡一起問。
4. 對方說好之後：沒有 `SKILLS.md` 就從範本建立，寫入條目，在 `DECISION_LOG.md` 加一筆紀錄（Mode 欄寫 `skills`，內容是誰登記了什麼；`DECISION_LOG.template.md` 的 Mode 欄選項加上 `skills`），再跑 `project-memory.mjs skills <root>`，確認這個條目沒有格式問題。
5. 修改用同樣流程；「不要再用 X」改成 `Status: paused` 並記錄；移除時刪掉段落並記錄。

### 驗收

- `node --test uiux-director/scripts/test_project_memory.test.mjs`：新測試涵蓋格式解析、每一種格式問題代碼、`status` 一行的三種樣式、`applyRegistryToRoute` 的取代與停用、未登記掃描的排除規則、`due` 不因登記檔多出項目；每個新測試在實作前先失敗過。
- `node --test uiux-director/scripts/test_skill_consistency.test.mjs`：新測試涵蓋接入點表、`project-memory.mjs` 的接入點清單、`SKILL.md` 步驟名稱三者一致；`SKILLS.md` 在文件表與 Resource Map；`SKILL.md` 在上限內。
- `node uiux-director/scripts/reading-list.mjs --check` 通過；`--sizes` 每份清單都在上限內（`build` 不得高於 90,000；其他清單調高的上限依實測值，並寫進 `verification-notes.md`）。
- `spectra validate add-uiux-director-skill-registry` 通過。

### 範圍

- 範圍內：`uiux-director/` 的 SKILL.md、references、assets、`project-memory.mjs` 與其測試；三份說明文件與說明頁。
- 範圍外：其他 skill 的資料夾、根目錄 `scripts/`、`harrychuang/cursor-skills`、使用者層登記檔、`designer-check`／`handoff`／`story` 的接入點。

## Risks / Trade-offs

- [第三方 skill 的說明很長，佔用 context] → 只在接入點且 `When` 符合時才讀，同一次對話只讀一次，每個接入點每次最多兩個。
- [agent 只讀 `SKILL.md` 的步驟，沒注意到接入點] → 有 active 條目時，閱讀清單的情況列會載入 `skill-registry.md` › Using Registered Skills；`SKILL.md` › Companion Skills 那句話會提到接入點；4.2 用新的 agent 在範例專案實際走一次 `build`，確認有沒有用到。
- [取代 `anti-ai-style` 之後，品質依賴團隊自己的 skill] → 狀態檢查每次都顯示取代關係，`review` 報告的 Limits 也會寫出由誰取代。
- [`SKILLS.md` 登記了某個隊友電腦上沒有的 skill] → 略過它，用一句話列出找不到的名稱，不安裝。
- [一台電腦裝了很多無關的 skill，提議變成雜訊] → 只有這次工作正好是它涵蓋的範圍才提；整列每次對話最多一次，排在所有提議之後。
- [Every Mode 載入的 Offers 與 Is A Companion Present 變長，每份模式清單都會跟著變長] → 這兩段只加最短的句子，細節放在 `skill-registry.md`；估計增加 500 字元以內（估計值，以 `--sizes` 實測為準），`build` 不能超過規格的 90,000，超過就先縮短這兩段；其他清單超過上限時依實測值調高並記錄。

## Migration Plan

使用者要求兩個 change 一起實作，所以分支 `feat/uiux-director-skill-registry` 疊在 `feat/slim-uiux-director-reading-lists` 上，不等它先合併；兩個 PR 要照這個順序合併。

不需要搬資料：沒有 `SKILLS.md` 的專案行為不變，`Skill offers declined:` 行的意思不變。已經安裝的 copy 要重新安裝才會拿到新版本（只重裝 Claude Code 與 Cursor 的 copy，沿用之前的做法）。要退回時 revert 這個 change 的 commit；專案裡已經建立的 `SKILLS.md` 會被舊版忽略，不會造成錯誤。

## Open Questions

- 要不要把這個功能移植到 `harrychuang/cursor-skills` 公開版，另外決定。
