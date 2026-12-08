## Why

使用者希望 uiux-director 不只給 PM 用，而是整個產品團隊的設計總監代理：一開始就確認對話的人是什麼角色，之後也能把產品交接給不同的 PM、設計師、工程師。現在做不到，有四個原因：

- **整份 skill 只認得 PM。** `SKILL.md` 第一句是「for a product manager」，description 是「for product managers」，回覆規則是「Speak to the PM in plain language」。對話的人是設計師時只有一段例外處理；是工程師時沒有任何規則，會被當成 PM 來問產品決定、聽白話解釋。
- **不知道誰在說話。** `DECISION_LOG.md` 只有一行 `Designer:`。同一個專案由 PM、設計師、工程師各自開 session 時，skill 分不出來，誰說的話都記成「PM in the conversation」，確認權限也就不對。
- **沒有交接。** 設計師有 `designer-check`，新的 PM 或工程師接手時沒有對應的東西：文件有五份以上，沒有一頁告訴他「產品現在是什麼、哪些是定案、哪些在等你決定、你該從哪裡看起」。
- **只有被要求做事時才有用。** 設計總監最常做的事是回答問題（「為什麼這樣設計」「這個狀態該長怎樣」「這兩個做法哪個比較符合我們的產品」）。現在這類問題不對應任何模式，規則是反問「你要哪個模式」。

## What Changes

- **團隊與角色**：`DECISION_LOG.md` 新增 Team 段落（誰、角色、決定哪些範圍、從何時起、到何時止）。決定的範圍分三種：產品（受眾、目的、功能、流程）、設計（外觀與感受：方向、慣例）、工程（技術限制、資料、邏輯）。一個人可以負責多個範圍（一人團隊三個都是）。既有的 `Designer:` 那一行保留。
- **一開始確認角色**：`discover` 的第一個問題連同文件語言一起問「你在這個產品主要負責什麼」；其他模式先做事，在結果之後問一次。之後的 session 以對話中的自述、或 `git config user.name` 對到 Team 的列來認人，不再問。
- **依角色說話與記錄**：對 PM 用白話、先講結論與對使用者的影響；對設計師可以用設計用語、講出條目、檢查編號與 token；對工程師講檔案、元件、token 名稱、狀態、哪些邏輯沒有動、還缺什麼資料。每個人只能確認自己負責的範圍；範圍以外的要求照做（不擋），記成 `unconfirmed` 並開一列給負責的人。新增 `confirmed (engineering)` 給工程限制。
- **既有文件裡的「the PM」**：在 `SKILL.md` 定義一次（負責產品範圍的人），不逐檔改寫。
- **新模式 `handoff`**：有人加入或接手時，產生 `product-design/handoffs/<YYYY-MM-DD>-<role>.md`（新模板 `uiux-director/assets/HANDOFF.template.md`）：產品三行、方向五行、誰決定什麼、等這個角色決定的事、最近的變更、該先讀哪些文件、怎麼和設計總監合作。依角色有不同的重點（PM：功能清單與待決的取捨；工程師：token、慣例、畫面與狀態、哪些是範例資料、等工程回答的問題）。交給設計師仍然走 `designer-check`。同時更新 Team（新的人加入、離開的人記下到何時止）。不改 UI。
- **回答設計問題**：有人問「為什麼這樣設計」「這裡該怎麼做」「哪個做法比較符合我們的產品」而沒有要求改東西時，直接從文件回答並指出依據的條目；文件沒有答案時，依慣例、原則、受眾的順序給建議並明說這還不是定案。不需要指定模式。
- **重新定位**：`SKILL.md` 的開頭、description 與 `README.md` 從「給 PM」改成「產品團隊的設計總監」，觸發詞加入交接與接手。
- **SKILL.md 維持 230 行以內**：Proactive Use 段落的細節移到 `uiux-director/references/proactive-use.md`（那裡本來就有完整版）。

## Non-Goals (optional)

- 不做權限控管或身分驗證。角色是自述加上 git 使用者名稱的比對，沒有強制力。
- 不把既有參考檔裡的「the PM」逐一改成中性用語；只在 `SKILL.md` 定義一次，新寫的內容用範圍（產品、設計、工程）來說。
- 不做「什麼時候用哪個 skill」的調度（下一個 change）；交接給工程師時只列出文件與待回答的問題，接到實作 skill 的路徑留到下一個 change。
- 不通知任何人。交接頁是檔案，要由人轉給對方。
- 不改第一次接觸的四選一問題；角色的問題另外問。
- 不改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 新增團隊與角色（Team、認人、依角色說話、決定範圍與確認權限）、`handoff` 模式、回答設計問題；修改「Installable skill identity」（定位與 description）、「Mode resolution」（第七個模式、設計問題不對應模式）、「Designer on record」（Team 段落與 `Designer:` 那一行的關係）。

## Impact

- Affected specs: `uiux-director-skill`（修改既有能力）
- Affected code:
  - New:
    - uiux-director/references/roles.md
    - uiux-director/assets/HANDOFF.template.md
  - Modified:
    - uiux-director/SKILL.md
    - uiux-director/README.md
    - uiux-director/agents/openai.yaml
    - uiux-director/assets/DECISION_LOG.template.md
    - uiux-director/assets/agent-pointer.snippet.md
    - uiux-director/references/build-rules.md
    - uiux-director/references/designer-check.md
    - uiux-director/references/discovery-interview.md
    - uiux-director/references/proactive-use.md
    - uiux-director/references/project-memory.md
    - uiux-director/scripts/project-memory.mjs
    - uiux-director/scripts/test_project_memory.test.mjs
    - uiux-director/scripts/test_skill_consistency.test.mjs
    - README.md
    - docs/skills-usage.md
  - Removed: (none)
