## Why

使用者希望 uiux-director 很了解這個 repo 裡的其他 skill：知道什麼時候該直接用哪一個、什麼時候該先安裝。現在它只認得四個：

- `SKILL.md` 的 Companion Skills 只列了 `anti-ai-style`、`ds-governance`、`storybook-product-prototype` 與不在 repo 的 `figma-m3-variables`。cm-skills 另外有 19 個 skill（從截圖或既有程式整理設計系統、把設計系統做成 Storybook、照文件實作 web 或原生畫面、接真實資料、比對畫面與設計稿、平台對齊、簡報、自動化），設計總監完全不知道它們存在。
- 所以 PM 說「這個產品已經有畫面了，先幫我整理出設計系統」或工程師說「方向定了，開始正式實作」時，它會自己硬做，而不是交給專門的 skill。
- 補裝的規則只涵蓋那三個搭配 skill。其他 skill 沒裝時沒有任何說法：既不會安裝，也不會告訴使用者有這個 skill。

## What Changes

- **新增對照表**：`uiux-director/references/skill-routing.md`，依產品所在的階段列出「遇到什麼情況 → 用哪個 skill → 交給它什麼 → 它交回什麼、設計總監從哪裡接手」。涵蓋 repo 裡每一個有 `SKILL.md` 的 skill；和設計無關的也列出來並標明不由設計總監調度。
- **三種處理方式**：
  1. 已安裝：用一句話說要交給哪個 skill、交什麼，然後照那個 skill 的 `SKILL.md` 做。
  2. 沒安裝，而這個請求要的正是那個 skill 做的事：用既有的安裝腳本加 `--skill <name> --missing-only` 補裝，用一句話告知，然後使用。
  3. 沒安裝，只是下一步的建議：用一句話說有這個 skill 可以做什麼，對方同意後才安裝。
  不能安裝時（找不到 cm-skills 資料夾、skill 裝在專案裡、環境不能執行指令）給指令，並用設計總監自己做得到的部分繼續。
- **永遠不做的事**：不為了建議而安裝；不安裝對照表以外的東西；不更新、不取代已經安裝的 skill；不安裝不在 cm-skills 的 skill（`figma-m3-variables`、`figma-componentize`），只在環境有時使用。
- **各模式的接點**：`discover` 的下一步、`review` 發現既有產品沒有設計系統文件時、`handoff` 給工程師時、`build` 遇到缺資料的控制項時，各自指向對照表裡對應的 skill。
- **測試**：一致性測試新增一項：在 cm-skills 裡執行時，repo 的每個 skill 都出現在對照表，對照表裡標為「在 cm-skills」的 skill 都真的存在。repo 新增或移除 skill 而沒更新對照表時，測試會失敗。
- `uiux-director/references/companion-skills.md` 的安裝步驟改成可以帶任意 skill 名稱，兩份文件共用同一套「找 cm-skills 資料夾、執行、告知、不能安裝時怎麼說」的規則。

## Non-Goals (optional)

- 不修改其他 skill 的內容，也不改安裝腳本與 `scripts/skill-dependencies.json`：按需安裝的 skill 不是相依，不會跟著 uiux-director 一起裝。
- 不從網路下載 skill；來源只有這台電腦上的 cm-skills 資料夾。
- 不替其他 skill 做它們的工作，也不改寫它們的流程；設計總監只負責判斷、交接與接回。
- 不自動串接多個 skill 跑完整條流程；每一步仍由人決定要不要繼續。
- 不把 `task-board`（平台，不是 skill）納入。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `uiux-director-skill`: 新增「依情況調度 repo 內的其他 skill」與「按需安裝」兩項需求。既有的「Delegation to companion skills with fallback」與「Companion presence check and repair」不變：三個搭配 skill 的行為照舊，新的規則只管它們以外的 skill。

## Impact

- Affected specs: `uiux-director-skill`（修改既有能力）
- Affected code:
  - New:
    - uiux-director/references/skill-routing.md
  - Modified:
    - uiux-director/SKILL.md
    - uiux-director/README.md
    - uiux-director/references/companion-skills.md
    - uiux-director/references/roles.md
    - uiux-director/references/build-rules.md
    - uiux-director/references/experience-review.md
    - uiux-director/scripts/test_skill_consistency.test.mjs
    - uiux-director/scripts/color-check.mjs
    - uiux-director/scripts/reference-measure.mjs
    - uiux-director/scripts/project-memory.mjs
    - uiux-director/scripts/test_project_memory.test.mjs
    - uiux-director/scripts/test_color_check.test.mjs
    - uiux-director/scripts/test_reference_measure.test.mjs
    - README.md
    - docs/skills-usage.md
    - docs/skills-guide.html
  - Removed: (none)
