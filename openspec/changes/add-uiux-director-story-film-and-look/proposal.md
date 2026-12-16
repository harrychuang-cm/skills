## Why

使用者用 `story` 模式替一個 3D 小世界專案做了演變簡報與影片，最後手工調出一支「有節奏、好理解」的影片：左邊是設計師的決策對話，右邊是產品畫面跟著決策改變，上方是決策紀錄的筆數，下方是當天的時間軸，每個動作都踩在節拍上。使用者希望把這支影片的格式與呈現方式寫進 `uiux-director`，之後每一支影片都用同一個格式產出；同時希望簡報與影片都採用目標專案自己的設計風格（色彩、字型、用字），而不是 skill 自己的深色版型。

現有的 `story.mjs video` 只是把投影片一頁一頁拍下來再接起來，使用者明確說過「不要只是把簡報切換改成動畫」；而簡報頁的配色只能從 Token Plan 取一個強調色。

## What Changes

- 新增影片格式「story film」：
  - `uiux-director/references/story-film.md`：格式（版面、三個角色、畫面語法、節拍）、怎麼寫影片檔（決策者的話、可以整理但要揭露、只用真實畫面）、怎麼做（draft → build → stills → 看過 → render）、錄製產品實際畫面、編碼與配樂。
  - `uiux-director/scripts/story-film.mjs`：`draft`（從故事檔起草影片檔）、`build`（依節拍排程並產生影片頁）、`stills`（指定秒數截圖）、`render`（逐格拍下並用 ffmpeg 或 Blender 內建編碼器接成 MP4）、`clip`（錄一段本機上運作中的產品）。
  - `uiux-director/assets/story-film.template.html`：資料驅動的影片頁，任何時間點都可由 `window.__film.seek(t)` 決定畫面。
- 新增專案風格「The Project's Look」：
  - `uiux-director/scripts/story-style.mjs`：從 `DESIGN_DIRECTION.md`、頁面本身的樣式、命名的 token、程式裡的常數依序找出背景、表面、文字、次要文字、主色、提醒色、等待色與三種字型；檢查與修正對比；把專案的字型檔嵌入頁面。
  - `story.mjs`：`draft` 把找到的風格寫進故事檔的 `style` 並印出來源；`build` 依 `style` 決定頁面的主題、顏色與字型；新增 `style` 指令（只印不寫）。
  - `story.template.html`：加入專案風格的樣式區塊，標題字型改用 `--font-display`。
  - `references/story.md`：新增 The Project's Look 一節；The Video 改為預設做影片格式，逐頁播放只在明確要求時做；Writing The Story 加入 `style`。
- `uiux-director/SKILL.md`：Story 一段與 Stops、Resource Map 做最小修改；字元上限由 44,200 調到 44,500。
- `uiux-director/references/reading-list.md`：`story` 清單加入 The Project's Look，新增影片與錄製兩個情況，上限由 32,000 調到 36,000。
- `uiux-director/README.md`：說明影片格式、專案風格與新指令。

## Non-Goals (optional)

- 不下載、不安裝 ffmpeg、Blender、瀏覽器、字型或任何套件；缺的時候說明並先問。
- 不產生、不挑選、不下載配樂；只用使用者給的檔案。
- 不畫、不生成、不修改任何畫面；影片只用留下的截圖、重建的截圖與本機錄下的產品畫面。
- 不替決策者補上紀錄裡沒有的理由；措辭可以整理，但必須揭露。
- 不改設計文件：故事與影片採用的風格不是對產品的決定。
- 不修改其他 skill。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: story 模式的影片改為固定格式的短片，簡報與影片採用專案自己的風格；新增 Story film 與 The project's look 兩項需求。

## Impact

- 新增：`uiux-director/references/story-film.md`、`uiux-director/scripts/story-film.mjs`、`uiux-director/scripts/story-style.mjs`、`uiux-director/assets/story-film.template.html`、`uiux-director/scripts/test_story_film.test.mjs`、`uiux-director/scripts/test_story_style.test.mjs`
- 修改：`uiux-director/scripts/story.mjs`、`uiux-director/assets/story.template.html`、`uiux-director/references/story.md`、`uiux-director/references/reading-list.md`、`uiux-director/SKILL.md`、`uiux-director/README.md`、`uiux-director/scripts/test_story.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`
- 規格：`openspec/specs/uiux-director-skill/spec.md`（修改 1 項需求、新增 2 項）
- 相依：沒有新增套件。`stills`、`render`、`clip` 需要 Node 22 以上（內建 WebSocket）與機器上既有的 Chromium 瀏覽器；`render` 需要 ffmpeg 或 Blender，兩者都沒有時保留畫格。
- 安裝副本：`~/.claude/skills/uiux-director` 需要同步。
