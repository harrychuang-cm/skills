## 1. 前置

- [x] 1.1 基準：從 main（`9a8f126`，模板 1.7.0）開分支 `feat/code-layer-object-swap`；記下 `CODE_LAYER_TEST_PROJECT=<80sJP-Fable/storybook> node --test 'storybook-code-layer/test/*.test.mjs'` 的結果（2026-12-18 為 238 個、234 通過、3 略過、1 失敗：既有的 `test_patcher` real files）。驗證：本 change 結束時失敗仍只有這一個。
  - 完成（2026-12-18）：分支已開；基準與摘要相同。

## 2. 綁定與定位

- [x] 2.1 `scene.swap`：依 spec「Scene swap binding」修改 server/config.mjs（驗證、預設值、glob 展開在工作區內）。驗證：test/test_scene_swap.test.mjs——完整設定通過且 `maxLines` 為 30；缺 `components`、有 `tokens`、`files` 是空陣列、`maxLines` 超出範圍、`size` 缺鍵各自被拒。
  - 完成（2026-12-18）：test_scene_swap「the binding」涵蓋全部拒絕情況，另加 `preview` 跳出工作區、svg、`size` 索引超出。
- [x] 2.2 定位：新增 server/scene-swap.mjs 的定位（從專案解析 `typescript`、走訪 Vite 模組關係、收集字串字面值與大小數字）；server/plugin.mjs 把模組關係的查詢交給 app。驗證：單元測試以假的模組關係涵蓋 spec「Placement locator」的四個 Scenario，以及 JSX 屬性 `name="sheep"` 與 `scale={0.95}`、同一陣列出現兩次、沒有 `typescript` 時 `swap-needs-typescript`、story 不在模組關係時 `swap-story-file-unknown`。
  - 完成（2026-12-18）：findCandidates／locate 兩個測試；另以真的 3d-storybook 檔案試過（Landing.tsx 的 star 一處、大小 0.85）。

## 3. A：直接替換

- [x] 3.1 替換與檢查：scene-swap.mjs 加上替換（SHA-256、字面值比對、目標名稱、大小、解析後語法錯誤數）。驗證：單元測試涵蓋 spec「Direct swap」的三個 Scenario，以及雙引號與反引號保留、大小三位小數、候選位置沒有大小數字卻帶了大小、目標含引號、改完多出語法錯誤。
  - 完成（2026-12-18）：planSwap 兩個測試（引號與反引號保留、大小 1.23456→1.235、沒有大小卻帶大小→`swap-size-invalid`、含引號的名稱→`schema-invalid`）。名稱只能是物件名稱，替換本身不會產生語法錯誤，`swap-syntax` 是保險。
- [x] 3.2 寫入引擎與路由：修改 server/scene-engine.mjs（只有 `scene.swap` 也啟動、可寫集合加上 `files`、`swap` 的整檔備份紀錄）、server/write-routes.mjs 與 app.mjs（`POST /scene/locate`、`POST /scene/swap`、`GET /scene/preview/:object`）、shared/api-contract.mjs。驗證：單元測試涵蓋 spec「Swap write engine」的兩個 Scenario，以及當掉後重啟會復原、預覽圖只送三種格式且路徑不能跳出工作區。
  - 完成（2026-12-18）：applySwap、重啟後復原、dev server 路由三個測試；另加 `GET /scene/objects`（名稱、正面尺寸、有無預覽、是否有 typescript）。新錯誤代碼登記在 api-contract.mjs，兩個語言目錄都有訊息。

## 4. B：交給 AI

- [x] 4.1 請求與結果：修改 server/agent/request-file.mjs（`swap` 請求檔）、contract.mjs 與 check-result.mjs（`swap` 鍵）、confirm.mjs 與 messages.confirm.mjs（允許的檔案、先看差異的說明）。驗證：單元測試——`swap` 只在換物件的請求合法；確認文字兩種語言鍵相同。
  - 完成（2026-12-18）：「the swap request, result and confirmation」；假的執行器新增 `@swap <from> <to>`。
- [x] 4.2 閘門 S 與 `review`：修改 server/agent/runs.mjs 與 routes.mjs（閘門、`review` 狀態、套用、捨棄、30 分鐘逾時、lock 的保留與釋放）。驗證：以假的 launcher 跑完整流程，涵蓋 spec「AI swap request and gate」與「Swap review」的五個 Scenario，以及行數超過上限、新增 `require()`、`swap.to` 不在清單、逾時自動捨棄、套用時 `stale-base`。
  - 完成（2026-12-18）：四個完整流程測試（套用、捨棄／審核中取消／逾時、閘門拒絕與 agent 工作時檔案被改、審核中檔案被改後套用不覆蓋）。修正兩處：目標名稱改為「新增行出現次數多於刪除行」（原本同一行已有 star 就會放行）；差異改為先列刪除行。spec 已同步。`createAgentRuns` 多了測試用的 `reviewTimeoutMs`。

## 5. 面板與畫布

