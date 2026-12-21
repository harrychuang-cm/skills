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

## 5. 老使用者的過渡（2026-12-21）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 269 項全過 |
| `node --test scripts/test_install_agent_skills.mjs` | 58 項全過 |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| 閱讀清單大小 | Every Mode 23,279 → 23,540（上限 24,000）；`map` 30,962 → 31,223，上限 31,000 → 31,500；`story` 35,761 → 36,022，上限 36,000 → 36,500。其他清單都在原本的上限內 |
| `SKILL.md` 與 description | 沒有任何差異（230 行；字元上限只剩 6 字元，所以這次不動它） |
| `spectra validate add-uiux-director-redesign` | valid；`spectra analyze` 剩一個建議等級的提醒（情境 An aid that needs stored state 沒有範例表），不影響 |
| 其他 skill 的差異 | `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`design-system-to-storybook` 都是 0 行 |
| V1、V14、MO1、MO10、C1、C9 的出現次數 | 和 HEAD 相同（11、12、5、7、3、3） |
| 重裝 | Claude Code（`~/.claude/skills/uiux-director`）與 Cursor（`~/.cursor/skills/uiux-director`）以 `--no-deps --force` 重裝，`diff -rq` 與 repo 都是 0 行 |

對照規格情境（人工核對，沒有自動測試）：Returning users after a redesign 的五個情境、Temporary aids during a transition 的五個情境、Redesign 修改後的 Existing screens after a redesign，在 `references/redesign.md` › People Who Already Use It、Temporary Aids、After A Redesign，以及 `references/proactive-use.md` › Offers 第 8 列都找得到對應的規則句子。

### 說明頁

- 本機原始檔 `~/Movies/cm-skills-videos/uiux-director-site/index.html` 改之前的 `shasum` 與 `https://uiux-director.vercel.app` 相同（`bfc7d15c…`），artifact 當時是 12/17 同步後的 `1797468960-a772`，三份是同一個起點。
- 八處文字替換（情境說明、「它什麼時候開口」表格第 8 列、改版卡片、`EXPERIENCE_MAP.md` 與 `archive/` 兩張檔案卡、目前的限制、`claude:search` 說明）同時套在本機檔案與 artifact（`edit_version`，`shared_live: "org"`），artifact 現在是 `1797815933-fcac`；讀回新加的那一列，內容和本機檔案同一行一致。
- Vercel：`vercel deploy --prod --yes` 後，線上頁面與本機檔案的 `shasum` 都是 `40b3cc4e…`。
- 用 DevTools 在 1280 與 390 寬度截圖看過改到的四個區塊：沒有橫向溢出（`scrollWidth` 等於視窗寬），文字沒有被切掉。第一版改版卡片在 1280 寬度比旁邊的卡片長很多，把新增的四條合成三條後再看一次。直接用 `chrome --headless --screenshot` 截整頁會是全黑，原因沒有追，改用 `story-film.mjs` 的 `launchBrowser`。

### 沒有驗證到的

- 沒有讓全新 agent 演練過渡這一步（併入 4.2 的第三段，還沒跑）。
- 「最多八行」「提示至少讓老使用者碰到兩次」是預設值，沒有實測。
