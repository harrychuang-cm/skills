## Why

`uiux-director` 會把一部分工作交給 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`，但安裝腳本在一般安裝時只複製被點名的 skill。結果是：照 README 只裝 `uiux-director` 的人，其他三個都沒有，skill 只能退回精簡規則，而且使用者不會知道少了什麼。目前這台電腦就是這個狀況（`ds-governance` 在 Claude Code、Cursor、Codex 三邊都沒裝）。同樣的問題也發生在其他有登記相依關係的 skill 上，例如只裝 `native-product-implementation` 不會帶上它必須有的 `ds-governance`。

相依關係其實已經登記在 `scripts/skill-dependencies.json`，只是一般安裝不讀它，只有 `--record-usage`（把用到的 skill 連同紀錄交付到專案）才會讀。

## What Changes

- **BREAKING（安裝行為）**：一般安裝在用 `--skill` 點名 skill 時，會一併安裝登記表裡它需要的 skill。新增 `--no-deps` 可以回到只裝點名的 skill。`--skill all` 本來就裝全部，行為不變。
- 被帶進來的 skill 如果目的地已經有了，就保留原樣，不覆蓋也不報錯，即使加了 `--force` 也一樣；`--force` 只取代被點名的 skill。輸出會列出哪些是新增的、哪些是保留的，以及是誰需要它。
- 被點名的 skill 已存在而沒有加 `--force` 時，改成在複製任何檔案之前就報錯，不會留下裝到一半的狀態。
- 登記表新增第三種關係 `companion`（搭配的 skill）：一般安裝時跟著被點名的 skill 一起裝，但不算進 `--record-usage` 的交付內容，也不會再往下帶它自己的 companion。`uiux-director` 以這個關係登記 `storybook-product-prototype`。
- 新增 `--missing-only`：只補上還沒有的 skill，已存在的（包含被點名的那個）完全不動。這是給 skill 在使用時自動補裝用的。
- 使用者範圍（`--scope user`）安裝完成後，在 skills 資料夾留下一個小檔案 `.cm-skills-source.json`，記下這份 cm-skills 的位置，之後 skill 才找得到安裝腳本。
- `uiux-director` 在每次對話第一次執行模式時檢查三個搭配的 skill 在不在；缺少而且找得到 cm-skills 時，自己執行安裝腳本補上並用一句話告知；找不到或裝不了時，給一行安裝指令並改用內建的精簡規則。這個檢查不會擋住 PM 的要求。
- `figma-m3-variables` 不在這個 repo，維持「有裝才用」：不會自動安裝；用到而沒有時，用一句話說明它要另外安裝。

## Non-Goals (optional)

（留空，範圍排除寫在 design.md。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `project-skill-delivery`：一般安裝預設帶上登記的相依 skill；新增 `companion` 關係、`--no-deps`、`--missing-only`、來源位置紀錄；`--record-usage` 的交付內容維持只含 `required` 與 `support`。
- `uiux-director-skill`：搭配 skill 的登記內容增加 `storybook-product-prototype`；新增使用時的檢查與補裝。

## Impact

- 受影響的規格：`openspec/specs/project-skill-delivery/spec.md`、`openspec/specs/uiux-director-skill/spec.md`
- 受影響的程式與資料：
  - scripts/install_agent_skills.mjs
  - scripts/test_install_agent_skills.mjs
  - scripts/skill-dependencies.json
- 受影響的 skill 文件：
  - uiux-director/SKILL.md
  - uiux-director/references/companion-skills.md（新增）
  - uiux-director/README.md
- 受影響的說明文件：
  - README.md
- 對既有使用方式的影響：原本 `--skill <名稱>` 只裝一個 skill 的指令，現在會多裝登記的相依 skill（已存在的不動）。需要舊行為時加 `--no-deps`。`--record-usage` 的結果不變。
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype` 這三個 skill 的內容。
