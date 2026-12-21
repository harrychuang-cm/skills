## Why

uiux-director 的設計文件只增不刪：舊的決策紀錄、退役的慣例、移除的功能都會留著，平常只讀五份核心文件，所以舊紀錄本身不會左右新設計。但 2026-12-10 檢查時發現，產品「整個改版」時有三個缺口：模式表沒有「已經有 brief 還要重新定位」的入口，只能逐條做方向變更；新方向沒碰到的舊慣例和已確認條目仍是最高權威，會繼續套在新畫面上；舊方向沒有正式封存，改版後最新的二、三十筆紀錄也幾乎都是舊版的決策，每次都會被讀進來。

2026-12-21 追加：上面的流程只處理文件與畫面。成熟產品已經有人在用，改版那天老使用者會在原本的位置找功能、照原本的意思讀顏色；現在的流程不列出他們會碰到什麼、不問怎麼上線、不提醒上線前先量基準，也沒有讓臨時提示在過渡後退場的機制。

## What Changes

- 新增「改版」流程，走 `discover`（brief 已經存在時）：PM 說要改版、重新設計，或一個請求會同時改到設計概念、目標客群或產品目的、或三項以上已確認的方向決定時，先問一次「逐條改還是當成一次改版」。
- 改版先問一個範圍問題（目標客群與產品目的／外觀方向／導覽與結構，可複選），只重開被選的部分，其他文件照舊。
- 改版的第一份文件要寫入之前，由腳本把舊文件原樣複製到 `product-design/archive/<YYYY-MM-DD>/`，把分界日之前的決策紀錄與已回答的問題原文搬到 `log/<YYYY>.md`，並在 `DECISION_LOG.md` 開頭記一行 `Redesign: <日期> (archive/<資料夾>/)`；接著 AI 記一筆分界紀錄。現行紀錄從改版開始，舊紀錄仍查得到。
- 新方向確認之後，整批重看舊規則：AI 先把改版前的慣例，以及新方向可能推翻的已確認條目分成三組（照舊、跟新方向衝突並附替代寫法、需要 PM 決定），一次列出；PM 回「都可以」就照分組處理，需要決定的一次最多七條。設計師確認過的留給設計師。
- 還沒重看完之前，改版前的慣例和新方向衝突時，照新方向做，不讓舊規則繼續左右新畫面。
- `scripts/project-memory.mjs` 新增 `redesign` 指令（封存、搬紀錄、寫分界行，驗證後才寫入）；`status` 回報最近一次改版與還沒重看的舊慣例數量，有剩時列出 `redesign-pass` 待辦。
- 既有畫面不自動改：列出還照舊方向的畫面，留一個待確認，建議用 `review` 或 `build` 分批跟上。
- 老使用者的過渡（2026-12-21 追加）：舊規則重看完或被拒絕之後，產品已經有人在用時，比對封存與新文件，列出老使用者會碰到的改變（核心任務路徑、意義改變的顏色或用字、導覽與入口、整體外觀，最多八行），同一則訊息問上線方式（一次全換、逐畫面換、先給部分使用者、新舊並存可切回；後兩種需要工程）、指出要比對的 Success Measures 並提醒上線前先取基準，並為每個打破習慣的改變建議一個最輕的臨時提示。結果記在 `EXPERIENCE_MAP.md` › Transition；產品還沒上線就跳過；PM 拒絕時留一題給 PM。
- 臨時提示都有結束日期；過期後由 Offers 第 8 列提議移除，移除走 `build`。全部移除後過渡標成結束。`review` 的提議延到過渡這一步之後。
- 新增 `uiux-director/references/redesign.md`；`SKILL.md` 的模式表、文件表、Discover 與 Resource Map 加上改版；`references/project-memory.md`、`references/reading-list.md`、`assets/DECISION_LOG.template.md` 跟著更新。
- 說明文件同步：`uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（不在 repo）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增五項需求：改版流程、改版後整批重看舊規則、改版腳本與狀態回報、改版後老使用者的過渡、過渡期的臨時提示。

## Impact

- 新增：`uiux-director/references/redesign.md`
- 修改：`uiux-director/SKILL.md`、`uiux-director/scripts/project-memory.mjs`、`uiux-director/scripts/test_project_memory.test.mjs`、`uiux-director/references/project-memory.md`、`uiux-director/references/reading-list.md`、`uiux-director/assets/DECISION_LOG.template.md`、`uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
- 追加修改（老使用者的過渡）：`uiux-director/references/redesign.md`、`uiux-director/references/proactive-use.md`、`uiux-director/references/project-memory.md`、`uiux-director/references/reading-list.md`、`uiux-director/assets/EXPERIENCE_MAP.template.md`，以及上面三份說明文件與說明頁（claude.ai artifact 與 Vercel 公開版 uiux-director.vercel.app）
- 規格：`openspec/specs/uiux-director-skill/spec.md`（新增五項需求）
- 目標專案：改版時 `product-design/` 底下多出 `archive/<日期>/`，`log/` 多出搬過去的紀錄，`DECISION_LOG.md` 開頭多一行 `Redesign:`；已經有人在用的產品，`EXPERIENCE_MAP.md` 多一段 Transition。
- 不影響：`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`；`SKILL.md` 的 description、八個模式、V1–V14、MO1–MO10、C1–C9 編號；`story.mjs`（它本來就讀 `log/` 底下的年度檔）。
- 相依：只需要 Node；不新增套件。
