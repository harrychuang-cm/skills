## Why

使用者希望 uiux-director 能說出一個功能或畫面怎麼從最初演變到現在，並做成可以簡報的迭代過程。評估（2026-12-08）的結論是：紀錄裡有「為什麼改、什麼時候、誰決定」，但沒有「每一版長什麼樣」。`build` 做完自己看畫面時，截圖規定存到專案外的暫存位置，看完就沒了；只有 `review` 與 `fix` 會留修正前後的截圖。從 git 重建過去的畫面只對一部分專案可行，而且拍不到要操作才看得到的狀態。畫面一旦改掉就補不回來，所以要先從現在開始把每一版留下來，之後（下一個 change）才有材料做演變的簡報頁與影片。

## What Changes

- 新增目標專案的 `product-design/history/`：改過的畫面每一版留一張截圖，連同一份索引 `INDEX.md`（日期、畫面、狀態、功能、模式、看得出來的改變、圖的尺寸、當時的 commit、檔案）。
- 新增 `uiux-director/scripts/screen-history.mjs`：`add` 把一張 PNG 收進 `history/`、決定檔名、在索引加一列、記下當時的 commit；和同一個畫面同一個狀態的上一張完全相同時不重複存；專案已拒絕留截圖時不存。`list` 依畫面或功能列出時間軸，`check` 核對索引與檔案並回報總大小。AI 不用讀索引，也不用自己數檔名。
- 新增 `uiux-director/references/screen-history.md`：什麼時候留（`build`、`fix`、`feature-change` 改到畫面時，做完並看過畫面之後；`review` 走過的核心任務畫面）、改動前沒有紀錄的畫面先留一張「改動前」、要操作才看得到的變化在那個狀態下拍、每個請求最多幾張、和上一張用同樣的視窗大小、只用範例資料、畫面跑不出來就不留。
- 第一次留截圖時用一句話告訴對方並說可以不要留；對方拒絕時在 `DECISION_LOG.md` 開頭記一行 `Screen history: declined <日期>`，之後不再留也不再問。
- 索引不是核心文件：平常不讀，有人問某個畫面或功能怎麼變成現在這樣時才透過 `list` 讀。每次要讀的文件量不變。
- `SKILL.md` 的文件表加上 `history/`，Resource Map 列出新的參考檔與腳本；`references/visual-craft.md` › Look At The Result 加一步指到留截圖的規則；`references/reading-list.md` 把新段落放進 `build`、`fix`、`review`、`feature-change` 的清單；`assets/DECISION_LOG.template.md` 說明 `Screen history:` 這一行。
- 說明文件同步：`uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（不在 repo）。

## Non-Goals (optional)

（design.md 會列出。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增「畫面歷史」的需求：改到畫面的模式在做完後留下每個改過畫面的截圖與索引列，並由內附腳本負責存檔、去重、記錄 commit 與列出時間軸；專案可以拒絕。

## Impact

- 新增：`uiux-director/scripts/screen-history.mjs`、`uiux-director/scripts/test_screen_history.test.mjs`、`uiux-director/references/screen-history.md`
- 修改：`uiux-director/SKILL.md`、`uiux-director/references/visual-craft.md`、`uiux-director/references/reading-list.md`、`uiux-director/references/project-memory.md`、`uiux-director/assets/DECISION_LOG.template.md`、`uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
- 規格：`openspec/specs/uiux-director-skill/spec.md`（新增一項需求）
- 目標專案：`product-design/history/` 底下會多出 PNG 檔與 `INDEX.md`，會進專案的 git。
- 不影響：`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`；`SKILL.md` 的 description、230 行與 42,908 字元上限、V1–V14、MO1–MO10、C1–C9 編號、七個模式與回覆格式。
- 相依：只需要 Node；不新增套件。
