# Verification Notes

2026-12-21，分支 `feat/uiux-director-demo-fidelity`（疊在 `feat/uiux-director-redesign-transition` 的 55a8eea 上）。

## 檔案層級檢查

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 269／269 通過 |
| `node --test scripts/test_install_agent_skills.mjs` | 58／58 通過 |
| `uiux-director/scripts/test_skill_consistency.test.mjs`（包含在上一列） | 15／15 通過；「checklist IDs are each defined once」的 V 預期數量由 14 改為 15（V15 往後加，V1–V14 定義列沒有改動） |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `spectra validate raise-uiux-director-demo-fidelity` | valid |
| `spectra analyze` | 0 Critical、0 Warning；3 個 Suggestion（三個情境沒有 `##### Example`），未處理 |
| `SKILL.md` | 230 行、44,494 字元；只有 Resource Map 的 `V1–V14` 改為 `V1–V15`（同長度），description 沒有改動 |
| 其他 skill（`anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`） | `git diff` 0 行 |
| MO1、MO10、C1、C9、V14 出現次數 | 與 HEAD 相同（5、7、3、3、10）；V1 由 10 變 12，多出的是新規則裡的「V1 to V11」「V1–V11」範圍寫法，不是重新編號 |
| `grep "direction sketch\|方向示意"` | `uiux-director/` 與三份文件都沒有結果 |
| 重裝 Claude Code、Cursor（`--skill uiux-director --no-deps --force`） | `diff -rq` 兩份安裝副本與 repo 皆 0 行 |

## 讀取清單的大小

| 清單 | 改前（2026-12-21 量測） | 改後 | 上限 |
| --- | --- | --- | --- |
| Every Mode | 23,540 | 23,792 | 24,000 |
| direction | 120,724 | 130,780 | 128,000 → 132,000 |
| map | 31,223 | 31,475 | 31,500 |
| build | 88,478 | 89,528 | 90,000 |
| review | 75,534 | 76,351 | 78,000 |
| fix | 68,785 | 69,835 | 70,000 |

`direction` 加入 `visual-craft.md › The Craft Checklist`，加上 `design-direction.md` 的新規則後是 130,780，超過 128,000；依設計的風險處理調高到 132,000。`map`、`fix`、`build` 剩不到 500 字元，下一次加進 Every Mode 或這些清單的內容會碰到上限。

## 範本

- `uiux-director/assets/direction-comparison.template.html`：66,088 → 95,079 bytes（範例從 4 檔增加到 12 檔、三個完整畫面、一組 SVG 圖示）。
- 示範 CSS：沒有 hex、沒有 `--md-ref-*`、沒有字面時間值；px 只出現在 `max-width: 360px` 與 1px 細線（含 focus 時的 `inset 0 0 0 1px`）。
- 用 headless Chrome（`story-film.mjs` 的 `launchBrowser`）截圖看過：1440 寬收合與展開、`#no-color`、390 寬。三個示範都有狀態列、標題列與圖示按鈕、底部導覽、home indicator；A 每列有走勢小圖、C 有今日走勢圖；按「新增股票」後 A 在標題列下展開、B 底部面板蓋住導覽列、C 整頁換成新增步驟；去掉顏色仍分得出三個方向。
- `node anti-ai-style/scripts/scan_ai_tells.mjs` 對範本：改前、改後都是 0 個候選。
- 看到但沒有改的：390 寬時示範只有約 342px 寬，方向 A 的名稱欄只剩「2330 台…」；這是清單方向截斷長名稱的既有行為，實際手機寬度（360 以上）顯示正常。

## 說明文件與說明頁

- `uiux-director/README.md`、`docs/skills-usage.md`、根目錄 `README.md`：示範畫面做到完成度、替身、基準畫面、`reference-screens/` 與 `direction-assets/`、V1–V15；「比較頁是方向示意」的說法已改掉。
- 說明頁本機檔 `~/Movies/cm-skills-videos/uiux-director-site/index.html` 8 處修改；1280 與 390 寬度看過，沒有橫向捲動。新增的檔案卡會讓格線最後一列只剩一張，改成併進「方向比較頁」那張卡。
- claude.ai artifact（WoPobRA2AoFEWGjbHWtsza，read=org）以 `edit_version` 從 1797815933-fcac 更新到 1797818512-2126，讀回第 1970 行與本機相同。
- Vercel：`vercel deploy --prod --yes` 後，`curl https://uiux-director.vercel.app/` 與本機檔 `shasum` 都是 `624f2a6cf38f5e763c3f48317e15c344009bf5f8`。

## 沒驗證到的

- 沒有用全新 agent 實際跑一次 `discover` 的方向步驟，所以還不知道 agent 依新規則做出的比較頁是否真的達到範本的完成度、是否會為混搭先畫一個示範、是否會存下基準畫面。
- 沒有在 `build` 中實際跑 V15（需要一個已有基準畫面的專案）。
- 沒有替既有專案（例如 3d-storybook）補基準畫面；規則是提議、PM 同意才做。
