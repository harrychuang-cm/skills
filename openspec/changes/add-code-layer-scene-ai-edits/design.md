## Context

Code Layer 1.6.0 的 AI 流程（server/agent/runs.mjs）：瀏覽器送出請求 → 在瀏覽器外確認 → 寫入引擎上鎖（`lockForAgent`）→ 建立整個工作區的複本 → 寫請求檔與 agent-automation 合約 → orchestrator 啟動 AI（Claude Code 只給 `Read Write Edit Glob Grep`，沒有 shell）→ 讀結果 → 範圍閘門（`judgeWorkCopy`，CSS 專用）→ `engine.importAgentChanges` 寫回並記入日誌，可以還原。寫入引擎（server/transaction.mjs）以 token 為中心：需要 postcss、token 檔、元件樣式表，匯入時跑 token 檢查。

只有 `scene` 的綁定（1.6.0 新增）沒有 token，`extendWithWrites` 只註冊唯讀的 AI 路由（原因 `binding-disabled` 與 `read-only: no-token-system`）。

3d-storybook 的 3D 來源（2026-12-18 讀過）：

- 顏色：每個 `blender/source/<物件>.blend` 裡的材質 `clay-<色票>`，Principled BSDF 的 Base Color（線性）與 `diffuse_color`；`clay.clay()` 以 `PALETTE` 的 sRGB 色碼建立材質，之後不再讀 `PALETTE`。
- 產物：`blender/export.py <名稱…>` 開啟 `.blend`、`clay.export_glb`（寫 `models/<名稱>.glb`，並重寫 `models/manifest.json` 裡該物件的條目，部件顏色讀自材質）、`clay.render_preview`（Cycles，寫 `previews/<名稱>.png`，每個約 20 秒）。路徑以 `clay.py` 所在位置推算，所以在複本裡執行就寫在複本裡。
- `pnpm models` = `Blender -b --python-exit-code 1 -P blender/export.py --`。
- Storybook 以 `staticDirs` 提供 `models/` 與 `previews/`，回應 `Cache-Control: no-store`；GLB 由 drei `useGLTF` 在記憶體裡快取，換檔後要重新載入 preview。
- `blender/__pycache__` 與 `blender/objects/__pycache__` 存在（gitignore），Blender 的 Python 會改寫它們；`*.blend1` 是 Blender 存檔時的備份（gitignore）。

## Goals / Non-Goals

**Goals:**

- 在 3D 選取上可以請 AI 改顏色，結果與 CSS 的 AI 修改有同樣的保證：瀏覽器外確認、在複本上工作、通過檢查才寫回、整批可還原、過程中其他寫入被擋下。
- AI 只產生可以機械驗證的文字修改；二進位檔與產物只由 Code Layer 與專案自己的匯出流程產生。
- 對 3d-storybook 以外、同樣「Blender 來源 + 匯出腳本 + 材質名帶色票」的專案可用，差異都寫在綁定。

**Non-Goals:**

- 改幾何、變換、動畫或行為參數；新增或刪除色票；新增物件。
- 同時有 CSS token 與 `scene` 的綁定裡的 3D 修改（兩個寫入引擎共用狀態目錄與 lock，留待之後）。
- 執行時期的色票預覽（不經 AI 的即時換色）。
- Blender 以外的 3D 來源（Maya、glTF 直接編輯）。

## Decisions

### AI 只能做兩種修改：色票值與部件指定

AI 沒有 shell，也不該碰二進位檔。可以驗證、而且足以表達「把兔子的鼻子改成紫色」「整體暖一點」的修改只有兩種：

1. **色票值**：色票檔（`scene.palette.source`）在 `block` 區塊內既有條目的色碼。檢查（閘門 A 之一）：區塊前後的文字逐字相同；區塊內行數相同，每一行要嘛不變，要嘛前後都是唯一一個色票條目、名稱相同、除了色碼以外逐字相同；新色碼必須是 `#RRGGBB`。影響所有用到這個色票的物件。
2. **部件指定**：結果檔 `result.json` 的 `assign` 陣列，每項 `{ object, part?, from?, token }`：把 `object`（綁定物件清單裡的名稱）的 `part`（GLB 裡的部件節點名；省略表示所有部件）目前用 `from` 色票的材質（省略表示所有色票材質）換成 `token` 的材質。檢查（閘門 A 之二）：物件在清單裡且來源 `.blend` 存在；部件在該物件的 GLB 裡；`from` 是該部件（或物件）用到的色票；`token` 是色票檔（AI 修改後）裡的色票；最多 50 項。

