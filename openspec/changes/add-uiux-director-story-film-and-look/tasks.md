## 1. 專案風格

- [x] 1.1 `uiux-director/scripts/story-style.mjs`，對應規格 The project's look，依設計決定「專案風格依證據強弱挑選，並且一定要對照截圖」「對比不足時保留色相」「字型只用專案已有的」：`findStyle` 依 `DESIGN_DIRECTION.md`、頁面本身與具名 token、程式常數、無名的 `font-family` 的順序挑出每個角色的值並記下來源；`validateStyle` 檢查角色名稱、顏色格式、字型堆疊與字型檔位置；`resolveStyle` 依背景亮度決定主題、檢查文字 4.5:1 與標記 3:1、把太淡的標記沿同色相加深、嵌入字型檔、在通用字族前插入中文字型，輸出頁面用的 CSS 變數與說明。`uiux-director/scripts/test_story_style.test.mjs` 涵蓋規格情境 The direction decides first、A faint brand color、A project with no look to find。完成時該測試檔通過
- [x] 1.2 `story.mjs` 與 `story.template.html` 接上風格，對應規格 The project's look：`draft` 把找到的風格寫進故事檔並印出來源，`build` 依 `style` 決定主題、顏色與字型並回報換掉的顏色，新增 `style` 指令（只印不寫）；版型加入 `<style id="project-style">`，標題字型用 `--font-display`。`test_story.test.mjs` 新增兩個測試（有風格與沒有風格）。完成時 `node --test uiux-director/scripts/test_story.test.mjs` 通過 [after: 1.1]

## 2. 影片

- [x] 2.1 `uiux-director/assets/story-film.template.html`，對應規格 Story film，依設計決定「影片是一支固定格式的短片，不是投影片播放」「影片檔是 JSON，影片頁是時間的純函數」：版面（左 600px 對話、右 1040×760 畫布、右上筆數、下方時間軸）、三個角色、畫面語法（格狀、翻牌、圈、擦去、縮小、切換、瀏覽器捲動、閃光、點擊、錄影）、開場、總數、結尾，全部由 `window.__film.seek(t)` 決定。完成時用重做的示範影片在每一章的開頭與最忙的一拍截圖，與使用者認可的原片格式一致 [after: 1.2]
- [x] 2.2 `uiux-director/scripts/story-film.mjs` 的 `draft`、`build`，對應規格 Story film，依設計決定「所有動作踩在節拍上」「時間軸只跟著對話與紀錄走」「措辭可以整理，但必須揭露」「圖片用連結，不嵌入影片頁」。完成時 `test_story_film.test.mjs` 的排程、檢查、build、draft 測試通過，涵蓋規格情境 A film drafted from a story、Reworded decisions without a disclosure、A picture's time does not move the clock [after: 2.1]
- [x] 2.3 `stills`、`render`、`clip`，對應規格 Story film，依設計決定「編碼：ffmpeg 優先，沒有時用 Blender，都沒有時保留畫格」「錄製產品只限本機」：自己啟動的無頭瀏覽器、逐格截圖、ffmpeg 與 Blender 兩條編碼路徑、配樂淡出與短配樂回報、本機錄影與游標路徑。測試以替身代替瀏覽器與編碼器，涵蓋規格情境 Music shorter than the film、A clip of a page on another machine 與各種回報。完成時同一個測試檔通過，並在這台機器上用真的 Chrome 與 Blender 完整算出一次 MP4 [after: 2.2]

## 3. 規則與說明

- [x] 3.1 `uiux-director/references/story-film.md`（When To Read、The Format、Making The Film、Writing The Film、A Clip Of The Product、Rendering）與 `references/story.md`（The Project's Look；The Video 改為預設做影片格式；Writing The Story 加入 `style`），對應規格 Story mode 與兩項新需求。完成時規格每個情境都找得到對應的規則句子 [after: 2.3]
- [x] 3.2 `references/reading-list.md` 的 `story` 清單加入 The Project's Look、新增影片與錄製兩個情況、上限調到 36,000；`SKILL.md` 的 Story 一段、模式表、Stops、Resource Map 做最小修改；`test_skill_consistency.test.mjs` 的字元上限調到 44,500；`uiux-director/README.md` 說明影片格式、專案風格與新指令。完成時 `reading-list.mjs --check` 通過、一致性測試通過 [after: 3.1]

## 4. 驗證與交付

- [x] 4.1 所有測試檔通過；`reading-list.mjs --check` 與 `--sizes`；`spectra validate add-uiux-director-story-film-and-look`；結果寫進 `verification-notes.md` [after: 3.2]
- [x] 4.2 同步 `~/.claude/skills/uiux-director`：新檔案直接複製，`SKILL.md`、`reading-list.md`、`README.md` 只套用這個變更的修改，不帶入另一個未提交的 redesign 變更；安裝副本的測試通過 [after: 4.1]
