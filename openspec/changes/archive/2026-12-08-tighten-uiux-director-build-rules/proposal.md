## Why

兩次以全新 agent 做的演練（動效、設計原則）都在 `build` 卡在同樣幾個地方：回覆裡要放的句子愈加愈多，PM 要的結果被淹沒；專案沒有 `CLAUDE.md` 也沒有 `AGENTS.md` 時每次都被問一次、拒絕後沒有地方記；功能已登記為 `planned` 時不知道該用 `build` 還是 `feature-change`；要做的控制項需要還不存在的資料時沒有規則；線條粗細、版面寬度與「做畫面時能不能改 token」沒有寫明。這些都是既有的缺口，使用者要求繼續優化這個 skill，先把它們補上。

## What Changes

- 新增 `uiux-director/references/build-rules.md`，收三件事：
  - `build` 回覆的四個部分與上限：結果（最多三句）、檢查（畫面與動效合成一句）、總監建議（最多兩句，維持原規定）、需要 PM 或工程回答的事（最多一個問題）。每個 session 只說一次的提醒另計。不逐項列出自己做的選擇，那些記在文件裡。
  - 做畫面時哪些內容記為 `confirmed`、哪些記為 `unconfirmed`：PM 開口要求的是 `confirmed`，AI 為了完成要求自己選的是 `unconfirmed`；PM 明確說好之後，畫面上看得到的部分才改成 `confirmed`。一次要求新增的未確認內容在 Open Questions 合成一列，不再一項一列。
  - 控制項需要產品還沒有的資料時：先用產品已有的資料；沒有就用另外放、標明是範例的資料把畫面做出來，不新增 endpoint、資料結構或儲存，並說明工程要補什麼；不留下看起來能用、按了沒反應的控制項。
- `references/feature-change.md` 新增「已登記為 `planned` 的功能」：把它做出來是 `build`，不是 `feature-change`；動手前依現在的導覽重數一次步數，超過門檻才回到新增功能的選項流程。`EXPERIENCE_MAP` 模板把 `planned` 的定義放寬為「已同意、還沒做」，有 change 時才在 Notes 記 change 名稱。
- `references/md3-token-method.md`：
  - 尺寸也是 token：髮線以外的線條粗細、指示條粗細、固定高度、圖示尺寸、Density Profile 記錄的最大內容寬度。1px 髮線與 media query 的斷點可以直接寫數值。
  - 新增「做畫面時改 token」：替正在做的元件加一個指向既有 sys token 的 comp token 不用問；新增 sys 或 ref 的值走 Token Gate；改既有共用 token 的值是設計方向的變更，要先數出影響哪些畫面再問；只針對一頁的要求改那一頁的 comp token 或角色，不改共用 token。
- `references/proactive-use.md`：專案沒有 `CLAUDE.md` 也沒有 `AGENTS.md` 時，`build`、`fix`、`feature-change`、`designer-check` 先把事情做完，在結果之後問一次要不要建；PM 拒絕就在 `DECISION_LOG.md` 記 `Instruction block: declined <日期>`，之後不再問。
- `references/visual-craft.md`：識別點的內容在某個狀態不存在時（空清單、載入中、錯誤），V12 的「要出現」算不適用，「不得出現」照常檢查；畫面與動效的檢查結果合成回覆裡的一句。
- `uiux-director/SKILL.md` 只改既有的行，不增加行數（上限 230 行），`description` 不變。Modes 的兩張表不改。
- `uiux-director/README.md`、repo 的 `README.md` 同步說明。

## Non-Goals (optional)

（見 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增 `build` 回覆的形狀與上限、做畫面時的確認狀態與 Open Questions 的合併、已登記功能的建置、缺資料的控制項、做畫面時的 token 變更與尺寸 token、沒有指示檔時的詢問時機與拒絕紀錄、識別點在沒有內容的狀態下的檢查。

## Impact

- Affected specs: `uiux-director-skill`（只新增需求，不改既有需求的文字）
- Affected code:
  - New: uiux-director/references/build-rules.md
  - Modified: uiux-director/SKILL.md, uiux-director/references/feature-change.md, uiux-director/references/md3-token-method.md, uiux-director/references/proactive-use.md, uiux-director/references/visual-craft.md, uiux-director/references/motion-design.md, uiux-director/assets/DECISION_LOG.template.md, uiux-director/assets/EXPERIENCE_MAP.template.md, uiux-director/assets/DESIGN_DIRECTION.template.md, uiux-director/assets/PRODUCT_BRIEF.template.md, uiux-director/references/design-principles.md, uiux-director/references/experience-review.md, uiux-director/README.md, README.md
  - Removed: (none)
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor` 的內容。
- 已安裝的 skill 要重裝才會拿到新規則；已經寫進專案的指示區塊不受影響。
