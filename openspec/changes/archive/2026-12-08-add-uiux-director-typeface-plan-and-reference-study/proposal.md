## Why

先前的美感評估留下兩項還沒做，兩項都直接影響「看起來像不像模板」：

- 字體只記一個家族名稱。沒有規劃時，產品就是系統預設字體加預設字重，數字用中文字體附帶的數字；比較頁只能用開啟者電腦上剛好有的字體，候選方向之間的字體差異 PM 看不到，也不知道自己看到的是不是預定的字體。
- PM 給的參考截圖只整理成「借什麼／不借什麼」。「喜歡它很乾淨」被記成「版面乾淨」，真正造成那個感覺的東西（強調色佔多少面積、字有幾種大小、間距的比例）沒有被找出來，做出來的還是模板。

使用者要求繼續優化這個 skill，這兩項是上次回報時列出的下一步。

## What Changes

- 新增 `uiux-director/references/typeface-plan.md`：字體從哪裡來（品牌證據、平台、使用者與任務、語氣）、中文字體的種類與各自的語氣（黑體、明體、圓體、楷體、展示字）、數字與拉丁字體怎麼選、系統字體或載入字體的取捨、要記錄的字體計畫、比較頁怎麼如實呈現字體、`build` 與 `review` 怎麼用。
- `DESIGN_DIRECTION` 模板的 Typescale 段落新增字體計畫表：品牌角色與一般角色的字體、數字字體、使用的字重、字體堆疊、交付方式（只用系統字體，或隨產品交付的檔案與量到的大小）、授權。第 5 項決策的名稱與編號不變。
- 比較頁範本：每個候選方向下方由頁面自己寫出「這台電腦實際顯示的是哪個字體」；字體只在電腦已安裝、或檔案放在 `product-design/fonts/` 時才真的顯示，仍然離線、不從網路載入。
- 視覺工藝清單新增 V14「字體」：畫面顯示的是記錄的字體或計畫指定的替代字體、字重都在計畫內而且不是瀏覽器加粗的、數字用記錄的數字字體。既有的 V1–V13 編號不變。
- `build` 與 `fix`：沒有先問不加入字體檔、字體套件或字體服務的連結，詢問時說明大小與授權。
- 新增 `uiux-director/references/reference-study.md`：針對 PM 喜歡的參考，從 PM 說喜歡的那一點出發，讀出二到四項可以數或量的東西（構圖、字級對比、字體、間距節奏、密度、顏色比例、形狀與表面、對齊），借「關係」不借「數字」，不借品牌識別；每項標明是量出來的還是估計的；結果寫進 `PRODUCT_BRIEF.md` 並用兩三句話告訴 PM。
- 新增 `uiux-director/scripts/reference-measure.mjs` 與測試：讀 PNG 截圖，回報各顏色佔的面積（中性、帶色調的中性、彩色，以及色相群）、由上到下的內容列與列之間的間距、內容的左邊界。只用 Node 內建模組。
- `PRODUCT_BRIEF` 模板的 PM References 新增 Reference Study 表。
- `uiux-director/SKILL.md` 只改既有的行（上限 230 行）；`description` 加入 type 與觸發詞「字體」，拿掉觸發詞清單裡的 UX review（上限 1024 字元）。Modes 的兩張表不改。
- `uiux-director/README.md`、repo 的 `README.md`、`uiux-director/agents/openai.yaml` 同步說明。

## Non-Goals (optional)

（見 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增字體計畫、比較頁如實呈現字體、`build` 與 `review` 的字體規則與 V14、參考研究的方法，以及量測截圖的腳本。

## Impact

- Affected specs: `uiux-director-skill`（只新增需求，不改既有需求的文字）
- Affected code:
  - New: uiux-director/references/typeface-plan.md, uiux-director/references/reference-study.md, uiux-director/scripts/reference-measure.mjs, uiux-director/scripts/test_reference_measure.test.mjs
  - Modified: uiux-director/SKILL.md, uiux-director/references/design-direction.md, uiux-director/references/visual-craft.md, uiux-director/references/md3-token-method.md, uiux-director/references/product-research.md, uiux-director/references/discovery-interview.md, uiux-director/references/proactive-use.md, uiux-director/references/build-rules.md, uiux-director/references/review-report-template.md, uiux-director/assets/DESIGN_DIRECTION.template.md, uiux-director/assets/PRODUCT_BRIEF.template.md, uiux-director/assets/agent-pointer.snippet.md, uiux-director/assets/direction-comparison.template.html, uiux-director/agents/openai.yaml, uiux-director/README.md, README.md
  - Removed: (none)
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor` 的內容。
- 沒有新增相依套件；腳本只用 Node 內建模組。
