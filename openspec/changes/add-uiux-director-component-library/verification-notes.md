# Verification Notes

## 腳本與測試（task 1.1、1.2）

- 先放 `test_component_library.test.mjs`（cursor 版的 8 個測試加上從 `test_project_memory.test.mjs` 移過來的 `walk` 測試），在沒有腳本時失敗：`ERR_MODULE_NOT_FOUND`（找不到 `component-library.mjs`）。放進腳本後 9 pass、0 fail。
- `node uiux-director/scripts/component-library.mjs scan /nonexistent` 印出 `No project folder at /nonexistent`，結束碼 1。
- 腳本註解裡的 `storybook-tools` 改成 cm 的 `storybook-tools-install`；測試資料沿用 cursor 版的網路商店範例（只在測試裡，使用者看不到）。
- `project-memory.mjs` 刪掉 skill 路線圖那次暫放的 `walk`、`SKIP_DIRS`、`STORY_FILE`，改從 `component-library.mjs` 匯入；狀態檢查只走一次檔案，同一份結果給 `readLibrary` 和 `readRoute`，有沒有 Storybook 改由 `readLibrary` 判斷。
- `test_project_memory.test.mjs` 加一個四種狀態的測試（沒有指南、指南相符、story 改過後落後、沒有元件庫），`due` 和同一份紀錄、沒有元件庫的專案比較，因為測試專案本來就有 `write-block` 待辦。改後 86 pass、0 fail。

## 讀取清單上限（task 2.2）

量測指令：`node uiux-director/scripts/reading-list.mjs --sizes`（2026-12-21，`add-uiux-director-skill-route` 之後）。

| 清單 | 改前字元 | 改後字元 | 原上限 | 新上限 |
| --- | --- | --- | --- | --- |
| discover | 39,352 | 40,128 | 40,000 | 41,000 |
| direction | 131,924 | 132,700 | 132,000 | 133,500 |
| review | 77,495 | 78,271 | 78,000 | 79,000 |
| handoff | 30,922 | 31,698 | 31,000 | 32,000 |

四份清單都是因為 Every Mode 多了約 776 字元（`project-memory.md` › The Status Check 的兩列待辦與說明、What To Read 一列、情況表一列）。其他清單在原上限內：Every Mode 25,712／26,000、map 33,395／33,500、build 91,787／92,000、fix 71,755／72,000、feature-change 35,656／36,000、designer-check 42,915／43,000、story 38,427／38,500、route 33,556／34,500。`build` 的上限沒有變，三份文件裡寫的 92,000 不用改。map、story、designer-check 只剩不到 100 字元，下一個 change（找靈感）加進 Every Mode 的內容會讓它們超過，屆時依實測調高。

## SKILL.md（task 2.3）

- 改前 44,469 字元、230 行；改後 44,415 字元、230 行。
- 加進：文件表 `COMPONENT_GUIDE.md` 一列、Build 第 2 步 Tokens and components、Review 第 5 步有元件庫時的 CL1–CL3、Resource Map 的 `component-library.md` 與 `component-library.mjs`、assets 清單的 `COMPONENT_GUIDE.md`。
- 換出空間：Designer Check、Handoff、Story 三段縮短，Resource Map 的 discovery-interview 與 product-research 兩行合併。拿掉的句子都在 reference 找得到：

| 拿掉的 | 在哪裡 |
| --- | --- |
| 先問 `Designer:` 那一行 | designer-check.md › Prepare（「Ask at most one thing before writing the page」） |
| 說出頁面在哪、設計師不在這個 repo 時要送什麼 | designer-check.md 第 10 步 Hand back |
| 每個答案一筆 `DECISION_LOG.md` 紀錄 | designer-check.md › Record 第 2 步 |
| 列出要改 UI 的決定與適用模式 | designer-check.md › Record 第 6 步 |
| 接手的人就是讀者時在回覆裡做簡報 | roles.md › Handoff（When the person in the conversation is the one taking over） |
| 確認後更新 Team | roles.md › Handoff（After the person confirms） |
| 沒有 brief 時沒有東西可交接 | roles.md › Handoff（No documents yet） |
| `story.mjs draft` 起草 | story.md › Making A Story 第 1 步；`scripts/story.mjs` 仍由 Resource Map 連結 |
| 用產品自己的顏色字型、看過、說明怎麼放映 | story.md › The Project's Look、Making A Story 第 6 步 |
| 沒有截圖時的兩種做法 | story.md › Without Snapshots |

