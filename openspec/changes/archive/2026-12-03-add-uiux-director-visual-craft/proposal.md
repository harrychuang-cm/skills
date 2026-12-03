## Why

`uiux-director` 目前能穩定做到「不像 AI 做的、整齊、符合 TA」，但做不到「有美感、有設計感」，結果容易像 template。2026-12-03 的評估找到原因：規則幾乎都是「不要做什麼」與「要講得出理由」，品味排在最後、感覺詞直接被退回；比較頁的候選方向只換 token、版面完全相同；八項設計決策沒有「這個產品靠什麼被認出來」；`build` 做完不看畫面，`review` 不檢查對齊、節奏、字級對比這類工藝。使用者實際試用的專案也印證：重新設計後的畫面整齊好讀，但特色來自原本就有的品牌，新做的部分是一張規矩的表格。

## What Changes

- 每個候選方向多一句設計概念與一到兩個識別點。識別點由內容、品牌或受眾而來，不是裝飾；選定後寫進 `DESIGN_DIRECTION.md` 新的 Concept And Signature 段落，`anti-ai-style` 會把它當成已選定的方向。
- 比較頁的候選用同一份內容與同一個主要操作，但構圖與資訊層級的做法可以不同：至少一個候選的構圖和其他不同，候選標示「穩健」或「大膽」，去掉顏色後仍分得出來。**取代**原本「同一份 demo markup 套所有候選」的做法。
- 新增 `uiux-director/references/visual-craft.md`：正面的工藝做法（構圖與比例對比、字級對比與中文排版、間距節奏、對齊、形狀與表面的性格、圖示與圖像、資料呈現、狀態畫面的語氣、動態的性格），以及一份有編號的工藝檢查清單。
- 感覺詞不再直接退回。PM 說「沉穩」「專業」「溫暖」「高級」時，追問它要讓使用者感覺或做到什麼、哪個參考有這種感覺，翻成具體做法並連同原詞記錄；感覺詞本身仍不能當理由。
- `build` 與 `fix` 做完畫面後自己看一輪：能渲染時截圖，對照方向與工藝清單檢查，在要求的範圍內最多修一輪再交；不能渲染時說明略過。
- `review` 多一組工藝檢查，發現以清單編號為依據寫進健檢報告。
- 字級與形狀的性格由方向決定，Material Design 3 的字級與圓角數值只是起點。
- `SKILL.md` 的 Baseline Rules 搬到 `visual-craft.md`，騰出空間給上述步驟；description 加入美感、設計感等觸發詞。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 修改「Design direction comparison with references and demo」（候選有概念與識別點、構圖可以不同）；新增設計概念與識別點、感覺詞翻譯成做法、視覺工藝指引與清單、渲染後自我檢查、健檢的工藝檢查五項需求。

## Impact

- 新增：uiux-director/references/visual-craft.md
- 修改：uiux-director/SKILL.md、uiux-director/README.md、uiux-director/agents/openai.yaml
- 修改：uiux-director/references/design-direction.md、uiux-director/references/md3-token-method.md、uiux-director/references/discovery-interview.md、uiux-director/references/review-report-template.md、uiux-director/references/designer-check.md
- 修改：uiux-director/assets/DESIGN_DIRECTION.template.md、uiux-director/assets/direction-comparison.template.html
- 修改（演練後的修正帶入，原本不在範圍內）：uiux-director/references/color-system.md、uiux-director/assets/color-system.template.html
- 修改：uiux-director/assets/agent-pointer.snippet.md（文件說明加上設計概念與識別點）、uiux-director/references/product-research.md（PM 的參考可以對應到概念與識別點）
- 修改：README.md 的 uiux-director 段落
- 規格：openspec/specs/uiux-director-skill/spec.md（封存時套用）
- 不修改 anti-ai-style、ds-governance 與安裝腳本；已安裝的使用者以安裝腳本加 --force 重裝即可，目標專案既有的 product-design 文件不需要遷移（缺少的段落在下次改方向時補上）。
