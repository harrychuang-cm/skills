# 驗證紀錄

日期：2026-12-16。對象：`uiux-director/scripts/project-memory.mjs` 的 `write-block` 與 `status`。

## 怎麼跑的

用真的指令列程序執行（不是單元測試）。每一種起始狀態各開一個新的暫存資料夾，放進由 `uiux-director/assets/DECISION_LOG.template.md` 填好語言與設計師兩行的 `product-design/DECISION_LOG.md`，再依狀態放進指令檔。每個資料夾依序做：

1. `status --json` 看 `due`（`ask-role` 與這次無關，已略過）。
2. `write-block <資料夾>` 第一次。
3. 比對原本檔案的每個位元組是否仍在檔案開頭。
4. `write-block <資料夾>` 第二次，比對兩個檔案的 SHA-1 是否和第一次之後相同。
5. 再跑一次 `status --json`。

既有的專案說明用的是 `# Project`、空一行、`` Run the tests with `npm test`. ``（42 位元組）。

## 六種起始狀態

對照規格「what each starting state becomes once the skill is in use」表，六列都符合。

| # | `AGENTS.md` 原本 | `CLAUDE.md` 原本 | 第一次之後的 `AGENTS.md` | 第一次之後的 `CLAUDE.md` | 第二次 | 之前／之後的 `due` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 沒有 | 沒有 | 建立，只有完整區塊（32 行） | 建立，只有一行 `@AGENTS.md` | 沒有寫入 | `write-block` → 空 |
| 2 | 沒有 | 專案說明，沒有區塊 | 建立，只有完整區塊 | 原本 42 位元組不變，空一行後接區塊（36 行，1 個區塊） | 沒有寫入 | `write-block` → 空 |
| 3 | 專案說明，沒有區塊 | 沒有 | 原本 42 位元組不變，空一行後接區塊 | 建立，只有一行 `@AGENTS.md` | 沒有寫入 | `write-block` → 空 |
| 4 | 專案說明，沒有區塊 | 另一份說明，沒有區塊 | 原本 42 位元組不變，後接區塊 | 原本 32 位元組不變，後接區塊 | 沒有寫入 | `write-block` → 空 |
| 5 | 專案說明，沒有區塊 | 只有一行 `@AGENTS.md` | 原本 42 位元組不變，後接區塊 | 不變（11 位元組） | 沒有寫入 | `write-block` → 空 |
| 6 | 目前版本的區塊 | 標題加目前版本的區塊 | 不變 | 不變 | 沒有寫入 | 空 → 空 |

每一次執行的結束碼都是 0。有檔案被建立或加上區塊的第一次執行（1 到 5），輸出最後都有一行 `next:`，列出寫了哪些檔案（第 5 種只列 `AGENTS.md`）；第 6 種與所有第二次執行都沒有這一行。

## 另外跑的四種情況

| 情況 | 結果 |
| --- | --- |
| 沒有 `product-design/`，`--status started --date 2026-12-16` | 建立 `AGENTS.md`，內容是設定區塊，第 4 行是 `Status: started 2026-12-16`；建立只有一行 `@AGENTS.md` 的 `CLAUDE.md`；沒有建立 `product-design/` |
| 沒有 `product-design/`、沒有任何指令檔，`--status off` | 兩個檔案都回報不建立，資料夾仍然是空的；輸出提醒要說一句「這個答案不會被記住」 |
| `DECISION_LOG.md` 有 `Instruction block: declined 2026-12-01` | 不加 `--enable`：兩個檔案都回報 `declined`，根目錄沒有多出檔案，`status` 的 `due` 也不列 `write-block`。加 `--enable`：那一行被移除，兩個檔案建立 |
| `--status maybe`；專案資料夾不存在 | 結束碼都是 1，沒有寫入 |

範本檔頭註解裡本來就有 `Instruction block: declined <YYYY-MM-DD>` 這段說明文字；上面第 1 種狀態用的就是這份範本，檔案照常建立，表示註解裡的文字不會被當成拒絕紀錄。

## 自動測試

