## Context

`uiux-director/references/skill-routing.md` 列出 cm-skills 每個 skill 什麼時候用、交給它什麼、怎麼接回來；`discover` 與 `review` 結束時會「命名下一步」。但平常的 `build`、`fix`、`feature-change` 不會看專案走到哪裡，所以「畫面已經六個、還沒有設計系統」這種時機沒人提。

公開版 `harrychuang/cursor-skills`（commit `967d2d6`）加了 `## The Route`、Offers 第 4 列、`project-memory.mjs` 的 `readRoute`／`readDeclinedOffers` 與 `skill route` 狀態行，以及 `Skill offers declined:` 紀錄行。它的 `readRoute` 用 `component-library.mjs` 的 `walk` 與 `scanLibrary` 判斷 Storybook；cm 還沒有 `component-library.mjs`（使用者指定的順序裡，元件庫是下一個 change）。

cm 與 cursor 的 skill 名稱不同：`native-app-implementation` → `native-product-implementation`、`api-data-integration` → `production-data-integration`、`ui-visual-parity` → `ui-compare-to-reference`、`ui-pixel-alignment` → `ui-pixel-align-report`、`cross-platform-parity` → `platform-parity-handoff`、`storybook-tools` → `storybook-tools-install`、`figma-storybook-sync` → `figma-sync-back`、`executive-proposal` → `executive-presentation`。`figma-m3-variables` 與 `figma-componentize` 在 cm 屬於 Not In cm-skills，director 不安裝。

限制（2026-12-21 量測，`node uiux-director/scripts/reading-list.mjs --sizes`，上一個 change 之後）：Every Mode 24,279／26,000、`build` 90,015／92,000、`route` 27,286／30,000、`map` 31,962／33,500。`SKILL.md` 230 行、44,469 字元，這個 change 不動它。

## Goals / Non-Goals

**Goals:**

- 狀態檢查看專案裡留下的東西，說出路線上的下一站與理由；只是提議的候選，不進 `due`。
- 在用得上的時機用一句話提議，依讀者說法；說好才用，沒裝就照 Installing On Demand 補裝。
- 「這個專案不用」記在 `DECISION_LOG.md`，之後的對話不再提；直接點名要用時移除。
- 名稱全部對到 cm 實際存在的 skill。

**Non-Goals:**

- 不移植 cursor 的元件庫（`component-library.mjs`、`COMPONENT_GUIDE.md`、CL1–CL3）；時機表裡依賴 CL1／CL3 的說法留到元件庫的 change 補上。
- 不做一頁式說明頁 `docs/uiux-director-guide.html`；cm 已經有說明頁（artifact 與 Vercel）。
- 第 5、6 站做完與否不由檔案判斷；不偵測正式實作是否完成、API 是否就緒。
- 不改 `SKILL.md`、不改其他 skill 的內容、不新增安裝規則（沿用 skill-routing.md › Installing On Demand）。

## Decisions

### 路線偵測放在 `project-memory.mjs status`，用自己的 `walk`

`project-memory.mjs` 新增 `walk(root)`（回傳 `files`、`configDirs`、`truncated`，略過 `node_modules`、`.git`、建置輸出、`vendor`、`tmp`、`product-design` 與 `.storybook` 以外的隱藏資料夾，上限 30,000 個檔案），語意和 cursor `component-library.mjs` 的 `walk` 相同。Storybook 判斷為：有 `.storybook/` 設定資料夾，或有 `*.stories.*` 檔。元件庫的 change 加入 `component-library.mjs` 時，把 `walk` 移到那裡、`project-memory.mjs` 改為匯入，刪掉這份。

理由：使用者指定先做路線圖再做元件庫；先在 `project-memory.mjs` 放一份同語意的 `walk`，路線圖可以獨立驗證，下一個 change 只是搬位置。

替代方案：先移植整個 `component-library.mjs`——等於提前做元件庫的 change，違反指定順序；只看 `.storybook/`——monorepo 裡 Storybook 設定在子資料夾時 `walk` 仍找得到，但只有 story 檔沒有設定的專案會漏掉。

### 判斷規則照 cursor 版

三個以上 UI 原始檔（`.tsx`、`.jsx`、`.vue`、`.svelte`、`.astro`、`.swift`、`.kt`、`.dart`，不含 story、test、spec 與 `tests/`、`__tests__/`、`scripts/` 底下）算有畫面；`design-system/` 底下有 `TOKEN_ARCHITECTURE.md`、`DESIGN_PRINCIPLES.md`、`DESIGN_ELEMENTS.md`、`COMPONENT_INVENTORY.md` 或 `DESIGN_EVIDENCE_MAP.md` 算有設計系統；`docs/PRODUCTION_HANDOFF.md`（不在 `example-*`／`example_*` 資料夾裡）算有原型；有 `Package.swift`、`build.gradle(.kts)`、`pubspec.yaml` 或 `.xcodeproj` 算原生專案。順序：有原型 → 第 5 站（原生專案是 `native-product-implementation`，否則 `frontend-product-implementation`）；有 Storybook → 第 4 站；有設計系統 → 第 3 站；有畫面 → 第 2 站；都沒有 → 沒有下一站。

理由：這些都是前一站的 skill 實際會留下的檔案；有 Storybook 卻沒有 `design-system/` 的專案，元件庫已經在做第 2 站的事，不該被要求回頭。