AI 不能改其他任何檔案（`judge` 以複本與快照比對：除了色票檔沒有任何變更）。被否決：讓 AI 改 Blender 的 Python 建構腳本（`blender/objects/*.py`）再重建。重建會覆蓋 Blender 裡手調過的內容（export.py 的說明就是「在 Blender 打磨後」），而且等於執行 AI 寫的程式碼。被否決：讓 AI 直接寫 glTF JSON。產物會在下次匯出時被 `.blend` 覆蓋。

結果檔沿用「只寫一個檔」的規則：`assign` 只在 3D 請求時是合法的鍵；驗證指令 `check-result.mjs` 加上 `--scene`。

### 受影響物件與上限

受影響物件 = `assign` 提到的物件 ∪ GLB 用到「被改了色碼的色票」的物件。用到哪些色票從 GLB 的 JSON 區塊讀（節點名 → 網格 → 材質名 → `materialToken`），不信任 manifest 的顏色（manifest 只記第一個材質）。超過 `scene.write.maxObjects`（預設 12）以 `scene-too-many-objects` 拒絕，不跑 Blender：一個 Cycles 預覽約 20 秒，常用色票（如 `berry`）可能牽動二十幾個物件。

### Code Layer 自帶的 Blender 腳本套用修改

`server/blender/apply_scene_edits.py`，以 `Blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P <腳本> -- <工作檔>` 執行；工作檔寫在執行目錄（複本外）。對每個受影響物件開啟複本裡的 `.blend`：

- 被改色碼的色票：名稱符合的材質，Principled BSDF 的 Base Color 設為新色碼的線性值，`diffuse_color` 同步（與 `clay.clay()` 相同的轉換）。沒有 Principled BSDF 的材質視為失敗。
- 部件指定：在 GLB 列出的部件裡，把符合 `from` 的色票材質槽換成目標色票的材質；檔案裡沒有該材質時複製被換掉的材質並改名、設色。一個指定一個槽都沒對到就失敗（`scene-assign-unmatched`）。
- `preferences.filepaths.save_version = 0`（不產生 `.blend1`），存檔。

材質名稱由 `materialToken` 反推：綁定的正規表示式必須是 `^前綴(.+)後綴$`（前後綴是字面文字），否則 `scene.write` 設定無效。`--factory-startup` 不載入使用者的外掛與偏好；`--disable-autoexec` 不執行 `.blend` 內嵌的腳本與 driver。

被否決：Code Layer 自己匯出 GLB。專案的匯出還會寫 manifest、預覽圖與報表，各專案不同；照專案的指令跑，產物才會和 `pnpm models` 一致。

### 在複本裡執行專案的匯出

`scene.write.export.args` 是 Blender 的參數，`{objects}` 展開成受影響物件名稱，工作目錄是複本根目錄，逾時 `scene.write.export.timeoutMs`（預設 15 分鐘）。參數必須含 `-b`（或 `--background`）與 `--disable-autoexec`（或 `-666`）。執行的是專案自己的匯出腳本：閘門 A 先確認 AI 沒有改過任何程式（色票檔只改了色碼字面值），所以這一步執行的程式碼與專案裡的相同。

### 閘門 B：只接受預期的產物

匯出後以快照比對複本（略過 `__pycache__` 目錄：Blender 的 Python 會改寫位元組碼快取）：

- 不得新增或刪除檔案；
- 修改的檔案必須屬於：色票檔（且與閘門 A 驗過的內容相同）、受影響物件的 `scene.write.source`、受影響物件的 `scene.write.outputs`（含 `{object}` 的樣板）、不含 `{object}` 的輸出（如 `models/manifest.json`）；
- 每個 `.blend` 有變更的物件，它的 GLB 輸出也要有變更（`scene-export-incomplete`）；
- 物件清單檔（JSON）仍可解析，頂層鍵集合不變。

