# 驗證紀錄

日期：2026-12-16。repo 裡另有一個未提交的變更（`add-uiux-director-redesign`）同時修改 `SKILL.md`、`README.md`、`reading-list.md` 等檔案；以下數字都包含它。

## 檔案層級檢查（任務 4.1）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/test_*.test.mjs` | 251 個測試，251 通過（改動前 206） |
| 新增測試 | `test_story_film` 30、`test_story_style` 13、`test_story` 新增 2（共 40） |
| `reading-list.mjs --check` | 通過：每一節都有位置、每個清單在上限內 |
| `reading-list.mjs --sizes` 的 `story` | 13 節、35,602 字元，上限 36,000 |
| `SKILL.md` | 230 行、44,456 字元（上限 230 行、44,500 字元）；description 未改 |
| `spectra validate add-uiux-director-story-film-and-look` | valid |
| 其他 skill | 沒有修改 |
| 只含這個變更的提交內容（把暫存區匯出到暫存資料夾單獨跑） | `SKILL.md` 229 行、44,436 字元；`story` 清單 34,707 字元；`reading-list.mjs --check` 通過；測試 240 個全部通過 |

## 實機檢查（任務 2.1、2.3）

示範專案：3D 小世界專案的 `product-design/` 與 `src/` 的副本（暫存區），使用者認可的那支影片改寫成影片檔（7 章、bpm 132.8、`wording: edited` 與揭露句、41 張截圖、一段錄影）。

- **build**：102.108 秒、7 章、41 張圖；回報 `attention: #e8675a ... #e16559, the same hue moved toward the text, is used`（2.93:1 → 3:1）。
- **stills**：分三輪在每一章的開頭與最忙的一拍截圖（共約 30 張），與原片對照：對話氣泡的類別與時間、uiux-director 紀錄卡與「待確認 → 已確認」的翻轉、右上角筆數滾動到 31 與「待確認」標籤、時間軸的點與方塊、格狀與紅綠圈與編號、翻牌、擦去、縮小與「之前」、日夜切換、瀏覽器捲動、閃光、點擊、錄影與游標、總數、結尾，格式一致。
- **錄影**：`clip` 對本機自己啟動的 Storybook（6117 埠）錄 5 秒拖曳旋轉，看過畫面確實在旋轉。這一段是在加上「每秒最多 30 張」之前錄的（300 張、60fps）。
- **render**：用真的 Chrome 與 Blender 5.3.1（這台機器沒有 ffmpeg）完整算出一次：3,063 格、`film: ... (102.108 seconds, 3063 frames, joined by blender, with music, 23561733 bytes)`。讀 MP4 的 box：視訊 avc1 1920×1080、102.1 秒；音訊 mp4a、102.1 秒。
- **短配樂**：配樂 90 秒、影片 102 秒。上面那次算出時配樂在 90 秒直接停，沒有淡出；因此加上從 WAV 檔頭讀長度、在配樂結尾淡出、回報 `short-music`。修改後用 Blender 對 60 格的測試序列與同一份配樂跑過新的腳本參數，輸出 H.264＋AAC 2 秒；完整的 102 秒沒有重算。
- **專案風格**：`story.mjs style` 對 3D 小世界專案：背景 `#f6f4ef`（`video/comp/style.css` 的 `html, body`）、文字 `#3b3340`（`--ink`）、次要文字 `#6f6776`（`SOFT`）、字型 Helvetica Neue 加中文字型、等寬 SF Mono；主色挑到 `#f2c14e`，是某個地點的顏色（名稱叫 `accent`），不是品牌色。這正是規則要求對照截圖修正的情況，示範影片檔改用 `#3e9b5f`。

## 修正的問題

| 發現 | 修正 |
| --- | --- |
| 畫面的時間（截圖時間）讓時鐘從 11:20 跳回 11:07 | 只有決策、AI、紀錄移動時鐘；畫面時間只寫在標籤上 |
| 太淡的品牌色被換成灰色或文字色，失去品牌感 | 沿同一色相往文字色加深到剛好 3:1，並回報換成哪一色 |
| 擦去轉場在舊畫面上留下白框 | 裁切套在整個畫面區塊，分隔線不用負邊距 |
| 「紀錄」放在其他動作旁邊時被當成第二個動作而拒絕 | 有其他動作時，`record` 只表示這一拍新增的紀錄 |
| 程式常數裡含引號的字型堆疊（`'"SF Mono", Menlo'`）讀不到 | 引號內可以含另一種引號 |
| `stills --at ""` 被當成第 0 秒 | 空白的時間點略過，沒有時間點時回報錯誤 |
| 一張 92 秒的截圖裡「小」字殘缺，重拍三次都正常 | 判斷為截圖時頁面尚未畫完；`stills` 在 seek 之後等兩個畫面幀再拍。`render` 沒有加（每支片會多約 100 秒），單一格的瑕疵在 30fps 影片中看不出來 |
| 關閉瀏覽器時刪除設定檔遇到 ENOTEMPTY | 等瀏覽器結束後再刪，並重試 |

## 沒有驗證到的項目

- ffmpeg 的編碼路徑：這台機器沒有 ffmpeg，使用者不同意下載；只有單元測試檢查參數。
- 修改後的短配樂淡出沒有用完整影片重算；只用 2 秒的測試序列確認 Blender 腳本可以執行。
- 非 WAV 的配樂比影片短時不會淡出（無法事先得知長度）。
- 全新 agent 演練（只給 skill 與專案副本，要求「把這個專案做成影片」）沒有做。
- Windows 與 Linux 上找 Blender 的位置只有單元測試。
- 影片本身沒有被看過；只看過截圖。

## 安裝副本（任務 4.2）

`~/.claude/skills/uiux-director`：新檔案與 `story.md`、`story.mjs`、`story.template.html`、`test_story.test.mjs` 整份複製（安裝副本原本與 repo 的 HEAD 相同）；`SKILL.md`、`reading-list.md`、`README.md`、`test_skill_consistency.test.mjs` 只套用這個變更的修改，沒有帶入 redesign 變更。安裝副本：`SKILL.md` 229 行、44,436 字元；`reading-list.mjs --check` 通過、`story` 34,707／36,000；測試 240 個、239 通過、1 個略過（路由表檢查需要在 cm-skills 目錄內）。安裝副本與 repo 的差異只剩 redesign 變更的檔案。
