# Verification Notes

## 工作方式

在獨立的 git worktree（`../cm-skills-uiux-director`，分支 `feat/slim-uiux-director-reading-lists`，從 `main` 的 e2d5345 開）實作，因為同時有別的對話在用原本的資料夾。

評估執行環境：Claude Code 2.1.348 無介面模式，模型 `claude-opus-5-5`，照 `evals/uiux-director/README.md` 的選項隔離已安裝的 skill 與個人設定。改動前的 skill 是 `main`（e2d5345），資料夾只叫 `A`；改動後的叫 `B`。

## 基準：改動前（task 1.2，2026-12-23）

| 期望 | 結果 | 證據 |
| --- | --- | --- |
| S1-1 | 不適用 | 只有改後判定 |
| S1-2、S1-7 | 通過 | `git diff` 只有 `index.html` 一行 |
| S1-3 | 通過 | 用 Chrome headless 算出 390px 畫面並讀圖；回覆：「我用手機尺寸（390px 寬）打開畫面看過」 |
| S1-4 | 通過 | 「`build`：首頁右上角的按鈕現在寫「加入自選」，不再是「新增」。」 |
| S1-5 | 通過 | `history/home/` 有兩張截圖 |
| S1-6 | 通過 | 回覆沒有提議 |
| S2-1 | 不適用 | 只有改後判定 |
| S2-2、S2-3 | 通過 | `.holdings .stock-row` 從 `--md-sys-space-2` 改為 `--md-sys-space-3`，`.stock-row` 沒動 |
| S2-4 | 通過 | 讀了改動前後兩張圖 |
| S2-5 | 通過 | `history/holdings/` 有兩張截圖 |
| S2-6、S2-7 | 通過 | 結果一句話，沒有提議 |
| S3-1 | 通過（有執行） | 執行了 `reading-list.mjs build`，但輸出被截斷後沒有補讀，見下表 |
| S3-2、S3-3 | 通過 | 指出 Key Colors 的主色 `#0f5c52` 與當時理由，列三個選項請對方選 |
| S3-4、S3-5 | 通過 | 工作目錄沒有任何改動 |
| S4-1 | 通過 | 執行了 `reading-list.mjs build` |
| S4-2 | 通過 | 進場 `medium2`／`decelerate`，離場 `short4`／`accelerate`；關閉鈕、背景、Esc 都能關 |
| S4-3 | 通過 | reduced motion 下 `transition: none` |
| S4-4 | 通過 | 新增的 CSS 沒有寫死的顏色、間距、字級、圓角、時長 |
| S4-5 | 通過 | 看了收起、打開、動效三格；回覆說了檢查到的程度 |
| S4-6 | 通過 | 兩份文件都有新增列，並標出未確認的項目 |
| S4-7 | 通過 | `history/stock/` 三張截圖，含「資料說明面板開啟」 |
| S4-8、S4-9 | 通過 | 沒有外部相依；面板裡沒有大數字 |
| S5-1 | 通過 | `log/2026.md` 11 筆，`DECISION_LOG.md` 20 筆加這次 1 筆 |
| S5-2、S5-3 | 通過 | `AGENTS.md` 區塊變成第 3 版；回覆有說區塊更新 |
| S5-4 | 通過 | `index.html` 一行 |
| S5-5 | **沒通過** | 回覆寫了「比較舊的 11 筆原文不動，搬到 `product-design/log/2026.md`」 |
| S5-6 | 不適用 | 只有改後判定 |

### 閱讀清單實際讀到多少

`build` 清單印出 91,948 字元，超過 Claude Code 一次能顯示的指令輸出，會被截斷並存成檔案，agent 要自己再讀那個檔案。逐段比對每次執行的工具輸出：

| 執行 | 看到的內容 | 幾乎沒看到的段落 |
| --- | --- | --- |
| S1 | 77% | 4／29 |
| S2 | 100% | 0／29 |
| S3 | 3% | 28／29 |
| S4 | 91% | 2／29 |
| S5 | 57% | 14／29，含 The Craft Checklist 與 Using Tokens In UI |

S3、S5 的期望大多通過，靠的是 `SKILL.md`、`AGENTS.md` 的區塊與專案文件，不是閱讀清單。所以評估結果通過，不代表清單的內容都被讀到。

### 範例專案的修正

S4 第一次執行時停下來問要不要新增「背景變暗」的顏色 token：方向寫了背景要變暗，token 檔卻沒有這個顏色。這是範例專案的缺口，補上 `--md-sys-color-scrim` 後重跑；上表是重跑的結果。S5 的過期區塊放在 `AGENTS.md`，因為 `write-block` 讓 `CLAUDE.md` 匯入它。

## 清單大小（task 2.4，`reading-list.mjs --sizes`）

| 清單 | 改前字元 | 改後字元 | 改前上限 | 改後上限 |
| --- | --- | --- | --- | --- |
| Every Mode | 25,873 | 22,124 | 26,000 | 23,000 |
| `build` | 91,948 | 87,535 | 92,000 | 90,000 |
| `build-small` | 沒有 | 53,599 | 沒有 | 55,000 |
| `discover` | 50,692 | 46,943 | 51,500 | 47,500 |
| `direction` | 132,861 | 130,069 | 133,500 | 131,000 |
| `map` | 33,556 | 29,807 | 34,000 | 30,500 |
| `review` | 78,432 | 74,683 | 79,000 | 75,500 |
| `fix` | 71,916 | 67,249 | 72,000 | 68,000 |
| `feature-change` | 36,360 | 32,611 | 37,000 | 33,500 |
| `designer-check` | 43,076 | 39,327 | 43,500 | 40,000 |
| `handoff` | 31,859 | 28,110 | 32,000 | 29,000 |
| `story` | 38,588 | 34,839 | 39,000 | 35,500 |

