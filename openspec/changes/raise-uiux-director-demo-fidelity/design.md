## Context

`discover` 的方向步驟會做 `product-design/direction-comparison.html`，讓 PM 看著選方向。現在的規則與範本把示範畫面當成「方向示意」：

- `references/design-direction.md` › Build the demo 的 **Honest label** 要求保留「這是方向示意，不是最終畫面」。
- 同一檔 › Let the PM choose 第 3 步說選擇確認了示範畫面顯示的一切（概念、識別點、構圖、密度、字與形狀、顏色、動效）。
- `references/visual-craft.md` 的 craft checklist V1–V14 檢查層級、字、間距、對齊等規則，沒有一項拿選定方向的完成度來比。
- `assets/direction-comparison.template.html` 的三個範例只有標題列、4 檔清單與一個按鈕，沒有狀態列、導覽列、圖示與圖表。

實際專案（例如 `3d-storybook/product-design/direction-comparison.html`，頁面寫著「容器是平面草圖，正式版是 3D 模型」）的示範畫面是平面草圖，`build` 照著實作，畫面一樣粗糙。使用者希望比較頁直接給「接近真實實作」的示範，實作也要做到同樣的完成度。

限制：

- `SKILL.md` 上限 230 行、44,500 字元，目前只剩約 6 字元；只能做同長度替換（`V1–V14` → `V1–V15`）。
- 讀取清單 `build` 88,478／90,000、`direction` 120,724／128,000、Every Mode 23,540／24,000（2026-12-21 量測，`node uiux-director/scripts/reading-list.mjs --sizes`）。
- craft checklist 的 ID 穩定：新項目往後加，不改既有編號。
- 比較頁要能離線開啟：不載入字型服務、CDN、遠端圖片。
- 示範的 CSS 只用 `var(--md-sys-*)` 與 `var(--md-comp-*)`；px 只用在示範的寬度與 1px 細線。

## Goals / Non-Goals

**Goals:**

- 比較頁的每個示範是「做完的畫面」：整個畫面、同一套圖示、真的圖表與素材、識別點畫到上線的樣子；看得出哪些是範例資料、哪些是替身。
- PM 選定後留下一張可以並排對照的基準畫面（截圖），記在 `DESIGN_DIRECTION.md`。
- `build`、`fix`、`review` 用新的 V15 拿實際畫面對照基準畫面，退成佔位或少了 app bar／導覽處理的畫面會被抓出來。
- 範本本身示範這個完成度，AI 照抄範本時不會再抄出草圖。

**Non-Goals:**

- 不做新的 script，不自動比對像素；V15 由看圖判斷，和其他 V 檢查一樣。
- 不改其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`）的內容。
- 不替舊專案自動補基準畫面；只提議，PM 同意才做。
- 不改導覽結構的決定方式：示範畫面畫出的導覽項目來自產品現有導覽或核心任務，結構仍在體驗地圖步驟確認。
- 不改比較頁的其他規則（同內容、同主要操作、只用 token、會動、離線、字體偵測、`#no-color`）。

## Decisions

### 示範畫面做到上線的完成度，而不是留著草圖另外補一步

示範畫面要畫出整個畫面（手機的狀態列區域、有動作的 app bar、產品的導覽、內容到畫面底部）、同一套圖示、內容有的圖表與圖片，以及畫到上線樣子的識別點；頁面不再稱它為示意。

理由：PM 是看著選的，選擇又確認示範畫面顯示的一切；草圖顯示不出完成度，PM 等於沒看到就確認了。讓示範本身做到完成度，選擇才有意義，`build` 也有東西可以照。

替代方案：保留草圖，選定後再加一步「畫高保真版」——PM 仍然是看草圖做選擇，而且多一輪往返；只在 `build` 加「不要照比較頁的完成度」——沒有目標可以對照，AI 仍然會自己猜。

### 做不到的部分用真實素材代替並寫明

識別點或內容需要的素材還不存在（3D 模型、插畫、攝影）時，用產品現有最接近的真實素材代替，複製到 `product-design/direction-assets/`，用相對路徑載入，並在頁面說明裡寫出替身。不用灰框、方框裡一個字或 emoji 佔位。