- `node --test uiux-director/scripts/*.test.mjs`：269 個通過，0 個失敗。其中 `test_project_memory.test.mjs` 80 個，新增 18 個（`write-block` 16 個、`status` 2 個）。
- `node --test scripts/test_install_agent_skills.mjs`：58 個通過。
- `node uiux-director/scripts/reading-list.mjs --check`：通過。`map` 清單 30,962／31,000 字元，是最接近上限的一份。
- `uiux-director/SKILL.md`：230 行、44,494 字元（上限 230 行、44,500 字元）。
- `spectra validate auto-write-uiux-director-instruction-files`：valid。
- `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor` 與兩份區塊範本（`agent-pointer.snippet.md`、`agent-pointer.setup.snippet.md`）的 git diff 是 0 行。

## 說明頁

https://claude.ai/artifact/WoPobRA2AoFEWGjbHWtsza 已重新發佈（版本 `1797409013-6ff3`，分享範圍維持整個組織）。改了七處文字，並在「不用點名，它也會在」那一段加了一張起始狀況對照表。把發佈後的內容在本機重建，以 1280 與 390 寬各截圖看過：表格、說明文字、兩張卡片都沒有超出版面。390 寬是用 390 寬的內嵌框架量的，因為 headless Chrome 的視窗最窄只到 500。

## 實作時和原本計畫不同的地方

- **既有測試有兩個要改預期。** 任務 1.3 原本寫「既有測試不改斷言也通過」，實際上不成立：照規格，缺 `AGENTS.md` 的專案現在 `due` 會多一項 `write-block`。做法是：22 個只談其他到期項目的測試改從「兩個指令檔都已就緒」的專案開始（斷言不變）；測試專案本身就缺 `AGENTS.md` 的兩個測試（狀態總覽、`refresh-block` 取代舊區塊）更新預期。任務 1.3 的文字已改成這個說法。
- **多一個回報值 `absent`。** 設計的動作清單沒有「`--status off`／`deferred` 時不存在的檔案」該回報什麼，實作用 `absent`。
- **啟用時一律建立缺的檔案。** 設定區塊已記錄 `off` 或 `deferred` 的專案，不加參數重跑不會新建檔案；加 `--enable` 會建立，並保留原本記錄的狀態。這是為了同時符合「啟用會建立缺的檔案」與「重寫保留已記錄的狀態」兩條規格。
- **拒絕紀錄寫在註解後面也算。** 範本的檔頭註解之後、第一個 `##` 之前的 `Instruction block: declined` 也會被認得；只有註解裡面和段落裡面的不算。
- **`--json` 多兩個只在發生時才出現的欄位：** `statusIgnored`（有設計文件時給了 `--status`）與 `declinedRemoved`（`--enable` 移除了拒絕紀錄）。
- **移除區塊沒有指令。** 使用者說「不要，移掉」時，由 AI 照 `proactive-use.md` › Writing The Block 第 6 點手動移除並記下 `Instruction block: declined`。這在設計的範圍之內，但沒有腳本與自動測試覆蓋。

## 還沒驗證的

- 沒有用全新的 agent 實際走一次「開始使用 → 自動寫入 → 回覆最後說一句」的對話；目前只驗證了腳本與文件內容。
- Cursor、Codex 是否真的因為 `AGENTS.md` 裡的區塊而不用點名就觸發 skill，沒有在這兩個工具上實測；依據是 2026-12-16 讀到的官方文件。
- `AGENTS.md` 與 `CLAUDE.md` 是硬連結（不是符號連結）指向同一個檔案時，會被當成兩個檔案各寫一次，而且寫入會拆開硬連結。這種設定很少見，沒有處理。

## 重新安裝

`node scripts/install_agent_skills.mjs --agent <claude|cursor> --scope user --skill uiux-director --no-deps --force` 各跑一次（加 `--no-deps` 是為了不動已安裝的搭配 skill；Codex 的安裝沒有動）。`diff -rq uiux-director ~/.claude/skills/uiux-director` 與 `diff -rq uiux-director ~/.cursor/skills/uiux-director` 都沒有差異。
