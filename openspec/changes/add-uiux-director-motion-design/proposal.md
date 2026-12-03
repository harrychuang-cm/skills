## Why

`uiux-director` 現在把動效當成附註：設計方向裡的動效表只有三欄、通常只填一列；`build` 沒有任何一步要求做動效；`review` 不檢查動效，文件還寫明「動態不在檢查清單裡，因為截圖看不出來」。結果是它做出來的畫面與元件幾乎是靜態的，按下去沒有回應、面板憑空出現、清單項目瞬間跳位，或者反過來由模型隨手加上 `transition: all`、hover 浮起、全部元素淡入這些罐頭動畫。

使用者（2026-12-03）要求它同時擔任動效設計（motion design）的角色，讓介面與元件有更多有質感、有設計感的動效來輔助視覺與使用體驗。

## What Changes

- 新增 `uiux-director/references/motion-design.md`「動效設計」：
  - 動效的五種工作（回應操作、交代來去、指出變化、說明等待、產品的招牌時刻），沒有工作的動效不做；
  - 動效性格：節奏、曲線、移動距離、編排四個旋鈕，以及感覺詞對應到動效的起點表；
  - 各種變化怎麼動（進出場、容器變形、前進後退、淡入淡出切換、清單增減、數值變化、等待）；
  - 質感規則（時間長短依大小與距離、離場比進場快、只動 transform 與 opacity、從觸發點出發、可以被打斷、一次一個焦點）；
  - 減少動態與安全（系統的減少動態設定、閃爍與自動播放的限制）；
  - 實作方式（先用專案現有的動畫方法，不擅自加動畫套件，不為了動畫改邏輯或延後操作）；
  - 做完怎麼檢查（能跑就在執行中的產品上看分格畫面與計算值，再開減少動態看一次；不能跑就只看程式碼並明說）；
  - 動效檢查清單 MO1–MO10，`build`、`fix`、`review` 共用。
- 設計方向的動效計畫：`DESIGN_DIRECTION.md` › Material Design 3 Token Plan › Motion 擴充為動效性格、招牌動效、不會動的東西、使用的動效 token、以及每種變化一列的動效表（工作、動什麼、時間與曲線 token、減少動態時的表現）。八項決策的名稱與編號不變。
- `discover`：每個候選方向多一行動效性格；比較頁的示範畫面可以操作一個屬於核心任務的變化（範本是按「新增股票」開啟面板），用該候選自己的動效 token 播放。頁面靜止時沒有任何東西在動。PM 選方向時一併確認動效性格。
- `build`：新增「動效」步驟。畫面或元件上會發生的變化都依動效計畫給動效，使用動效 token；計畫沒有列到的變化照動效性格做，並以 `unconfirmed` 補進計畫。做完依 motion-design.md 檢查。
- `review`：在執行中的產品上跑動效檢查清單，每個不通過是一筆以 MO 編號為依據的發現；程式碼裡寫死的時間與曲線算 token 發現。
- `fix`：動效屬於只動畫面的修正範圍，但不得改事件處理邏輯或延後操作。
- `md3-token-method.md` › Motion 補上 Material Design 3 的時間與曲線 token 名稱與數值（已對照 material-web 的 token 檔），以及進場、離場、畫面內變化各用哪一種曲線。
- `SKILL.md`：角色加上動效設計；description 加入動效、動畫、轉場等觸發詞（仍不超過 1024 字元）；全文不超過 230 行。
- 連帶更新：`visual-craft.md`、`design-direction.md`、`proactive-use.md`、`designer-check.md`、`review-report-template.md`、`feature-change.md`、指示區塊、兩份 README 與 `agents/openai.yaml`。

## Non-Goals (optional)

- 不新增動效掃描腳本：機械式的罐頭動畫（`transition: all`、hover 浮起、全部淡入、無意義循環）已由 `anti-ai-style` 的 M1–M4 與它的掃描腳本處理，這裡不重複。
- 不製作動畫素材：Lottie、影片、3D、插畫動畫都不在範圍內；也不處理聲音與觸覺回饋。
- 不接 Figma 的動效工具，不把動效寫回 Figma。
- 不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype` 的內容；只在 `uiux-director` 這一側說明怎麼與它們銜接。
- 不要求目標專案安裝任何動畫套件。
- 不改 `review` 報告的網頁範本：動效發現沿用現有的發現欄位。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `uiux-director-skill`: 新增動效設計方向、`build` 與 `fix` 的動效、做完後的動效檢查、`review` 的動效檢查四項需求；比較頁示範畫面可以播放候選的動效。

## Impact

- 新增：uiux-director/references/motion-design.md
- 修改：uiux-director/SKILL.md、uiux-director/README.md、uiux-director/agents/openai.yaml
- 修改：uiux-director/references/md3-token-method.md、uiux-director/references/design-direction.md、uiux-director/references/visual-craft.md、uiux-director/references/proactive-use.md、uiux-director/references/designer-check.md、uiux-director/references/review-report-template.md、uiux-director/references/feature-change.md
- 修改：uiux-director/assets/DESIGN_DIRECTION.template.md、uiux-director/assets/direction-comparison.template.html、uiux-director/assets/agent-pointer.snippet.md
- 修改：README.md 的 uiux-director 段落
- 規格：openspec/specs/uiux-director-skill/spec.md（封存時套用）
- 不修改安裝腳本與相依登記表。已安裝的使用者以安裝腳本加 --force 重裝即可。目標專案既有的 `DESIGN_DIRECTION.md` 不需要遷移：三欄的舊動效表仍然有效，下次處理動效時再補上動效性格。
