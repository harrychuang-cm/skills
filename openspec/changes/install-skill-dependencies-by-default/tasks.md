## 1. 安裝腳本

- [x] 1.1 一般安裝預設帶上登記的相依 skill：`scripts/install_agent_skills.mjs` 在 `--skill` 是明確清單且沒有 `--record-usage` 時，連同 `scripts/skill-dependencies.json` 裡的 `required`、`support` 相依（一路往下）一起安裝；`--no-deps` 只裝點名的 skill 且不讀登記表；`--skill all` 不讀登記表；登記表格式錯誤、相依沒有資料夾、循環時，在複製前報錯並在訊息中提到 `--no-deps`；輸出列出每個被帶進來的 skill 是誰需要、哪種關係（規格 Dependency installation by default）。驗證：`node --test scripts/test_install_agent_skills.mjs` 中新增的測試通過，包含「點名 native 會裝 ds-governance 與 frontend」「`--no-deps` 只裝 native」「相依缺少時目的地不變且訊息含 `--no-deps`」，原本固定「只裝點名的」的測試改成檢查新的預設行為。
- [x] 1.2 被帶進來的 skill 已存在時保留原樣，並在複製之前先檢查所有目的地：相依已存在時不覆蓋也不報錯（加了 `--force` 也一樣），輸出列為已安裝並附上如何更新的提示；被點名的 skill 已存在而沒有 `--force` 時，列出所有衝突並在沒有複製任何檔案的情況下結束（規格 Existing copies of dependencies are kept）。驗證：新增測試「`--force` 取代點名的 skill、內容不同的既有相依保持原內容、缺的相依補上」與「點名的 skill 已存在且沒有 `--force` 時目的地快照不變」通過。[after: 1.1]
- [x] 1.3 companion 關係只帶一層，不進 record-usage：登記表的 `role` 接受 `companion`；一般安裝只帶被點名 skill 的 companion，被帶進來的 skill 只貢獻它的 `required`、`support`；`--record-usage` 略過 companion，且與 `--no-deps`、`--missing-only` 併用時報錯（規格 Companion role 與 Project Skill Delivery）。驗證：新增測試「companion 的 companion 不會被安裝、它的 required 會」「`--record-usage` 的交付與 `docs/SKILL_USAGE.json` 不含 companion」「不認得的 role 仍然報錯」「衝突的參數報錯且不寫入」通過，既有的 `--record-usage` 測試不需要改動斷言就通過。[after: 1.2]
- [x] 1.4 --missing-only 只補上還沒有的 skill：加上這個參數時，已存在的目的地（包含被點名的 skill）一律不動、不報錯，只安裝不存在的；全部都在時印出沒有需要安裝的並正常結束；與 `--force` 併用時報錯（規格 Missing-only installation）。驗證：新增測試「點名的 skill 已存在、相依缺少時只補相依且結束碼為 0」「全部都在時快照不變」「與 `--force` 併用報錯」通過。[after: 1.3]
- [x] 1.5 來源位置記在 skills 資料夾，只在使用者範圍寫：使用者範圍的安裝成功後，每個目標的 skills 資料夾有 `.cm-skills-source.json`（`schemaVersion` 1、`repository` 為這份 checkout 的絕對路徑、`installer` 為 `scripts/install_agent_skills.mjs`）；內容相同不重寫；專案範圍與 `--dry-run` 不寫；skill 資料夾裡不多出任何檔案（規格 Source checkout pointer）。驗證：新增測試以暫存的 HOME 執行使用者範圍安裝並檢查檔案內容，另檢查專案範圍與 `--dry-run` 沒有這個檔案。[after: 1.4]

## 2. 登記表與 uiux-director

- [x] 2.1 安裝 `uiux-director` 會帶上三個搭配的 skill：`scripts/skill-dependencies.json` 把 `storybook-product-prototype` 登記為 `uiux-director` 的 `companion`，原有兩個 `support` 不動（規格 Delegation to companion skills with fallback）。驗證：新增測試檢查真實登記表裡每個名稱都有 skill 資料夾；以暫存的 HOME 對真實 repo 執行 `--agent claude --scope user --skill uiux-director`，`uiux-director`、`anti-ai-style`、`ds-governance`、`storybook-product-prototype` 四個資料夾與來源位置檔都出現，再以 `--record-usage` 安裝到暫存專案確認不含 `storybook-product-prototype`。[after: 1.5]
- [x] 2.2 uiux-director 每次對話檢查一次，只在使用者範圍自動補裝；figma-m3-variables 維持有裝才用；檢查與補裝的步驟放在新的 reference：新增 `uiux-director/references/companion-skills.md`，寫明何時檢查、怎樣算在、如何找到 cm-skills、要執行的 `--missing-only` 指令、要說的一句話、不能補裝時給的指令、舊的 `design-system-governance` 怎麼處理、`figma-m3-variables` 不在時怎麼說；`uiux-director/SKILL.md` 的 Companion Skills 段落與 Resource Map 指向它（規格 Companion presence check and repair）。驗證：`SKILL.md` 不超過 230 行、description 沒有變動；以 scratchpad 的 `check_links.py` 檢查 `uiux-director/` 的 Markdown 連結全部有效；逐列對照規格裡「Where the copy lives and what the skill does」的四個例子，reference 的步驟都得出相同結果。[after: 2.1]

## 3. 說明文件

- [x] 3.1 讀說明的人知道安裝一個 skill 會帶上它需要的 skill：repo 的 `README.md`（`ds-governance` 安裝說明、Usage 段落、Install one skill）與 `uiux-director/README.md`（「和其他 skill 的關係」與「安裝」）改寫成新的行為，說明 `--no-deps`、`--missing-only`、已存在的不會被覆蓋、`figma-m3-variables` 要另外安裝；安裝腳本的 `--help` 列出兩個新參數。驗證：在這兩份 README 搜尋「Normal installs copy only selected skills」「existing install behavior is unchanged」「建議一併安裝」都沒有結果；`node scripts/install_agent_skills.mjs --help` 的輸出含 `--no-deps` 與 `--missing-only`。[after: 2.2]

## 4. 驗證

- [x] 4.1 整體檢查通過並留下紀錄：`node --test scripts/test_install_agent_skills.mjs` 全部通過；對登記表裡每個有相依的 skill 以 `--dry-run` 在真實 repo 執行一次都成功且沒有寫入；`spectra validate install-skill-dependencies-by-default` 通過。驗證：把各指令的結果與數字寫進 `openspec/changes/install-skill-dependencies-by-default/verification-notes.md`。[after: 3.1]
- [x] 4.2 全新 agent 的使用時補裝演練：在暫存的 HOME 準備只有 `uiux-director` 的 skills 資料夾與有效的來源位置檔，讓沒有這次對話脈絡的 agent 只讀安裝好的 skill 來處理一個做畫面的要求；預期它執行 `--skill uiux-director --missing-only`、用一句話說補了哪些、沒有因此向使用者提問。另做一次沒有來源位置檔的情況，預期它給出安裝指令並繼續。驗證：把實際看到的行為、與預期不同之處、因此做的修正寫進同一份 verification-notes.md。[after: 4.1]
