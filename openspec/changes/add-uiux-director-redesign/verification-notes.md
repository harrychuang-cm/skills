# 驗證紀錄：add-uiux-director-redesign

## 4.1 檔案層級檢查（2026-12-10）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 206 項全過（`test_project_memory.test.mjs` 新增 11 項：改版的各種情況、`--dry-run` 與 `--json`、日期格式錯誤、`setRedesignLine`、狀態檢查三項） |
| `node --test scripts/test_install_agent_skills.mjs` | 58 項全過 |
| `SKILL.md` 行數 | 230（改之前 229，上限 230） |
| `SKILL.md` 字元數 | 44,157（改之前 44,137，上限 44,200） |
| description 字元數 | 1,021，沒有改（上限 1,024） |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過：每一筆都指到段落、每份清單在上限內、每個段落都有位置 |
| `spectra validate add-uiux-director-redesign` | valid |
| 其他 skill 的差異 | `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`design-system-to-storybook` 都是 0 行 |
| V1–V14、MO1–MO10、C1–C9 | 每個既有檔案裡每個編號出現的次數和 HEAD 相同；新檔 `redesign.md` 沒有用到這些編號。`SKILL.md` 有兩行提到 V1、MO2 的句子改了措辭，編號本身沒動 |

`SKILL.md` 只多了 20 個字元：模式表一列、文件表一列、Discover 第 1 步一句、Resource Map 一處。為了放下它們，把 Resource Map 與規則裡重複出現的完整連結改成純文字檔名（`visual-craft.md › Look At The Result` 這類），並把「先讀五份核心文件」那句改成指向文件表的前五列。一致性測試要求的連結與六個範本名稱都還在。

### 說明頁

說明頁不在 repo 裡。這個 change 的內容先發佈為 Version 15（`1796896735-339d`），再修正一處後發佈為 Version 16（`1796896879-096c`），分享範圍都是整個組織。

- 專案記憶一節多一張「大改版時，舊的決定怎麼處理」；留下的文件一節多一張 `archive/`，`log/` 那張補一句改版時整批搬過來；主動使用的表格多兩列；八個模式的表格 `discover` 那列加上「或產品要大改版」；限制多一條（三項決定的門檻與七條上限是預設值）；三種情境一節的補充說明與頁面的搜尋說明都加上改版。
- Version 15 的表格裡，「改版後還有舊慣例沒重看」那列寫「排在上一列的提議之前」，但它的上一列是改版提問，不是提議。Version 16 把改版提問那列移到「你要加功能」下面（兩者都是每次都會做的事），並把那句改成「同一次回覆有別的建議時，這個先說」。
- 用無頭 Chrome 把改到的五個區塊各拆成單獨頁面，在 1280 寬度與 390 寬度（放在 390px 的 iframe 裡，因為無頭 Chrome 的視窗有最小寬度）各截圖看過：文字沒有被切掉，卡片沒有超出畫面，`archive/` 卡片剛好補滿文件格線的第四列。