## 在真實的 Storybook 專案跑一次（task 4.1）

| 專案 | `scan` 結果 | 耗時 | `readLibrary` |
| --- | --- | --- | --- |
| `cm-ds-extractor-lab/80sJP-Grok` | storybook 10.4.1；34 個 story 檔、96 個 story；`componentCatalog.ts` 20 筆；規格文件 20 份；20 個元件都有 story | 0.08 秒 | `storybook`、`missing`、指紋 `e4e8ddba8d3c380b` |
| `cm-common-ui-library` | storybook ^10.0.0；42 個 story 檔、78 個 story；沒有元件目錄；40 個元件都有 story | 0.10 秒 | `storybook`、`missing`、指紋 `afb44f654fbc55c8` |
| `80sJP-Grok/figma/storybook-code-to-design`（任務原本指名的資料夾） | 只有 15 個檔案，沒有元件庫：`library: none` | 0.01 秒 | `none` |

- `usages 80sJP-Grok BottomNavigation`、`usages … Checkbox`：都回報「沒有 story 和測試以外的檔案用到」，0.04–0.05 秒。這個專案只有元件庫、沒有產品畫面，結果符合。
- 兩個專案都沒有 `product-design/DECISION_LOG.md`，所以 `project-memory.mjs status` 會以結束碼 1 停下；改用同樣的 `walk` 加 `readLibrary` 直接呼叫，得到上表的狀態。

## 檔案層級檢查（task 4.1，2026-12-21）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 286 pass、0 fail |
| `node --test scripts/test_install_agent_skills.mjs` | 58 pass、0 fail |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `spectra validate add-uiux-director-component-library` | valid |
| 其他 skill 的 `git diff` | 0 行 |
| V1–V15、MO1–MO10、C1–C9 在 uiux-director 已追蹤檔案的出現次數 | 和 HEAD 相同 |
| CL1–CL3 | 在 `component-library.md` 各定義一次；一致性測試檢查編號連續 |
| `component-library.md` 與範本裡的 `design-system-governance`、`storybook-tools`（非 `-install`）、購物車 | 0 筆 |

## 說明文件與說明頁（task 3.1）

- `uiux-director/README.md`：功能一條「認識你的元件庫」、健檢一條加 CL1–CL3、文件表 `COMPONENT_GUIDE.md` 一列、新的一節「用元件庫組畫面」（含兩個指令）、skill 路線圖的段落與時機表、目前的限制一條。`docs/skills-usage.md` 與根目錄 `README.md` 各一段。
- 說明頁本機檔：「用得越久」加一塊（對話例子、五個層級表）、路線圖表兩格與一段說明、留下的文件加一張卡、判斷標準加一張 CL1–CL3 卡、CSS 三行。1280 第一版層級表第一欄過寬，加 `.modes.plain.levels` 欄寬後修正；390 時第二欄寬度要歸零，否則手機版會被壓窄。
- 1280 與 390 寬度截圖看過，沒有橫向捲動；`scan_ai_tells.mjs` 和改前一樣只有原本就有的 L4、S4。
- claude.ai artifact 以 `shared_live: "org"` 更新，版本 `1797823356-79a2` → `1797824151-3fc5`；套用前先在本機確認六處修改套到改前檔案後和本機檔完全相同。
- Vercel 重新部署後 `shasum` 與本機檔相同（`e7ff611e…`）。

## 沒驗證到的

- 沒有用全新的 agent 在真實專案實際寫一次 `COMPONENT_GUIDE.md`、照組法做一個畫面，或跑一次有 CL 發現的健檢；規則的效果只由測試與閱讀確認。
- `components-only`（有元件沒有 Storybook）的情況只有單元測試，沒有在真實專案跑過。
