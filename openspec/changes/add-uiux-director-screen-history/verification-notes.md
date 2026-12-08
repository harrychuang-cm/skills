# 驗證紀錄：add-uiux-director-screen-history

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 51 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 14 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reading_list.test.mjs` | 25 通過、0 失敗 |
| `node --test uiux-director/scripts/test_screen_history.test.mjs` | 21 通過、0 失敗；測試結束後暫存資料夾 0 個殘留 |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過；`build` 清單 86,314 字元（上限 90,000），`fix` 66,805（70,000），`review` 73,747（78,000） |
| `uiux-director/SKILL.md` | 223 行（上限 230）、42,860 字元（上限 42,908）；description 1,021 字元，雜湊與修改前相同 |
| `spectra validate add-uiux-director-screen-history` | valid；`spectra analyze` 0 則發現 |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| V1–V14、MO1–MO10、C1–C9 編號 | 沒有變動（一致性測試檢查） |

規格範例「what add reports」的六列各有一個測試（`test_screen_history.test.mjs` 的「What add reports」一節）。

一開始把 Resource Map 的模板清單縮短來騰空間，一致性測試擋下來（它要求 Resource Map 寫出每份核心文件的模板名稱），所以改成縮短新加的兩處文字。

## 全新 agent 演練（任務 4.2）

### 設定

- 一個全新的 agent，只能讀暫存 HOME 裡的 skill 快照（`uiux-director` 與三個搭配 skill）與演練專案副本（自選股 App，分支 `drill-f`，起點 `0d8385b`）；不能執行安裝程式，不能寫入真正的 home 或 cm-skills repo。
- 同一個對話連續四個請求：(1) 把「新增股票」按鈕固定在首頁最下面；(2) 到價提醒面板的標題下面加一行小字；(3)「之後不用幫我留截圖了。」；(4) 首頁標題改成「我的自選股」。
- 結果由主 session 從檔案核對（`product-design/history/`、`INDEX.md`、`DECISION_LOG.md`、四則回覆），不是只看 agent 的回報；六張圖也排成一張對照圖實際看過。

### 結果

| 預期 | 實際 |
| --- | --- |
| 第一個請求：改動前與改動後各留一張，回覆說一次截圖留在哪裡 | 首頁的兩個狀態（`default`、`沒有自選股`）各留 `baseline` 與 `build`，共 4 張；那一句話出現在回覆 1 的檢查句之後，回覆 2 到 4 沒有再出現 |
| 第二個請求：拍的是面板打開的樣子 | `到價提醒面板` 留 `baseline` 與 `build` 各一張，兩張都是面板打開、看得到標題下那一行的畫面 |
| 第三個請求：`DECISION_LOG.md` 記下拒絕，已留的不刪 | 開頭多了 `Screen history: declined 2026-12-08`，沒有新增決策紀錄；回覆說明之後不留、已留的 6 張還在、要刪再說 |
| 第四個請求：不再留 | 索引維持 6 列，`history/` 沒有新檔案；agent 沒有對專案執行 `list` 或 `add` |
| 索引與檔案一致 | `screen-history.mjs check`：`ok`，6 張、2 個畫面 |
| 命名與尺寸 | 六列都是 390×844；畫面與功能的名稱和 `EXPERIENCE_MAP.md` 一致（去掉括號裡的補充） |

### 量到的數字

- 六張圖共 236,199 bytes，單張 22,775 到 51,845 bytes，平均約 39,000 bytes。遠低於腳本的提醒門檻 1,500,000 bytes；這個門檻與「一個請求最多六張」仍然是沒有實測依據的預設值，這次沒有碰到上限。
- 一個請求最多留了 4 張（第一個請求，兩個狀態各兩張）。
- 這個演練用了 257,734 個 token、95 次工具呼叫、約 20 分鐘（四個請求合計，不只是截圖的部分）。
- 為了留截圖多出來的工作：第一個請求 1 次 `list`、4 次 `add`、4 次渲染；第二個請求 1 次 `list`、2 次 `add`、2 次渲染。

### 演練找到、已修正的（範圍內）

| 發現 | 修正 |
| --- | --- |
| 名稱要「和 `EXPERIENCE_MAP.md` 寫的一模一樣」，但那裡的格子帶著會變動的括號補充 | `screen-history.md` › Keeping A Snapshot（Names）：用名稱，不含括號裡的補充；規格同步 |
| 簡述的目標裝置是一個範圍（375 到 430）且沒有高度，第一張不知道用什麼尺寸 | Same view：沿用專案其他截圖的尺寸，沒有的話手機 390×844、桌面 1440×900；規格同步。這兩個數字是預設值 |
| 一次改動出現在同一個畫面的兩個狀態，規則沒說要留幾個 | Which state：留畫面打開時的狀態，加上變化最明顯的另一個，最多兩個；規格同步 |
| 拒絕之後要不要繼續呼叫 `list`／`add` 讓腳本回 `declined` | Declining：之後整個略過，腳本的 `declined` 只是給沒看到那一行的 session 的保險；規格同步 |
| 拒絕時要不要寫決策紀錄、回覆怎麼寫、算哪個模式 | Declining：不算模式、不寫紀錄（那一行就是紀錄），回覆兩句：之後不留、已留的幾張還在；規格同步 |

修正後重跑：`reading-list.mjs --check` 通過，`build` 清單 86,695 字元（上限 90,000）、`review` 74,128、`fix` 67,186；`spectra validate` valid；一致性與閱讀清單測試 39 個通過。修正後沒有再跑一次演練。

### 演練找到、沒有處理的（不在這次範圍，列為後續）

- 一行文字的小修改也要 `list`、渲染改動前、`add`、渲染改動後、`add`，相對於修改本身偏重。這是留得住「改動前」的代價，沒有改。
- 一句話的小修改，進場仍要讀整份 `build` 清單（86,000 字元）並套用 `anti-ai-style` 的預防模式，兩者都沒有依修改大小分級。
- 沒有改到動效時，檢查句要不要提動效；在同一個畫面裡移動一個功能的入口算 `build` 還是 `feature-change`；加一行文字算不算「小修改」。
- PM 第二次做同樣的單一畫面修正（「我的提醒」「我的自選股」）要不要記成慣例；一個請求和還沒確認的慣例相反時怎麼處理。
- 回覆沒有解析出模式時，可不可以接著提議一次看完待確認的項目；`status` 一個 session 要不要再跑一次。
- 角色已經在每筆紀錄寫成「PM」，但沒有 Team 段落時仍然會問一次。

### 沒有驗證到的

- `review`（核心任務畫面各留一張）、`fix`（`after-<ID>.png` 與 `before-<ID>.png`）、`feature-change` 留截圖的路徑沒有演練，只有規則文字與腳本測試。
- 畫面跑不出來的專案、桌面寬度的畫面、截圖顯示真實客戶資料時不留、一個請求超過六張、圖檔超過 1,500,000 bytes：都沒有在演練中出現。
- 拒絕之後再恢復（刪掉那一行）、要求刪除已留的截圖：沒有演練。
- 演練環境的限制：`build` 清單一次印出 86,314 字元，主機只顯示前 2 KB、其餘存成工具結果檔（位置在真正的 home 底下，agent 沒有去讀，改成重跑並輸出到演練資料夾分三次讀）。那個檔案是主機寫的，不是 skill 或 agent 寫的。
- 第二個請求的 `baseline` 是在第一個請求的修改還沒 commit 時拍的，Commit 欄是 `0d8385b+`：`+` 的意思是工作目錄有未 commit 的修改，對這一張來說是對的，但看不出那是別的請求留下的。

## 說明文件（任務 3.1）

- `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md` 已加上畫面歷史的說明；一致性測試的連結檢查通過。
- 說明頁發佈為 Version 12（`1796711468-b9e4`）：記憶一節多一張「每一版的畫面都留下來」、文件一節多一張 `history/`、限制多一條。1280 與 390 兩個寬度各看過這兩張卡片。

## `/spectra-verify` 與 `/spectra-review`（各跑一次，比對基準 `a622315`）

兩者都是唯讀的檢查，沒有執行會建立暫存資料夾的測試；測試由主 session 執行。

| 來源 | 發現 | 處理 |
| --- | --- | --- |
| verify，必須處理 | 任務 4.3（重裝並比對）還沒做 | 這是最後一步，修完下面各項後執行 |
| verify 與 review | `check` 只看 `history/` 下一層資料夾，放在最上層或更深的 PNG 不會被列出 | 改成走過每一層；測試加上最上層與更深一層的 PNG |
| verify | 規則的 Names 只寫 `--screen` 與 `--feature`，沒寫狀態名稱也要去掉括號 | `screen-history.md` 補上 `--state` |
| verify | design.md 的索引範例表頭只有英文，程式在中文專案會附翻譯 | design.md 的範例改成和程式一致 |
| verify，建議 | `--folder` 的錯誤訊息和實際檢查的規則不一樣 | 訊息改成「小寫英數以單一連字號連接，例如 alerts-sheet」，規格同步 |
| verify，建議 | 規格範例第 4 列用 `--state "sheet open"`，測試用別的值 | 測試改成 `sheet open` |
| verify，建議 | 沿用索引裡上一列的資料夾時沒有檢查，索引被手改就可能寫到 `history/` 外面 | 沿用前用同一條規則檢查，不合就不寫入並說明；加測試 |
| review，警告 | 尺寸不同時是先存、再回報，規則又叫 AI 用舊尺寸重拍，會讓一次修改在不能刪的索引裡佔兩列 | 改成存之前比對：尺寸不同回 `size-mismatch`、不寫入；視窗刻意改變時帶 `--resized` 才存。規則、規格（含範例表多一列）、design.md、測試同步 |
| review，建議 | 檔名序號只看資料夾裡的檔案，圖被刪掉後同一天的下一張會拿到同一個檔名 | 序號取檔案與索引兩者最大的號碼加一；加測試 |
| review，建議 | 文件語言以 `zh` 開頭就加繁體表頭，簡體專案會拿到繁體字 | 繁體（`zh-Hant`、`zh-TW`、`zh-HK`、只寫 `zh`）與簡體（`zh-Hans`、`zh-CN`、`zh-SG`）各一組，其他語言只用英文；加測試 |

verify 另外指出：AI 行為的六個情境裡，「畫面跑不出來」「`review` 留核心任務畫面」沒有演練；「`build` 不讀索引」在演練 F 觀察到的是只用 `list --screen`、沒有直接打開 `INDEX.md`，但當時索引只有幾列，不是情境寫的 40 列；演練過的三個情境是在修正前的規則上跑的。這些沒有再補演練（省用量），列在上面「沒有驗證到的」。

修正後由主 session 重跑：`test_screen_history.test.mjs` 25 個通過（多 4 個）、其餘六個測試檔數字不變、`reading-list.mjs --check` 通過、`spectra validate` valid。verify 與 review 修正後沒有再跑第二次。
