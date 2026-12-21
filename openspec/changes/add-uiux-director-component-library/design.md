## Context

`uiux-director` 的 `build` 依 `DESIGN_DIRECTION.md` 與 `ds-governance` 處理 token 與共用元件，但不讀專案的 Storybook 元件庫本身：沒有地方記「這個元件在這個產品裡做什麼、哪些畫面在用、這幾個元件怎麼組成一個自選股列」。`ds-governance` 負責「能不能新增共用元件或 token」的 Composition Gate 與 Token Gate，不負責記錄產品怎麼組。

公開版 `harrychuang/cursor-skills`（commit `09b1e8e`，同一個 commit 還有找靈感與決策頁，屬於下一個 change）加了 `component-library.mjs`、`component-library.md`、`COMPONENT_GUIDE.template.md`、狀態檢查的 `component-guide`／`component-guide-behind`、CL1–CL3。cursor 版用 `design-system-governance`、`storybook-tools` 與購物車例子；cm 是 `ds-governance`、`storybook-tools-install` 與股票例子。

上一個 change（`add-uiux-director-skill-route`）在 `project-memory.mjs` 暫放了一份 `walk`，並約定元件庫的 change 把它移到 `component-library.mjs`。

限制（2026-12-21 量測）：

- `SKILL.md` 230 行、44,469 字元（上限 230 行、44,500 字元）；這個 change 要加文件表一列、Build 第 2 步一句、Review 第 5 步一句、Resource Map 一句，約 600 字元與 1 行。
- 讀取清單（`node uiux-director/scripts/reading-list.mjs --sizes`）：Every Mode 24,936／26,000、`build` 90,672／92,000、`review` 77,495／78,000、`fix` 70,979／72,000、`feature-change` 34,880／36,000、`direction` 131,924／132,000、`handoff` 30,922／31,000。

## Goals / Non-Goals

**Goals:**

- 有元件庫的專案，第一次組 UI 時掃描並讀懂元件庫，把產品自己的用法記在 `COMPONENT_GUIDE.md`；之後的對話從這份指南開始。
- 做畫面照組法用元件組，不在頁面仿做或就地改樣式；缺的東西記成 Gap，交給 `ds-governance`。
- 元件庫改了，狀態檢查會發現指南落後。
- 健檢多三項：CL1 仿做或就地改樣式、CL2 用在「不該用」的地方、CL3 同一種組法兩個畫面做得不一樣。

**Non-Goals:**

- 不移植找靈感與決策頁（`inspiration-research.md`、`decision-board.template.html`、`decisions/`）：下一個 change。
- 不替 `ds-governance` 決定能不能新增共用元件或 token；組法要升級成共用元件時只提議，走它的 Composition Gate。
- 不寫入專案的 Storybook、元件目錄或規格文件；`component-library.mjs` 只讀。
- 不改其他 skill 的內容。

## Decisions

### 從 cursor 版搬過來，名稱與例子換成 cm

`component-library.mjs` 與它的測試照 cursor 版（`c2b986e`）；`component-library.md` 與範本的規則照搬，`design-system-governance` 改成 `ds-governance`、`storybook-tools` 改成 `storybook-tools-install`，層級表、組法表、範本的範例列從購物車（購物車商品列、購物車摘要、使用優惠券）改成股票 app（自選股列、大盤摘要、到價提醒）。

理由：規則和產品類型無關；cm 的文件一貫用股票例子。

### `walk` 移到 `component-library.mjs`，狀態檢查只掃一次

`walk` 與 `FILE_LIMIT` 由 `component-library.mjs` 匯出，`scanLibrary(root, { walked })` 可以接收已經掃好的結果；`project-memory.mjs` 改為匯入，`status()` 掃一次，同時給 `readLibrary` 與 `readRoute`，Storybook 由 `scanLibrary` 的 `library === "storybook"` 判斷（有 `.storybook/` 或 story 檔，和上一個 change 的判斷相同）。刪掉 `project-memory.mjs` 裡暫放的 `walk`、`SKIP_DIRS`、`STORY_FILE`。`walk` 的測試移到 `test_component_library.test.mjs`。

理由：上一個 change 的約定；一次掃描給兩個讀者，大型專案不會掃兩次。

替代方案：`component-library.mjs` 從 `project-memory.mjs` 匯入 `walk`——`project-memory.mjs` 又要匯入 `scanLibrary`，形成循環匯入。

### 指南只記元件庫沒寫的事

`COMPONENT_GUIDE.md` 只記元件在這個產品裡的用途、不該用的地方、會改變外觀的變體、用在哪些畫面，以及組法、缺口、移除紀錄；props 表、token、結構一律連回 story 與規格，不重抄。大型元件庫分次學：第一次只記核心任務畫面用到的。

理由：沿用 SKILL.md 的「One home for each fact」；指南不會和元件庫本身互相矛盾。

### 組法的紀錄規則和設計慣例相同

組法 `REC-<n>` 不重用編號、改規則就退役舊列、二十列上限；AI 觀察或自己重複的是 `unconfirmed`，PM 說的或接受的是 `confirmed`。同一種組法用在三個以上畫面且規則相同時，提議交給 `ds-governance` 做成共用元件，不自己抽。