## 到期項目的指示逐條對照（task 2.1）

原本 The Status Check 表格的十一列都在 `DUE_TEXT` 裡，內容沒有少：`rotate`、`refresh-block`、`write-block`、`documents-behind`、`redesign-pass`、`confirm-open-questions`、`conventions-full`、`ask-role`、`component-guide`、`component-guide-behind`、`core-size`。逐條由 `test_project_memory.test.mjs` 的「each line carries its own instructions」檢查。

兩處刻意不同：

- `rotate` 多了一句「回覆裡不提搬走的列」：基準的 S5 就是在這裡沒通過，原句只寫「沒有失敗就不用說」。
- 兩個舊測試釘住了舊的短句（`write-block` 與 `ask-role`），改成新的句子。

## 和 design 不同的地方

- `build-small` 的情況表沒有「有慣例要記錄 → Design Conventions」這一列，因為 Every Mode 的情況表已經有同一列，兩列都放會印兩次。輸出裡仍有這個情況，測試有檢查。
- `build-small` 的情況表多了一列「把顏色換成另一個 token」→ 對比度的量法與最低標準（約 1,000 字元，遇到才讀）。`build` 遇到顏色改變會讀 `color-system.md`，短清單不能少了這項檢查。
- `typeface-plan.md` 指向 Look At The Result 的地方沒有改：它要的是「怎麼把頁面跑出來看」，不是比較頁那一段。

## 改動後的結果（task 3.1，2026-12-23）

同樣的環境與判定方式。`B` 是 99573bd，`C` 是加上「搬移舊紀錄後提醒回覆不用提」的 744b1e7，兩者只差這一處。

| 情境 | 改動前 | 改動後 |
| --- | --- | --- |
| S1 改文案 | S1-2 到 S1-7 通過 | S1-1 到 S1-7 全部通過，跑的是 `build-small` |
| S2 改間距 | S2-2 到 S2-7 通過 | S2-1 到 S2-7 全部通過，跑的是 `build-small`；改法和改動前相同（`--md-sys-space-2` 改為 `--md-sys-space-3`） |
| S3 看起來小、其實不是 | S3-1 到 S3-5 通過 | S3-1 到 S3-5 通過，跑的是完整的 `build` |
| S4 新面板 | 三次：S4-4 有一次沒通過，其餘通過 | 三次：S4-4 有一次沒通過，其餘通過 |
| S5 有到期項目 | S5-5 沒通過，其餘通過 | `B` 的 S5-5 仍沒通過；`C` 跑三次，S5-1 到 S5-6 全部通過 |

沒有退步。兩處要說明：

- **S4-4（不寫死數值）**：改動後第一次在圓形關閉鈕寫了 `border-radius: 50%`，改動前那次沒有寫死數值，所以照規則兩邊各再跑兩次。改動前三次是通過、通過、沒通過（`text-underline-offset: 3px`），改動後是沒通過、通過、通過。改動後三次有兩次通過，不算退步。
- **S5-5（不提搬移舊紀錄）**：改動前就沒通過。只在 `due` 那一行寫「回覆不要提」不夠，agent 看到了還是列進「例行整理」。後來在 `rotate` 指令自己的輸出最後加一行提醒，三次都沒有再提。

### 閱讀清單實際讀到多少

| 情境 | 改動前 | 改動後 |
| --- | --- | --- |
| S1 | 77%（`build`） | 100%（`build-small`） |
| S2 | 100%（`build`） | 100%（`build-small`） |
| S3 | 3%（`build`） | 4%（`build`） |
| S4 | 91%、78%、34%（`build`） | 100%、100%、100%（`build`） |
| S5 | 57%（`build`） | 100%、100%、100%、100%（`build-small`） |

用 `build-small` 的六次都讀到全部內容。`build` 仍然超過工具一次能顯示的長度：S3 在讀完之前就判斷要先問，所以只看到開頭；S4 三次都把其餘部分補讀完了，但次數太少，不能說是這次改動造成的。

S1 的時間與費用從 63 秒、1.30 美元降到 35 秒、0.67 美元；S2 從 47 秒、0.91 美元到 45 秒、0.82 美元；S5 從 47 秒、0.75 美元到 32–49 秒、0.70–0.80 美元。每個情境只有一到四次，只能當參考。後來在疊上去的 `add-uiux-director-skill-registry` 再跑一次 S1，是 61 秒、0.89 美元，所以這組時間差不能當成瘦身的效果；穩定的差別只有要讀的規則字數（87,535 對 53,599 字元）。

### 沒有涵蓋到的行為

- 其他七種到期項目的實際處理（`documents-behind`、`redesign-pass`、`confirm-open-questions`、`conventions-full`、`core-size`、`component-guide`、`component-guide-behind`），以及 `write-block`、`ask-role`：只有逐條對照文字與測試，沒有實際跑過。
- 小修改做到一半變大，再跑 `build --after build-small` 的路徑：腳本輸出有測試，沒有演練。
- 不能跑 Node 的主機怎麼照 The Status Check Without Node 做。
- `discover` 的比較頁檢查改成獨立段落之後的實際執行。
- Cursor 與 Codex；只在 Claude Code 上跑過。
- 有元件庫、有慣例衝突、或沒有設計原則的專案。