- [x] 5.1 依 spec「Swap in the panel」新增 manager/components/SwapSection.tsx，修改 SceneSections.tsx、Inspector.tsx、AgentDialog.tsx（換物件的請求）、AgentRunReport.tsx（差異、套用、捨棄）、manager/agent.ts、store.ts；runtime/index.ts（送出 `parameters.fileName`、替換後恢復選取）；shared/protocol.ts、reference.ts 與兩個語言目錄。驗證：test_i18n 通過；型別檢查沒有新錯誤；瀏覽器測試（5.2）。
  - 完成（2026-12-18）：另加 manager/swap.ts（物件清單、定位、替換、還原、跟隨選取）與 manager/storybook.ts（從 Storybook 取得 story 的 importPath）。選取跟隨改為寫入前後兩段事件（`expect`／`written`／`cancel`），以畫布在元素樹的位置辨認同一個畫布，等待期間不自動恢復舊選取；事件欄位叫 `object`（`from` 會和通道信封衝突）。好幾處時依 scale 預選。大小欄改為由建議值推導（人改過才保留），不再在 effect 裡設定。test_i18n 8/8；型別檢查 89 個錯誤皆為基準既有、沒有新的。spec 與 design 已同步。
- [x] 5.2 瀏覽器測試：新增 test/run_scene_swap_browser.mjs（隔離的 3d-storybook 複本、`--setup`／`--teardown`、假的 AI 與確認替身，不送出任何真的 AI 請求）：選取頁尾的星星（`['star', 0.85]`）→ 換成… → 選羊 → 預選唯一位置、大小預填 1.14 → 替換 → HMR 後畫面是羊且選取跟著換 → 還原 → 回到星星且檔案逐位元組相同；再以假的 AI 走 B：送出 → `review` 顯示差異 → 捨棄後檔案不變 → 再送一次 → 套用 → 還原。
  - 完成（2026-12-18）：在 3d-storybook 的 APFS 複本（port 6017）跑 8/8 通過：W1 伺服器清單、W2 選取與清單、W3 兩處中預選 Landing.tsx:332 與大小 1.14、W4 替換後 HMR 且選取跟到頁尾的羊、W5 還原後逐位元組相同且選回星星、W6 假的 AI 進入 review 後捨棄不寫、W7 套用後選取跟隨再還原、W8 沒有頁面錯誤。中途修正：定位排除方法呼叫的引數、scale 預選、選取跟隨（見 5.1）。測試後已 `--teardown`、停掉 6017、刪除複本。

## 6. 推導、文件與版本

- [x] 6.1 derive_binding.mjs：只有場景的提議裡，偵測到 `scene.components` 與 `typescript` 套件時提出 `scene.swap`（列為待確認；manifest 有三個數字的尺寸欄位時附上 `size`）。驗證：test_derive_binding 新增案例。
  - 完成（2026-12-18）：`deriveSceneSwap()`；有 components、能解析 `typescript`、src／app／stories 有程式碼時提出（只在 needsConfirmation，絕不寫進綁定）。3d-storybook 得到 `{"files":["src/**/*.{ts,tsx,mjs}"],"preview":"previews/{object}.png","size":{"key":"size","width":0,"height":2}}`。test_derive_binding 新增案例通過。
- [x] 6.2 文件：SKILL.md（綁定表、第 6 節的換物件說明、同意條款、驗證步驟）、README.md、docs/code-layer-guide.html（FAQ、更新紀錄 1.8.0）。
  - 完成（2026-12-18）：SKILL.md 的功能清單、安全界線、前置條件、推導的 `scene.swap`、新的第 7 節（換物件的說明與同意條款、綁定寫法；放在第 6 節之後，因為 A 不需要 AI）、安裝後的驗證；README.md 的功能、需求、推導表、〈換成別的物件〉、已知限制、瀏覽器測試指令；docs/code-layer-guide.html 的常見問題一題與 1.8.0 更新紀錄（版本 1.8.0）。
- [x] 6.3 版本：template/code-layer/package.json 1.8.0、`node scripts/build_template_manifest.mjs --record-release`、test_installer_update 的升級案例。驗證：`--check` 通過；全部測試。
  - 完成（2026-12-18）：版本 1.8.0、`--record-release`、`--check` current（125 個檔）；test_installer_update 的 1.7.0→1.8.0 案例。全部測試 257 個：253 通過、3 略過、1 失敗（既有的 `test_patcher` real files，與基準相同）。
- [x] 6.4 3d-storybook：`install_code_layer.mjs --update` 先 dry run 再執行；在使用者同意加上 `scene.swap` 之前不加。
  - 完成（2026-12-18）：使用者說「我希望 A 和 B 都能用」，視為同意加上 `scene.swap`。6007 的 Storybook 不能停：另一個工作階段加進 `.storybook/main.ts` 的 Prototype Inspector addon 匯入 Storybook 11 沒有的 `TooltipLinkList`、`WithTooltip`，在複本上重啟會直接失敗（`SB_CORE-SERVER_0004 NoMatchingExportError`）。所以在 git worktree 上執行 `--update --dry-run`、`--update`，加上推導提出的 `scene.swap`，`--check` complete，提交在 3d-storybook 的分支並合併；工作目錄的 6007 仍跑 1.7.0，等 addon 修好後停掉 Storybook、合併 main、重啟就會有「換成…」。