理由：PM 已經熟悉慣例的規則；組法是「元件層級的慣例」。

### 用合併與指向 reference 換出 `SKILL.md` 的空間

Designer Check、Handoff、Story 三段只留要點並指向各自的 reference（`designer-check.md` 的 Ask at most one thing、Record 第 2 步、List the follow-up、Hand back；`roles.md` › Handoff 的 briefing、Team section、No documents yet；`story.md` 的 draft 與 Without Snapshots，`story-film.md` 仍由 Story 段與 Resource Map 連結）。Resource Map 的 discovery-interview 與 product-research 兩行合成一行，抵掉文件表多的一行。

理由：這些細節本來就在 reference 裡，而且讀取清單會印出；cursor 版也是這樣做的。`SKILL.md` 的上限是維護者的約束，不調高。

替代方案：調高 `SKILL.md` 上限——要先問使用者；把 Build 第 2 步的元件規則只放在 reference——每次做畫面都要用，應該留在每次都讀的 `SKILL.md`。

### 讀取清單依實測調高

新內容放好後跑 `--sizes`，超過上限的清單調到「實測值加約 1,500，取整數五百」，前後數字寫進 verification-notes.md。

## Implementation Contract

**行為**

- `node uiux-director/scripts/component-library.mjs scan <root>` 印出 `library: storybook|components-only|none`、Storybook 設定與套件版本、story 檔清單、元件目錄條目、規格文件、沒有 story 的元件、`fingerprint: <16 位十六進位>|none`；`--json` 輸出同樣的資料。`usages <root> <Name>` 列出匯入或渲染該元件的檔案（不含 story 與測試）與渲染次數。參數錯或資料夾不存在：結束碼 1，stderr 一行用法。
- `project-memory.mjs status` 多一行 `component library: none` 或 `component library: <storybook|components-only>, <n> story files[, catalog <file>]; <no COMPONENT_GUIDE.md yet | guide current|behind (library <fp>, guide <fp|no fingerprint>)>`；`due` 在有元件庫沒有指南時含 `component-guide`，指紋不同時含 `component-guide-behind`。`skill route` 一行的結果和上一個 change 相同。
- `build`、`fix`、`feature-change` 組 UI 前照 `component-library.md` › Composing With The Library；`review` 在有元件庫時跑 CL1–CL3，沒有元件庫時不跑也不列在 Limits。

**介面**

- `component-library.mjs` 匯出：`walk`、`FILE_LIMIT`、`parseStory`、`parseCatalog`、`scanLibrary(root, { walked })`、`findUsages(root, name)`。
- `project-memory.mjs` 匯出：`readLibrary(root, designDir, walked)`；不再匯出 `walk`、`STORY_FILE`。
- `COMPONENT_GUIDE.md` 開頭三行 `Library:`、`Library fingerprint:`、`Scanned:`；`readLibrary` 以 `^Library fingerprint:\s*`?([0-9a-f]{16})`?\s*$` 讀取。

**驗收**

- `node --test uiux-director/scripts/test_component_library.test.mjs` 全過（story 與目錄解析、掃描、指紋變化、`node_modules` 不算、`usages`、`walk`、CLI 結束碼）。
- `node --test uiux-director/scripts/test_project_memory.test.mjs`：`component-guide`、`current`、`component-guide-behind`、沒有元件庫四種狀態與狀態行文字；原有 skill route 測試仍通過。
- `node --test uiux-director/scripts/test_skill_consistency.test.mjs`：CL1–CL3 各定義一次、`COMPONENT_GUIDE.md` 範本有五個段落與三行標頭、`project-memory.mjs` 讀同一行、層級表五個層級、`SKILL.md` 連結 `component-library.mjs`、`SKILL.md` 在上限內。
- `node uiux-director/scripts/reading-list.mjs --check` 通過；`spectra validate add-uiux-director-component-library` 通過。

**範圍**

- 範圍內：上面列的 scripts、references、範本、`SKILL.md`、`agents/openai.yaml`、三份文件與說明頁。
- 範圍外：找靈感與決策頁；`ds-governance` 與其他 skill；任何寫入專案元件庫的動作。

## Risks / Trade-offs

- [元件目錄或 story 格式和解析假設不同，漏掉元件] → 掃描結果列出沒有 story 的元件與沒有 title 的 story；讀懂元件時仍讀原始碼與用法，不只靠目錄。
- [指紋在無關改動時也變（例如 story 檔改了文字）] → 只會多一次「更新指南」，更新時比對 Components 列，沒有差異就只換指紋與日期。
- [`SKILL.md` 三段變短，只讀那一段的 agent 漏掉細節] → 讀取清單在進入該模式時印出 reference 的完整段落；Stops 仍列出四個不改 UI 原始碼的模式。
- [讀取清單上限再次調高] → 依實測，記在 verification-notes.md；元件庫的段落只在有元件庫時印出（情況列），沒有元件庫的專案不多讀。