理由：替身讓 PM 看到接近真實的畫面，同時知道哪裡之後會換；佔位會被 `build` 當成設計照做。資產放在 `product-design/` 底下才能離線開啟，也讓 `build` 重用同一批檔案。第三方圖片仍然只用 PM 提供的。

替代方案：直接連結產品網站上的圖片——違反離線規則，連結也可能失效。

### 示範在給 PM 看之前先跑 craft checklist

每個示範在主要裝置尺寸、收合與展開兩個狀態跑一次 craft checklist，修掉不通過的項目再給 PM。讀取清單 `direction` 加入 `visual-craft.md › The Craft Checklist`，讓方向步驟拿得到清單。時間不夠時，兩個做完的方向勝過三個草圖（規則原本就允許兩到三個）。

理由：示範的品質門檻要和做好的畫面一樣，否則基準畫面本身就不及格。

### 基準畫面是選定示範的截圖，存在 `product-design/reference-screens/`

PM 選定後，把選定示範的收合與展開狀態，在主要裝置尺寸截圖，存成 `reference-screens/<YYYY-MM-DD>-rest.png` 與 `-open.png`；`DESIGN_DIRECTION.md` 新增 `## Reference Screen` 段落記下截圖、來源（比較頁上的錨點）、尺寸、替身與確認狀態。

理由：截圖固定不變，任何 agent 都能把它和自己的畫面並排看；比較頁之後可能被修改或加新方向。和 `history/` 分開：`history/` 存做出來的畫面，基準畫面是要做到的目標。

替代方案：只記比較頁的錨點——頁面會變，而且要先跑起來才看得到；存成另一份 HTML——多一份要維護的檔案，`build` 對照時仍然要截圖。

### 混搭先畫成一個示範

PM 混搭時，先把混搭結果畫成比較頁上的一個示範，給 PM 看，同意後才從它截基準畫面。

理由：基準畫面必須是 PM 看過的東西；混搭時 AI 自己想像的組合沒有人確認過。

### V15 Reference finish 往後加

craft checklist 新增 V15：做好的畫面放在基準畫面旁邊，app bar 與導覽的處理方式、圖示家族與線寬、字的角色與數字樣式、識別點的畫法都一樣，沒有任何部分退成佔位。沒有基準畫面時 V15 不適用：說一句並提議補做，不憑空假設一張基準畫面。`build` 與 `fix` 的 Look At The Result 第 2 步打開截圖並排判斷；`review` 照 Craft Checks In Review 的嚴重度規則回報。

理由：V1–V14 都是規則，沒有一項問「有沒有做到選定的完成度」；把完成度變成有 ID 的檢查，`build` 的自我檢查與 `review` 都會引用它。

替代方案：把完成度併進 V12（識別點）——V12 只問識別點有沒有出現，不管 app bar、圖示與資料呈現。

### 舊專案補做基準畫面只確認完成度

已經有方向、沒有基準畫面的專案，V15 不適用時提議補做；PM 同意後，用已記錄的 Token Plan 照新規則畫一張核心任務畫面（放在比較頁、或在沒有比較頁時用範本建一頁只有這一段），給 PM 看過才存。補做不改任何已記錄的決定；和已記錄的方向不同的地方照 Authority 當作方向變更處理。之後的方向變更改到基準畫面顯示的東西時，V15 以已記錄的條目為準，並提議換一張。

理由：使用者遇到的正是這種舊專案（方向已選、示範是草圖）；提議而不自動做，因為畫一張要花時間，也要 PM 看過。

### 範本的範例示範升級成完整畫面

範本三個範例改成完整手機畫面：狀態列、app bar 與圖示按鈕、底部導覽列（四個分頁，三個方向同樣的項目、各自的樣式）、一套 inline SVG 圖示（`<symbol>` 與 `<use>`，線寬由 `--md-comp-*` 槽位決定）、清單的走勢小圖（方向 A）與今日損益走勢（方向 C）；範例資料從 4 檔增加到 8 檔。畫面比例用 `aspect-ratio`，不寫死高度。範本開頭的填寫說明改成新的規則。

理由：AI 填範本時會照抄範例的完成度；範例本身是完整畫面，照抄出來的也是。

## Implementation Contract

**行為：**

