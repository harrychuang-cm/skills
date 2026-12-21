# Verification Notes

## 讀取清單上限（task 1.5）

量測指令：`node uiux-director/scripts/reading-list.mjs --sizes`（2026-12-21）。

| 清單 | 改前字元 | 改後字元 | 原上限 | 新上限 |
| --- | --- | --- | --- | --- |
| Every Mode | 23,792 | 24,279 | 24,000 | 26,000 |
| map | 31,475 | 31,962 | 31,500 | 33,500 |
| build | 89,528 | 90,015 | 90,000 | 92,000 |
| fix | 69,835 | 70,322 | 70,000 | 72,000 |
| designer-check | 36,108 | 41,482 | 38,000 | 43,000 |
| story | 36,274 | 36,994 | 36,500 | 38,500 |

其他清單在原上限內，不調整。每份含 Every Mode 的清單都多了約 487 字元（Keeping The Log Small 的新規則與 Every Mode 情況表的一列）；`designer-check` 另外多了 `design-terms.md` 全文；`story` 另外多了 `why` 的一句。

`build` 的 92,000 和 cursor-skills PR #9 的決定一致；`uiux-director/scripts/test_reading_list.test.mjs`、`uiux-director/scripts/test_skill_consistency.test.mjs`、`uiux-director/README.md` 與根目錄 `README.md` 的數字一起改。

## SKILL.md（task 1.4）

改前 230 行、44,494 字元；改後 230 行、44,469 字元（上限 230 行、44,500 字元）。

## 檔案層級檢查（task 3.1，2026-12-21）

| 檢查 | 結果 |
| --- | --- |
| `node --test uiux-director/scripts/*.test.mjs` | 269 pass、0 fail |
| `node --test scripts/test_install_agent_skills.mjs` | 58 pass、0 fail |
| `node uiux-director/scripts/reading-list.mjs --check` | 通過 |
| `node uiux-director/scripts/reading-list.mjs designer-check` | 輸出含 `# Design Terms` |
| `spectra validate add-uiux-director-design-terms` | valid |
| 其他 skill 的 `git diff` | 0 行 |
| V1–V15、MO1–MO10、C1–C9 出現次數（已追蹤檔案） | V 74／74、MO 36／36、C 13／13，和 HEAD 相同；新檔 `design-terms.md` 不含檢查 ID |
| `grep -n "原話"` | `project-memory.md`、`DECISION_LOG.template.md`、`designer-check.md`、`story.md` 都有結果 |
| `grep -c "購物車\|免運\|結帳" uiux-director/references/design-terms.md` | 0 |

## 說明頁（task 2.1）

- 本機檔 `~/Movies/cm-skills-videos/uiux-director-site/index.html` 改三處：設計師確認第 3 步加一段術語與原話的例子、「紀錄再多」規則卡加一條、「做畫面的規則 ≤ 92,000 字元」。
- claude.ai artifact 以 `shared_live: "org"` 更新，版本 `1797818512-2126` → `1797822790-6479`。
- Vercel `vercel deploy --prod --yes` 後，`curl https://uiux-director.vercel.app/ | shasum` 與本機檔相同（`4635004d…`）。
- 1280 與 390 寬度截圖看過，`scrollWidth` 等於視窗寬度，沒有橫向捲動。
- `scan_ai_tells.mjs` 只有一條 S4（12 個 16px 以上圓角），改前的檔案也一樣，不是這次新增。

## 沒驗證到的項目

- 沒有用全新 agent 實際跑一次 `designer-check` 記錄答案，確認 Reason 真的寫成術語加原話；目前只驗證到規則文字、讀取清單的輸出與連結。
- 術語是否「不艱澀、不多說」是寫作品質，沒有自動檢查。