任何一條不符合就 `rejected`，專案完全不變。

### 3D 寫入引擎

`server/scene-engine.mjs`：沿用 `Journal`、`acquireLock`、`recoverUnfinished` 與同一套「暫存檔 + fsync + rename」寫法，但不碰 token。可寫集合在啟動時列舉：色票檔、物件清單裡每個物件的來源與輸出、固定輸出，記下 realpath 鏈（與 token 引擎相同的符號連結與跨磁碟檢查）。提供 `lockForAgent`、`unlockAgent`、`importAgentChanges`（位元組比對、與快照不同即 `stale-base`）、`undo`（整檔還原）、`skip`、`applyReport`、`state`（與 token 引擎同形狀）。日誌紀錄 `kind: "agent-import"` 與 `undo`，與既有格式相同，所以崩潰復原與還原堆疊不需要改。

`extendWithWrites`：綁定只有 `scene` 且有 `scene.write` 時建立 3D 引擎、註冊 `/undo`、`/undo/skip`、`GET /applies/:id` 與 AI 路由；唯讀原因 `no-token-system` 保留（CSS 寫入確實不可用），但不再擋 AI。

### 流程：新增「building」狀態

`running → building → checking → imported`。building 做閘門 A、Blender 套用、匯出；可以取消（結束 Blender 的行程群組）。checking 做閘門 B 與匯入，與既有一樣不能取消。3D 請求的確認視窗列出「AI 只能修改：<色票檔>（只改色碼）與部件的色票指定」，以及「通過後 Code Layer 會用 Blender 更新受影響的模型」。

就緒條件多一項：`scene.write.blender` 是可執行檔（`scene-blender-missing`）。`GET /agent/status` 多一個 `scope: "scene" | "dom"`。

### 面板

- `scope` 是 `scene` 時，3D 選取可以打開 AI 對話框，DOM 選取不行（提示改選 canvas 裡的物件）；`dom` 時與 1.6.0 相同。
- 對話框的提示文字換成 3D 版本。物件參照的結尾說明改成中性的「顏色來自上面的色票；模型檔由來源模型產生」。
- 完成報告：文字檔照舊顯示增減行數，二進位檔顯示大小前後；材質列出前後（色票與畫面上的顏色）。匯入或還原後自動重新載入 preview（新事件 `reload`），選取以描述子恢復。
- 只有 `scene` 的唯讀提示：3D 的 AI 已啟用時改說「3D 物件可以透過 AI 修改；CSS 編輯需要 token 系統」。

## Risks / Trade-offs

- [執行專案的匯出程式] → 只在閘門 A 證明 AI 沒改任何程式後才執行；Blender 一律關閉 `.blend` 內嵌腳本；在複本裡、以瀏覽器外確認過的請求為前提。仍等同於開發者自己跑 `pnpm models`。
- [匯出很慢] → `maxObjects` 上限、building 可以取消、逾時可設定；報告顯示經過時間。
- [Blender 版本差異（材質節點名稱）] → 找不到 Principled BSDF 就失敗並說明，不猜。
- [複本很大（3d-storybook 約 190 MB）] → 沿用 `agent.workcopy.exclude`；推導不自動排除，啟用時建議排除與模型無關的大資料夾。
- [GLB 名稱帶 `.001` 之類的尾碼] → 不符合 `materialToken` 的材質視為沒有色票，不會被改。

## Migration Plan

新鍵選填；沒有 `scene.write` 的綁定行為與 1.6.0 相同。已安裝 1.6.0 的專案以 `install_code_layer.mjs --update` 升級（先 dry run），再由使用者同意 SKILL.md 第 6 節的條款後加上 `agent` 鍵與 `scene.write`。

## Open Questions

- 同時有 token 與 `scene` 的專案要不要支援 3D 的 AI 修改（兩個引擎如何共用 lock 與日誌）。
- 是否提供「只匯出、不重算預覽圖」的快速模式（預覽圖會過時）。
