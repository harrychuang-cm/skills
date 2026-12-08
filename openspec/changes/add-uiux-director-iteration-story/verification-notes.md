# 驗證紀錄：add-uiux-director-iteration-story

日期：2026-12-08

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test scripts/test_install_agent_skills.mjs` | 58 通過、0 失敗 |
| `node --test uiux-director/scripts/test_color_check.test.mjs` | 19 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reference_measure.test.mjs` | 21 通過、0 失敗 |
| `node --test uiux-director/scripts/test_project_memory.test.mjs` | 51 通過、0 失敗 |
| `node --test uiux-director/scripts/test_skill_consistency.test.mjs` | 14 通過、0 失敗 |
| `node --test uiux-director/scripts/test_reading_list.test.mjs` | 26 通過、0 失敗 |
| `node --test uiux-director/scripts/test_screen_history.test.mjs` | 25 通過、0 失敗 |
| `node --test uiux-director/scripts/test_story.test.mjs` | 30 通過、0 失敗；瀏覽器與 ffmpeg 以替身程式代替 |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `reading-list.mjs --sizes` | `story` 29,151 字元（上限 32,000）；`build` 86,786（90,000）、`review` 74,219（78,000）、`fix` 67,277（70,000）、`handoff` 28,211（31,000）、`route` 26,857（30,000）、Every Mode 22,225（24,000），其餘清單都在上限內 |
| `uiux-director/SKILL.md` | 229 行（上限 230）、44,102 字元（上限由 42,908 調為 44,200）；description 1,021 字元（上限 1,024），必要的詞都在 |
| `spectra validate add-uiux-director-iteration-story` | valid；`spectra analyze` 只有 2 則建議（兩個情境沒有附具體範例），沒有 Critical 或 Warning |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`executive-presentation`） | 對 `4248e89` 的 `git diff` 0 行 |
| V1–V14、MO1–MO10、C1–C9 編號 | 沒有變動，也沒有出現 V15、MO11、C10 以上的編號 |

規格範例「what video and frames report」的七列各有測試（`test_story.test.mjs` 的 frames 與 video 兩節）。

實作時另外改了一處不在原本任務裡的行為：閱讀清單印出的「遇到才讀」不再列出這次已經印過的段落（`story` 清單本身就有 `screen-history.md › Reading The History`，原本會再被列成一個「遇到才讀」的情況）。`build` 的情況由 26 個變 25 個、`fix` 21 變 20、`handoff` 16 變 15、`discover` 17 變 16，內容沒有少：拿掉的都是該清單已經印出的段落。

## 實機檢查（任務 4.2 的前半）

用 repo 裡的腳本，在示範專案（自選股首頁，四張截圖、其中一步沒有原因）上跑：

| 檢查 | 結果 |
| --- | --- |
| `build` | 6 頁、268,481 bytes 的單一 HTML；回報 `no-reason: step 3` |
| `frames`，真的 Chrome（headless） | 6 張 1920×1080 的 PNG，70,710 到 172,868 bytes；主 session 看過標題頁、一個步驟頁（左右並排、右邊寫出「紀錄裡沒有寫原因」）與結尾頁，沒有被切掉的字，按鍵提示沒有出現在圖上 |
| `video`，機器上現成的 ffmpeg（n7.1，沒有 `xfade` 濾鏡） | 輸出 MP4：H.264、yuv420p、1920×1080、30 fps、36 秒、449,190 bytes；回報 `cuts`（頁與頁之間直接切換） |
| `video`，PATH 上沒有 ffmpeg | 不產生檔案，回報 `no-ffmpeg` 與「先問再安裝」，結束碼 2 |
| `draft`，截圖比紀錄晚開始的專案（演練 F 的自選股專案） | 7 步：4 步有圖、3 步只來自紀錄；輸出寫出畫面從 2026-12-08 開始有，並指出每個沒有圖的步驟來自哪一筆紀錄 |

## 沒有驗證到的項目

- **頁與頁之間的淡入淡出沒有用真的 ffmpeg 跑過。** 這台機器沒有安裝 ffmpeg；試著把 ffmpeg 裝進暫存資料夾時被權限系統擋下，沒有繞過。能用的那一個（別的專案資料夾裡現成的檔案，只執行、沒有修改）不含 `xfade`，所以實際跑到的是「直接切換」這條路；淡入淡出只有參數字串的單元測試。
- **影片沒有人看過。** 只確認了編碼、尺寸、長度與檔案大小。
- **從 git 重建舊畫面**只在做原型時由主 session 手動做過一次（示範專案首頁的舊版本都重建得出來，面板打開的狀態重建不出來），還沒有由全新 agent 照 `story.md › Without Snapshots` 的規則做過。
- 全新 agent 的演練見下一節。

## 全新 agent 演練（任務 4.2 的後半）

（待補：第一次啟動時碰到用量上限，agent 沒有留下任何產出。）