### Offers 第 4 列插在「設計師確認待做」之後

路線提議放在 Offers 第 4 列，原本的第 4 到 8 列往後一號；例外規則改成「第 8 列先於第 3 到 7 列，第 7 列先於第 3 到 6 列」，小修改不提的範圍改成第 2 到 9 列；`redesign.md` 指向第 8 列（過期的臨時提示）的地方改成第 9 列。「Proactive offers」規格的提議順序同步加入這一項。

理由：和 cursor 版（PR #9 合併後）的列號一致，兩邊之後比較容易對照；下一站比「沒有健檢的畫面」更早出現在產品的生命週期裡。

替代方案：放在最後一列（第 9 列）不用改號——優先順序會排在所有提議之後，幾乎沒有機會被說出口。

### 拒絕分兩種，只有「這個專案不用」寫進紀錄

「先不用」只在這次對話有效；「這個專案不用」「以後不用提」寫成 `Skill offers declined: <skill> <YYYY-MM-DD>, …`（`DECISION_LOG.md` 的標頭行之後）。之後狀態行把它標成不提議；有人直接點名要用那個 skill，就從那一行移除。`HEADER_LINE` 加入這一行，讓 `redesign` 寫 `Redesign:` 行時把它當成標頭行。

理由：和 `Instruction block: declined`、`Screen history: declined` 同一種做法；一次對話的拒絕不該變成永久的。

### figma-m3-variables 只在宿主有它時提

時機表保留「Token Plan 剛確認、團隊用 Figma」這一列，但 `figma-m3-variables` 在 cm 是 Not In cm-skills：只有宿主已經有它時才提，不安裝；沒有時照 SKILL.md 的說法把 Token Plan 表給設計師。

## Implementation Contract

**行為**

- `node uiux-director/scripts/project-memory.mjs status <root>` 多一行：`skill route: screens <yes|no> (<n> UI source files), design system <yes|no>, Storybook <yes|no>, prototype <yes|no>; next <skill> (<why>): an offer at its moment, not a task`；沒有畫面時結尾是 `next none yet (no screens)`；下一站在 `Skill offers declined:` 行上時結尾是 `declined for this project, never offered`。`due` 不會因為路線多任何一項。
- `--json` 的報告多 `route` 物件：`uiFiles`、`screens`、`designSystem`、`storybook`、`prototype`、`native`、`next`（`{ skill, why, declined? }` 或 `null`）。
- 提議依 Offers 第 4 列與 skill-routing.md › Offering The Next Station 的時機表；一次回覆最多一個提議、同一個 skill 一次對話一次、小修改不提、說好才安裝或使用。

**介面**

- `project-memory.mjs` 新匯出：`walk(root)`、`readRoute(files, storybook, declined = [])`（`storybook` 為布林）、`readDeclinedOffers(logText)`。
- `DECISION_LOG.md` 標頭行 `Skill offers declined: <skill> <YYYY-MM-DD>[, <skill> <YYYY-MM-DD>…]`。

**失敗模式**

- 專案資料夾讀不到某個子資料夾：略過，不報錯。檔案超過 30,000 個：停止掃描，用已掃到的判斷，`route.truncated` 為 true，狀態行加註 `(scan stopped at 30,000 files)`。
- `Skill offers declined:` 行格式不對（沒有 skill 名稱）：當成沒有拒絕。

**驗收**

- `node --test uiux-director/scripts/test_project_memory.test.mjs`：`readRoute` 各站判斷、測試與 scripts 不算畫面、只看設計系統的五份文件、monorepo 子資料夾的 `design-system/` 算、範例原型不算、原生專案、`readDeclinedOffers` 解析、狀態行文字、`due` 不含路線。
- `node --test uiux-director/scripts/test_skill_consistency.test.mjs`：`readRoute` 可能提議的每個 skill 都出現在 The Route 的站表與 Offering The Next Station 的時機表；Offers 第 4 列是路線提議；The Route 與時機表裡的每個 skill 名稱都在 skill-routing.md 的其他表格裡（cm 實際的 skill）。
- `node uiux-director/scripts/reading-list.mjs --check` 通過。
- `spectra validate add-uiux-director-skill-route` 通過。

**範圍**

- 範圍內：上面列的 references、範本、`project-memory.mjs` 與兩個測試、三份文件與說明頁。
- 範圍外：`SKILL.md`、`component-library.mjs` 與元件庫規則、其他 skill、安裝腳本。

## Risks / Trade-offs

- [檔案放在特別的位置時判斷錯] → 狀態行只是候選；時機表還要對上這次回覆做的事才提；說明文件寫明判斷依據，使用者說一聲就照他說的。
- [`walk` 掃大型 monorepo 變慢] → 上限 30,000 個檔案、略過建置輸出與 `node_modules`；狀態檢查一次對話只跑一次。
- [列號改動讓舊的對話或文件指錯列] → 一次改完 `proactive-use.md`、`redesign.md`、規格；一致性測試檢查 Offers 第 4 列是路線提議。
- [元件庫 change 前，時機表少了 CL1／CL3 的觸發] → 這次只用「`build` 組了 UI」與「review 發現值寫死在 token 外」等現有訊號；下一個 change 補 CL 的說法。