- 讀 `direction` 清單的 agent 會讀到：示範要做到完成度（整個畫面、圖示、圖表、素材、識別點）、替身要寫明、示範要先跑 craft checklist、頁面說明不再說「示意」，以及 `## The Reference Screen` 的存檔與記錄步驟。
- 讀 `build`、`fix`、`review` 清單的 agent 會讀到 V15，以及 Look At The Result 第 2 步「打開基準畫面截圖並排判斷 V15」。
- Every Mode 清單的情況表有一列：`DESIGN_DIRECTION.md` 沒有 Reference Screen 而 PM 同意補做，或基準畫面要換 → `design-direction.md › The Reference Screen`。
- `project-memory.md › What To Read` 有一列說 `reference-screens/` 與 `direction-assets/` 什麼時候讀。
- `DESIGN_DIRECTION.template.md` 有 `## Reference Screen` 段落與表格。
- 範本打開時：三個示範都有狀態列、app bar（含圖示按鈕）、底部導覽列、同一套 SVG 圖示；方向 A 每列有走勢小圖、方向 C 有今日走勢圖；按「新增股票」三個示範各自展開／滑出／換頁；`#no-color` 仍分得出三個方向；頁面說明不再有「示意」。

**介面與資料形狀：**

- 新檔案路徑：`product-design/reference-screens/<YYYY-MM-DD>-rest.png`、`<YYYY-MM-DD>-open.png`；素材資料夾：`product-design/direction-assets/`。
- `DESIGN_DIRECTION.md` › Reference Screen 表格欄位：Item、Value；Item 為 At rest、Open、Source、Viewport、Stands in，另有一行 Confirmation。
- craft checklist 新列：`| V15 | Reference finish | ... |`，接在 V14 之後。

**失敗模式：**

- 沒有基準畫面：V15 不適用，說一句並提議；不擋任何模式。
- 畫面跑不出來：照 Look At The Result 第 6 步說略過，V15 一起略過。
- 方向變更後基準畫面過時：V15 以已記錄的條目為準，提議換一張。

**驗收：**

- `node uiux-director/scripts/reading-list.mjs --check` 通過；`--sizes` 每個清單都在上限內（若 `direction` 超過，依決定提高上限並在 verification notes 記下數字）。
- `node --test uiux-director/scripts/*.test.mjs`、`node --test scripts/test_install_agent_skills.mjs`、`node --test scripts/test_skill_consistency.test.mjs` 全部通過。
- `grep -c "V15" uiux-director/references/visual-craft.md` 大於 0；V1–V14 的定義列沒有改動（`git diff` 只在 V14 之後新增）。
- `grep -n "方向示意\|direction sketch" uiux-director` 沒有結果（說明頁與文件也不再說比較頁是示意）。
- 範本截圖：1440 寬、390 寬、`#no-color`、三個示範的展開狀態都看過；範本 demo CSS 沒有 hex、沒有 `--md-ref-*`、沒有字面時間值；`scan_ai_tells.mjs` 對範本沒有新的發現。
- `SKILL.md` 行數與字元數仍在上限內；其他 skill 的 diff 為 0 行。
- 重新安裝到 Claude Code 與 Cursor 後 `diff -rq` 為 0 行。

**範圍：**

- 範圍內：上面列出的 references、assets、`SKILL.md` 同長度替換、三份文件、說明頁（本機、artifact、Vercel）。
- 範圍外：任何 script 的行為、其他 skill、自動像素比對、替既有專案補基準畫面。

## Risks / Trade-offs

- [做一個完成度高的示範要花更多時間與 token] → 規則明說兩個做完的方向勝過三個草圖；圖示用 `<symbol>` 重用，不每個示範重畫。
- [示範太像成品，PM 以為產品已經做好] → 頁面說明寫明哪些是範例資料、哪些是替身。
- [基準畫面過時] → 方向變更時 V15 以記錄為準，並提議換一張；截圖帶日期，舊的留著。
- [`direction` 清單加了 The Craft Checklist 可能超過 128,000] → 實作後量測；超過時提高上限（先例：本 repo 的 `map`、`story` 上限曾因內容增加而提高），並在 verification notes 記下前後數字。
- [範本檔案變大] → 只增加完整畫面需要的 markup；實作後量測檔案大小並記錄。
