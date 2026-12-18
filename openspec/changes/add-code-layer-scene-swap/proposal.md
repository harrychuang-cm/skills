## Why

`add-code-layer-scene-ai-edits`（模板 1.7.0）讓 AI 能改 3D 物件的顏色，但不能把場景上的物件換成另一個物件。2026-12-18 使用者在 3d-storybook 用 Code Layer 選了介紹網站頁尾的熊、狗、貓、鴨、羊，要求換成仙人掌拳擊手、果樹、羊、蘑菇、星星。這五次都是把物件參照貼到 Claude Code 的對話，由 Claude Code 直接改程式碼完成的，Code Layer 本身做不到，原因有三：

1. 換物件改的是「哪個物件放在哪裡」，這寫在程式碼裡（頁尾的 `PARADE` 是 `['sheep', 0.95]`，村莊的 `places.ts` 是 `{ name: 'bed', at: [...], scale: 1.5 }`），不在模型檔裡；1.7.0 的閘門 A 只允許改色票檔的色碼。
2. 物件參照只帶物件名稱、尺寸與材質，沒有「這個物件是在哪個檔案哪一行放進來的」。
3. 面板沒有地方選「換成哪一個物件」。

使用者問這件事可不可行，看過兩種做法後決定「A 和 B 都能用」：A 不經 AI、直接替換程式碼裡的物件名稱；B 交給 AI，處理 A 處理不了的寫法。

## What Changes

- **找到放物件的那一行**：從選取物件所在 story 的原始檔出發，沿 dev server（Vite）的模組關係找專案裡的檔案，以 TypeScript 解析，列出所有內容等於物件名稱的字串字面值，附上檔案、行號、那一行的內容，以及旁邊的大小數字（陣列下一個元素是數字，或同一個物件字面值裡的 `scale` 屬性）。只搜尋綁定允許的檔案。
- **A：直接替換（不經 AI）**：面板選好要換成的物件與要改的那一處，Code Layer 把那個字串字面值換成新名稱（保留原本的引號），需要時一併改大小數字；寫入前確認檔案沒變、新名稱在物件清單裡、改完沒有多出語法錯誤；記入日誌，可以還原。Storybook 以 HMR 更新，不必重新載入。
- **B：交給 AI**：3D 的 AI 對話框多一種「換物件」的請求。AI 只能改找到的那幾個檔案；閘門檢查只改了這些檔案、沒有新增或刪除檔案、變更行數在上限內、沒有新增 import、新物件名稱以字串出現在新增的行裡且在物件清單裡、改完沒有多出語法錯誤。通過後不直接寫回，先進入新的 `review` 狀態，在面板上顯示差異，使用者按「套用」才寫回（可以還原），也可以捨棄。
- **面板**：3D 物件的面板多一段「換成…」：列出物件清單（名稱、預覽圖、尺寸，可以篩選），選好後列出找到的位置與那一行的程式碼，有大小數字時預填一個讓外觀大小相近的建議值；按鈕「替換」（A）與「交給 AI…」（B）。找不到位置、找到好幾處、或寫法 A 處理不了時，說明原因並引導改用 B。
- **新的綁定鍵 `scene.swap`**：`files`（放物件的程式碼可能在哪些檔案，glob）、選填的 `preview`（預覽圖路徑樣板）與 `maxLines`（B 的變更行數上限）。需要 `scene.components`，不能和 `tokens` 同時存在。有 `scene.swap` 時即使沒有 `scene.write` 也啟動 3D 寫入引擎（A 用）；B 另外需要 `agent`。推導在偵測到物件清單與 `typescript` 套件時提出這個鍵，列為待確認。
- 模板版本 1.7.0 → 1.8.0；SKILL.md、README、使用指南與清單同步更新。

## Non-Goals (optional)

範圍界線與被否決的作法寫在 design.md。

## Capabilities

### New Capabilities

- `code-layer-scene-swap`: 在 Storybook 裡把場景上的 3D 物件換成物件清單裡的另一個物件：直接替換程式碼裡的物件名稱（A），或交給 AI 修改放物件的程式碼並先給人看差異再套用（B），都可以還原。

### Modified Capabilities

（無：1.7.0 的 3D 顏色修改不變；`code-layer-scene-edits` 尚未封存進主規格，3D 寫入引擎多一個啟動條件寫在新的 capability。）

## Impact

- 綁定：storybook-code-layer/template/code-layer/server/config.mjs（`scene.swap`）。
- 伺服器：新增 server/scene-swap.mjs（定位、A 的替換與檢查、B 的閘門）；修改 server/plugin.mjs（把 Vite 的模組關係交給 app）、server/app.mjs、server/scene-engine.mjs（可寫集合加上 `scene.swap.files`）、server/write-routes.mjs（定位、替換、預覽圖路由）、server/agent/runs.mjs（`swap` 請求、`review` 狀態、套用與捨棄）、server/agent/request-file.mjs、contract.mjs、check-result.mjs、confirm.mjs、messages.confirm.mjs、routes.mjs。
- 推導：storybook-code-layer/scripts/derive_binding.mjs（提出 `scene.swap`）。
- 共用：shared/protocol.ts、shared/api-contract.mjs、shared/reference.ts、兩個語言目錄。
- 畫布：runtime/index.ts（送出 story 的原始檔路徑、替換後以新名稱恢復選取）。
- 面板：manager/agent.ts、manager/store.ts、manager/Inspector.tsx、manager/components/SceneSections.tsx、AgentDialog.tsx、AgentRunReport.tsx、新增 manager/components/SwapSection.tsx。
- 測試：新增 storybook-code-layer/test/test_scene_swap.test.mjs、test/run_scene_swap_browser.mjs（隔離的 3d-storybook 複本、假的 AI）。
- 文件：storybook-code-layer/SKILL.md、README.md、docs/code-layer-guide.html；template/code-layer/package.json、TEMPLATE_MANIFEST.json、KNOWN_MANIFESTS.json。
