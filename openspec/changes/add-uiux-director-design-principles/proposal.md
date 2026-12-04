## Why

`uiux-director` 把設計方向記成「已經決定的答案」：設計概念、識別點、八項決策、密度、token 計畫、動效計畫。遇到這些文件沒寫到的情況（新的元件、沒設計過的狀態、兩個要求互相衝突、刪除要先確認還是事後復原），AI 只能自己從概念和決策去推，每個 session、每個 AI 推出來的不一定一樣，PM 也沒有東西可以對照或反駁。

產品缺的是一份「怎麼選」的規則：三到五條設計原則，寫明這個產品在兩個都合理的做法之間選哪一邊、為了它放掉什麼、理由是誰的什麼需求。使用者於 2026-12-04 確認要加上這個能力。

## What Changes

- 新增 `uiux-director/references/design-principles.md`：
  - 什麼是產品的設計原則，和設計概念、八項決策、識別點、不做的事、基本規則各差在哪。
  - 五項測試：有立場（別的產品可以合理地選相反的）、有代價（寫出放掉什麼）、來自這群使用者（受眾、任務或證據的理由）、能決定一個實際情況（附一個這個產品的例子）、說的是決策沒說的事（不是把某個數值或通用規則重寫一次）。
  - 數量三到五條、依優先順序排列，兩條衝突時排前面的優先。
  - 從哪裡找：brief 的受眾與使用情境、核心任務、研究發現、PM 的參考與感覺詞、設計概念、既有產品已經做對的地方，以及 `design-system/DESIGN_PRINCIPLES.md`（有的話）。
  - 怎麼用原則做決定、沒有原則時怎麼辦、健檢時怎麼檢查。
- `DESIGN_DIRECTION.md` 模板新增 Design Principles 段落，放在 Concept And Signature 之後、Design Decisions 之前。八項決策的名稱與編號不變。
- `discover` 的方向步驟：先依 brief 與研究起草三到五條原則，所有候選方向都遵守；比較頁在候選方向之後列出這些原則與每一條在示範畫面上看得到的地方，頁首有一行連到它；提出比較頁時一併問原則有沒有要改的。PM 回答後記為 `confirmed`，PM 沒有提到的記為 `unconfirmed` 並列入 Open Questions。
- `build`、`fix`、`feature-change`：文件沒有回答的畫面選擇，依原則的順序決定，並在說明結果的那一句裡點名是哪一條；PM 的要求和原則衝突時照做，並用一句話說出是哪一條、另一個做法是什麼；已確認的具體決定優先於原則。
- `review`：以已記錄的原則檢查核心任務的畫面，違反的列為發現，依據寫明是哪一條原則。
- 沒有記錄原則的專案（舊的 `DESIGN_DIRECTION.md`，或沒有設計方向）：不為了做決定或檢查而自己編原則；有方向但沒有原則時，提議一次由 AI 起草、PM 確認。
- `designer-check`：設計原則屬於設計師決定的範圍，排在每個畫面都受影響的問題裡。
- 專案指示區塊（`assets/agent-pointer.snippet.md`）加入設計原則，讓沒有載入 skill 的 session 也知道文件沒寫到時依原則決定。
- `uiux-director/SKILL.md` 的 description 加入 principles 與觸發詞「設計原則」，為了維持在 1024 字元內，拿掉觸發詞清單裡的 `design director`（description 開頭已有這個詞）。
- `uiux-director/README.md`、repo 的 `README.md`、`uiux-director/agents/openai.yaml` 同步說明。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 新增產品設計原則的要求：方向步驟起草並記錄原則、用原則決定文件沒回答的選擇、健檢以原則為依據。

## Impact

- Affected specs: `openspec/specs/uiux-director-skill/spec.md`（新增三項需求，不修改既有需求）
- Affected code:
  - New: uiux-director/references/design-principles.md
  - Modified: uiux-director/SKILL.md
  - Modified: uiux-director/README.md
  - Modified: uiux-director/agents/openai.yaml
  - Modified: uiux-director/assets/DESIGN_DIRECTION.template.md
  - Modified: uiux-director/assets/DESIGNER_CHECK.template.md
  - Modified: uiux-director/assets/agent-pointer.snippet.md
  - Modified: uiux-director/assets/direction-comparison.template.html
  - Modified: uiux-director/references/design-direction.md
  - Modified: uiux-director/references/designer-check.md
  - Modified: uiux-director/references/feature-change.md
  - Modified: uiux-director/references/proactive-use.md
  - Modified: uiux-director/references/review-report-template.md
  - Modified: uiux-director/references/visual-craft.md
  - Modified: README.md
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor` 的內容。
- 沒有新增相依套件或腳本。
