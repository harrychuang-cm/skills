## Summary

讓 `uiux-director` 每次少讀一點規則：小修改讀一份短清單，狀態檢查的說明改由腳本在需要時印出，並先建一組評估情境，確認少讀之後行為沒有變差。

## Motivation

`uiux-director` 做一次 `build` 會先讀 `SKILL.md`（44,478 字元）和 `build` 閱讀清單（91,948 字元，2026-12-23 量測）。規格規定 `build` 清單不超過 90,000，`uiux-director/references/reading-list.md` 的上限卻已經調到 92,000，兩邊不一致。

讀得多有兩個壞處：規則越多，每一條被照做的機率越低；留給專案程式碼與設計文件的空間也越少。現在不管是改一個按鈕的字，還是做一整個新畫面，讀的份量都一樣，其中約 15,000 字元是動效規則，約 7,600 字元是視覺手法，改文案時都用不到。

接下來的 change `add-uiux-director-skill-registry` 還會在每個模式都要讀的段落加內容，所以要先騰出空間。

## Proposed Solution

- **小修改的短清單。** `reading-list.md` 新增 `build-small`：改文案、一個尺寸、一個間距，或換成另一個既有的顏色 token 時使用，不含動效段落、視覺手法、設計原則與慣例的寫法。依現有段落大小計算約 53,300 字元，是現在 `build` 的 58%。做到一半發現不只是小修改，就用 `reading-list.mjs build --after build-small` 補讀其餘段落。模式仍然是 `build`，不新增模式。
- **狀態檢查的輸出自帶說明。** `project-memory.mjs status` 已經會替每個 `due` 項目印一句話；把 `project-memory.md` › The Status Check 表格裡較完整的指示移進那句話，只有真的到期的項目才會印。完整的表格與手動做法移到新段落 `The Status Check Without Node`，只有不能跑 Node 時才讀。每個模式都少讀約 3,800 字元。
- **移走 `build` 用不到的一段。** `visual-craft.md` › Look At The Result 最後一段只跟 `discover` 的比較頁有關（917 字元），移到自己的段落，由 `direction` 清單讀。
- **上限調回規格的數字。** 上面兩項做完，`build` 估計約 87,200 字元，`reading-list.md` 的上限從 92,000 調回 90,000，其他清單的上限也依實測往下調。
- **評估情境。** 新增 `evals/uiux-director/`（在 skill 資料夾外，不會被安裝）：一個範例專案與五個情境，各自列出應該做到與不該做的事。改動前先跑一次當基準，改完再跑一次比較；原本做得到的事，改完也要做得到。
- `SKILL.md` 的 Loading And Scope 補一句何時用 `build-small`，字數從 Proactive Use 段落中已寫在 `proactive-use.md` 的括號說明騰出來，總字數不增加。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Alternatives Considered (optional)

寫在 design.md 的 Decisions。

## Impact

- Affected specs: `uiux-director-skill`（修改「Reading list by mode」；新增「Short reading list for small visible edits」「Status output carries its own instructions」「Build evaluation scenarios」）
- Affected code:
  - Modified: `uiux-director/SKILL.md`、`uiux-director/references/reading-list.md`、`uiux-director/references/project-memory.md`、`uiux-director/references/visual-craft.md`、`uiux-director/references/build-rules.md`、`uiux-director/references/proactive-use.md`、`uiux-director/references/design-direction.md`、`uiux-director/references/typeface-plan.md`、`uiux-director/scripts/project-memory.mjs`、`uiux-director/scripts/test_project_memory.test.mjs`、`uiux-director/scripts/test_reading_list.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`、`uiux-director/README.md`、`docs/skills-usage.md`、`README.md`
  - New: `evals/uiux-director/README.md`、`evals/uiux-director/fixture/`、`evals/uiux-director/scenarios/`
  - Removed: （無）
