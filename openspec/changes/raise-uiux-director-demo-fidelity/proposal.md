## Why

使用者回報：`discover` 做出的 `direction-comparison.html` 示範畫面只有大概的顏色與排版，像線框草圖；PM 選了其中一個之後，AI 在 `build` 時照著這個草圖的完成度實作，正式畫面也一樣粗糙、沒有質感。

原因有四個，都在 skill 自己的規則與範本裡：

1. `references/design-direction.md` › Build the demo 要求頁面保留「這是方向示意，不是最終畫面」的說明，等於允許示範畫面做得粗糙。
2. 同一檔 › Let the PM choose 又規定「選擇確認了示範畫面顯示的一切」，所以粗糙的示範被當成確認過的設計。
3. `build` 沒有可以對照的完成度基準：craft checklist（V1–V14）檢查的是層級、字、間距等規則，沒有一項問「這個畫面有沒有做到選定方向的完成度」。
4. 範本 `assets/direction-comparison.template.html` 的三個範例示範本身就是半個畫面：沒有狀態列、沒有導覽列、沒有圖示、沒有圖表，只有標題、清單和一個按鈕；AI 填範本時照抄這個程度。

## What Changes

- 比較頁的示範畫面改成「做完的畫面」：在主要裝置的尺寸下畫出整個畫面（手機的狀態列區域、有動作的 app bar、產品的導覽、內容一直到畫面底部），用同一套圖示（inline SVG 或專案自己的圖示檔，不用 emoji），內容有圖表就畫出來，產品自己的圖片與素材複製到 `product-design/direction-assets/` 用相對路徑載入，識別點畫到上線的樣子；做不到的（例如還沒有的 3D 模型）用最接近的真實素材代替，並在頁面上寫明什麼是替身。
- 拿掉「這是方向示意」的說明，改成說明哪些是範例資料、哪些是替身，並說明選定的方向之後的畫面會做到這個完成度。
- 示範畫面在給 PM 看之前，先在主要裝置尺寸、收合與展開兩個狀態跑一次 craft checklist，修掉不通過的項目。時間不夠時，兩個做完的方向勝過三個草圖。
- 新增「基準畫面」（reference screen）：PM 選定後（混搭時先把混搭的結果畫成一個示範並讓 PM 看過），把選定示範的收合與展開狀態截圖存成 `product-design/reference-screens/<YYYY-MM-DD>-rest.png` 與 `-open.png`，記在 `DESIGN_DIRECTION.md` 新的 `## Reference Screen` 段落：截圖路徑、來源、尺寸、替身、確認狀態。
- craft checklist 新增 **V15 Reference finish**（ID 往後加，不改既有編號）：做好的畫面放在基準畫面旁邊，app bar 與導覽的處理方式、圖示家族與線寬、字的角色與數字樣式、識別點的畫法都一樣，沒有任何部分退成佔位（灰框、方框裡一個字、emoji、用一行字代替基準畫面畫出來的圖表或圖片）。沒有基準畫面時 V15 不適用，說一句並提議補做一張。
- `build`、`fix` 的「看結果」步驟把基準畫面截圖和實際畫面並排判斷 V15；`review` 跟其他 V 檢查一樣回報 V15。
- 已經定了方向、但沒有基準畫面的舊專案：提議補做；PM 同意後照新規則畫一張核心任務畫面，PM 看過才存。補做只確認完成度，不改任何已記錄的決定；和已記錄的方向不同之處是方向變更，照 Authority 處理。
- 範本的三個範例示範升級成完整畫面：狀態列、app bar 與圖示按鈕、底部導覽列、清單的走勢小圖、一套 inline SVG 圖示，仍然只用 token；範例資料從 4 檔增加到 8 檔，讓緊湊的清單看起來像真的；範本開頭的填寫說明同步更新。
- 同步 `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`，以及說明頁（claude.ai artifact 與 Vercel 公開版）。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 方向比較頁的示範畫面要做到上線的完成度並說明替身；新增選定後的基準畫面與 V15 完成度檢查，`build`、`fix`、`review` 依基準畫面檢查。

## Impact

- 受影響的 spec：`openspec/specs/uiux-director-skill/spec.md`（修改「Design direction comparison with references and demo」；新增「Reference screen」，其中定義往後加的 V15）。
- 受影響的檔案：
  - `uiux-director/references/design-direction.md`
  - `uiux-director/references/visual-craft.md`
  - `uiux-director/references/project-memory.md`
  - `uiux-director/references/reading-list.md`
  - `uiux-director/assets/direction-comparison.template.html`
  - `uiux-director/assets/DESIGN_DIRECTION.template.md`
  - `uiux-director/SKILL.md`（只改 Resource Map 的 V1–V14 為 V1–V15，同長度）
  - `uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - 說明頁：`~/Movies/cm-skills-videos/uiux-director-site/index.html`（repo 外）、claude.ai artifact、Vercel 公開版
- 不影響其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`）的內容；不改任何 script 的行為。
