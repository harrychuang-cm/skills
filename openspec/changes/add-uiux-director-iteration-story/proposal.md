## Why

使用者希望 `uiux-director` 能把一個功能或畫面「怎麼從一開始變成現在這樣」講給產品團隊聽，並且能拿來簡報、能匯出成影片。上一個 change（`add-uiux-director-screen-history`）已經讓每次改到畫面都留下一張截圖與一列索引，決策紀錄裡也有每一步的原因與決定的人；現在缺的是把這兩者排成時間軸、做成可以放映的東西。現在要做的理由：截圖已經開始累積，沒有出口的話，這些紀錄只有 AI 讀得到，團隊看不到。

## What Changes

- 新增第八個模式 `story`：有人要求簡報、展示或錄下某個畫面或功能的演變時使用。它不改 UI 原始碼、不改設計文件、不寫決策紀錄，只寫入目標專案的 `product-design/stories/`。
- 新增 `uiux-director/scripts/story.mjs`，四個指令：
  - `draft`：從 `history/INDEX.md` 取出一個功能或一個畫面的截圖，由舊到新排成步驟，每一步帶上「上一張」，寫成故事檔 `stories/<日期>-<名稱>.json`，並印出這些日期的決策紀錄，讓 AI 從紀錄填原因，而不是自己編。
  - `build`：把故事檔組成單一 HTML 簡報頁（1920×1080 的舞台、圖片內嵌、離線可開、鍵盤換頁與自動播放），檢查故事檔並指出哪幾步沒有原因或沒有畫面。
  - `frames`：用機器上既有的 Chromium 瀏覽器把每一頁拍成 PNG，可以貼進 Keynote、PowerPoint 或 Google Slides。
  - `video`：把每一頁接成 MP4（H.264、1920×1080），需要機器上既有的 ffmpeg；找不到時回報 `no-ffmpeg`，不安裝任何東西。
- 新增 `uiux-director/assets/story.template.html`（簡報頁的版型）與 `uiux-director/references/story.md`（什麼時候做、怎麼寫每一步、沒有截圖時怎麼辦、影片）。
- 沒有截圖的舊功能：說明缺什麼，提供兩條路讓使用者選：只用決策紀錄講（那幾步標明沒有畫面），或先從專案的 git 歷史重建舊畫面（匯出到專案外的暫存資料夾、用 `screen-history.mjs add --mode rebuilt` 存回去）。
- `uiux-director/SKILL.md`：模式表與判斷表各加一列、新增 `## Story` 一段、Stops 與 Resource Map 補上；description 加入這個能力與觸發詞（迭代、演變、演化），維持 1024 字元以內。
- `uiux-director/references/reading-list.md` 新增 `story` 清單；`skill-routing.md` 釐清「功能演變的簡報」是 `story`、提案簡報仍是 `executive-presentation`。
- 說明文件（`uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`）與說明頁同步為「八個模式」。

## Non-Goals (optional)

- 不錄製動效或操作過程：影片是每一頁靜止畫面的串接，不是螢幕錄影。
- 不安裝 ffmpeg、瀏覽器或任何套件；缺的時候說明並先問使用者。
- 不替故事補上紀錄裡沒有的原因、決定的人或畫面；不重畫、不模擬畫面。
- 不加旁白、配樂、字幕檔，也不產生 `.pptx`、`.key` 檔。
- 不主動提議做故事（不新增 Offers 的列）；第一次留截圖時的那一句已經提到「之後可以整理成這個功能的演變」。
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`、`executive-presentation`。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 新增 story 模式與故事腳本兩項需求；模式判斷由七個模式改為八個；閱讀清單多一份 `story` 清單。

## Impact

- 新增：`uiux-director/scripts/story.mjs`、`uiux-director/scripts/test_story.test.mjs`、`uiux-director/assets/story.template.html`、`uiux-director/references/story.md`
- 修改：`uiux-director/SKILL.md`、`uiux-director/references/reading-list.md`、`uiux-director/references/screen-history.md`、`uiux-director/references/skill-routing.md`、`uiux-director/scripts/test_skill_consistency.test.mjs`、`uiux-director/scripts/reading-list.mjs` 與 `uiux-director/scripts/test_reading_list.test.mjs`（「遇到再讀」的情況不再列出已經印過的段落；輸出開頭多一行被截短時的提示）、`uiux-director/scripts/screen-history.mjs`（匯出判斷「專案不留截圖」的函式，供 `story.mjs` 共用）、`uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
- 規格：`openspec/specs/uiux-director-skill/spec.md`（新增 2 項需求、修改 2 項）
- 相依：沒有新增套件。`frames` 與 `video` 使用機器上既有的 Chromium 瀏覽器與 ffmpeg；兩者都不存在時，簡報頁仍然可以做、可以放映。
- 安裝副本：Claude Code 與 Cursor 的 `uiux-director` 需要重裝。
