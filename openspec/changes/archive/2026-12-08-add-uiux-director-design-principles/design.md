## Context

`uiux-director` 的設計方向記在目標專案的 `product-design/DESIGN_DIRECTION.md`：Direction Summary、Concept And Signature（設計概念、想要的感覺、識別點）、Design Decisions（八項決策）、Density Profile、Material Design 3 Token Plan（含動效計畫）、Not Doing。這些都是「已經決定的答案」。

文件沒寫到的情況目前只有一條通則可循：`design-direction.md` › Where Answers Come From（受眾與核心任務、設計證據、平台與領域慣例、品味）。它說明理由要從哪裡來，但沒有替這個產品預先權衡過；同一個沒寫到的選擇，不同的 session 可能選不同的邊。

相關的既有內容：

- `SKILL.md` 的 Principles 段落是 skill 自己的工作原則，不是產品的。
- `design-system-extractor` 會產出 `design-system/DESIGN_PRINCIPLES.md`：五到七條，從參考素材歸納，每條有觀察到的證據、實作規則、do／don't。那是描述既有畫面怎麼做，`uiux-director` 目前沒有讀它。
- 尚未封存的 change `add-uiux-director-motion-design` 也對同一份規格新增需求；兩者都只用 ADDED，需求名稱不重複。

限制：`SKILL.md` 不超過 230 行（現在剛好 230）、description 不超過 1024 字元（現在 1021）；八項決策的名稱與編號不變；比較頁仍可離線開啟並通過 `anti-ai-style` 掃描；不修改 `anti-ai-style`、`ds-governance`、`storybook-product-prototype`、`design-system-extractor`。

## Goals / Non-Goals

**Goals:**

- 方向定下來時，產品有三到五條 PM 看得懂、可以反駁的設計原則，而且每一條都真的在兩個合理做法之間選了邊。
- 文件沒回答的畫面選擇，不同的 session 會做出同一個決定，並說得出依據。
- 健檢能指出畫面違反了哪一條原則。
- 沒有原則的專案不會被憑空編出一套。

**Non-Goals:**

- 不做原則的自動檢查腳本；原則是判斷，不是可以掃描的樣式。
- 不替 `design-system-extractor` 改寫它的 `DESIGN_PRINCIPLES.md`，也不把兩份合併成一份。
- 不把原則變成擋住 PM 的關卡；`build` 仍然照 PM 的要求做。
- 不新增一份獨立的文件；原則是設計方向的一部分。
- 不處理先前演練留下的既有缺口（已登記為 `planned` 的功能該用哪個模式、`build` 回覆的句數、線條粗細與最大寬度的 token 規則）。

## Decisions

### 設計原則是「怎麼選」的規則，放在 DESIGN_DIRECTION.md 自己的段落

新增 `## Design Principles`，位置在 Concept And Signature 之後、Design Decisions 之前：概念說畫面是什麼、原則說怎麼選、決策說選了什麼。每一列有編號、名稱、選什麼而放掉什麼、理由、一個實例、確認狀態。八項決策的名稱與編號不變，`anti-ai-style` 讀到的結構和以前一樣。

替代方案是另開 `DESIGN_PRINCIPLES.md`。沒有採用：多一份要保持同步的文件，而且和 extractor 的同名檔案（放在 `design-system/`）容易混淆。

### 每條原則要通過五項測試，三到五條並依優先順序排列

AI 起草的原則最常見的問題是放諸四海皆準（「簡單」「一致」「清楚」）。五項測試：

1. 有立場：別的產品可以合理地選相反的那一邊。
2. 有代價：寫得出為了它放掉什麼。
3. 來自這群使用者：理由是受眾、任務或證據，感覺詞本身不算。
4. 能決定一個實際情況：附一個這個產品的例子（情況、兩個做法、這條原則選哪個）。
5. 說的是決策沒說的事：不是把某個數值或決策重寫一次，也不是每個產品都要遵守的規則（對比度、平台慣例）。

數量三到五條：少於三條涵蓋不了常見的選擇，多於五條記不住也排不出順序。排列順序就是優先順序，兩條衝突時前面的優先，不需要另外的衝突規則。

### 原則屬於產品不屬於候選方向，起草在候選之前

原則的來源是受眾、任務與研究，和外觀無關，所以三個候選方向遵守同一組原則，差別在做法。這也讓 PM 看比較頁時知道哪些東西不是這次要選的。

替代方案是每個候選有自己的原則。沒有採用：那會把「這個產品重視什麼」和「長什麼樣子」綁在一起，PM 混搭方向時原則無法混搭。

### 比較頁在候選方向之後列出原則，PM 回答後才算確認

PM 抽象地讀原則很難判斷對不對，所以比較頁列出每一條「在示範畫面上看得到的地方」。

位置在候選方向之後、「怎麼選」之前，頁首用一行文字連過去。實作時先試過放在候選方向之前：1440 寬的截圖上，三條原則會把候選方向的起點從約 290px 推到約 580px，五條時推到約 750px，一般筆電的第一屏看不到示範畫面。這一頁的前提是「PM 用看的選方向」，所以示範畫面留在第一屏；而且「在示範畫面上看得到的地方」要先看過示範畫面才讀得懂。原則同時會在對話裡逐條列出並詢問，不靠 PM 捲到頁尾才看到。提出比較頁的訊息同時問兩件事：選哪個方向、原則有沒有不對或少了的。PM 回答（照用或修改）後記為 `confirmed`；PM 只選了方向、沒有提到原則時記為 `unconfirmed` 並列入 Open Questions，回覆裡用一句話說明。不把沉默當成同意。

範本裡的原則是待填的欄位（和「主要使用者」「參考產品」一樣用全形角括號），因為原則取決於受眾，而範本的三個示範畫面是為了展示構圖差異、各自對應不同受眾的範例。

### 文件沒回答時才用原則，已確認的具體決定優先

使用順序：已確認的文件條目（寫到這個情況的 `unconfirmed` 條目也照做，做出來的維持 `unconfirmed`；這是後來 `tighten-uiux-director-build-rules` 演練補上的）→ 原則（依序，第一條分得出兩個做法的決定）→ Where Answers Come From。原則不凌駕於步數門檻、邏輯鎖、token 規則與無障礙規則。已確認的條目和原則互相矛盾時記成 Open Question，不默默擇一。

依原則做決定時，在說明結果的那一句裡點名是哪一條，不另外加一句；文件已經回答時什麼都不說。先前演練指出 `build` 回覆裡的句子愈來愈多，所以這裡不增加句數。演練時一個空狀態畫面的回覆列了六項決定，所以再加兩個限制：只為 PM 在畫面上看得到的選擇點名原則，一次回覆最多點名兩條；沒有用到原則的選擇，除非結果會讓 PM 意外，否則不列出來。

「分得出兩個做法」的標準：原則本身的字面就偏向其中一個做法，而且它記錄的理由在這個情況成立。需要再多繞一層才說得通、或兩邊都說得通時，就不算，改用 Where Answers Come From。已確認的條目也一樣：它是針對這個情況寫的才算回答；針對別的畫面或狀態寫的、照字面套用會做出沒人看過的東西時，不算。

PM 的要求和原則衝突時照做（`build` 的護欄不擋路），在既有的兩句總監建議內用一句說出是哪一條、另一個做法是什麼。

### 沒有原則時不自己編，只提議一次

舊的 `DESIGN_DIRECTION.md` 沒有 Design Principles 段落，仍然有效。`build` 與 `fix` 照以前的方式決定，每個 session 最多提議一次由 AI 起草；`review` 寫明原則檢查不適用。PM 同意後，從已記錄的 brief 與方向起草，在對話裡列出並請 PM 確認，這是一次方向變更（走 Authority 的規則）。沒有設計方向的專案連提議都不做，沿用 proactive-use 的既有做法。

### 既有的 design-system/DESIGN_PRINCIPLES.md 當成設計證據

目標專案有這份檔案時，起草前先讀。它描述現有畫面怎麼做，屬於 Where Answers Come From 的第二類（設計證據）。產品原則若以它為依據，理由欄寫明出處；它和受眾的需要衝突時，向 PM 提出，不另寫一套互相矛盾的。兩份文件用途不同（一份歸納現況、一份決定取捨），不合併。

### 健檢以原則為依據，未確認的原則只產生 P2

`review` 對核心任務的畫面逐條檢查已記錄的原則，違反的列為發現，Basis 寫 `Principle <編號> <名稱>`，嚴重度和其他發現一樣看對使用者的影響。只以 `unconfirmed` 的原則為依據的發現標明這一點並列為 P2，因為 PM 還沒同意那條原則。沒有原則時不為了檢查而推測原則。

### SKILL.md 不增加行數，description 用 design director 換取字數

`SKILL.md` 已經 230 行。細節全部放在 `references/design-principles.md`，`SKILL.md` 只在既有的行裡加子句：Principles、文件表、Discover 第 4 步、Build 第 1 步、Review 第 5 步、Fix 第 2 步、Feature Change 的 Add、Resource Map。

description 要加 `principles` 與觸發詞「設計原則」共 18 個字元，超過上限。拿掉觸發詞清單裡的 `design director`（17 個字元）：description 的第一句已經是「UI/UX and motion design director」，這個詞仍然在。規格要求的八個中文觸發詞不受影響。

### 模式對照表不改

「Change a recorded direction decision (density, color, type, navigation)」那一列的括號是舉例，新增或修改原則同樣是方向變更。不修改既有的 Mode resolution 需求。

## Implementation Contract

| 情境 | 可觀察的結果 |
| --- | --- |
| `discover` 提出比較頁 | 頁面在候選方向之後有一個設計原則區塊，頁首有一行連到它；區塊列出三到五條，每條有名稱、選什麼放掉什麼、理由、在示範畫面上看得到的地方；對話裡問了原則有沒有要改的 |
| PM 選定方向並回答原則 | `DESIGN_DIRECTION.md` › Design Principles 有三到五列，依優先順序，每列有名稱、取捨、理由、實例，Confirmation 為 `confirmed` |
| PM 只選方向 | 同上，但 Confirmation 為 `unconfirmed`，`DECISION_LOG.md` 的 Open Questions 多一列，回覆有一句說明 |
| 起草時出現「簡單易用」這類原則 | 被改寫成有立場的原則或刪掉，不會寫進文件 |
| `build` 遇到文件沒回答的選擇 | 依原則決定，回覆裡說明結果的那一句點名原則的編號與名稱 |
| `build` 的要求違反某條原則 | 照做；總監建議（仍在兩句以內）說出是哪一條與另一個做法 |
| `DESIGN_DIRECTION.md` 沒有原則 | 不出現自編的原則；`build` 每個 session 最多一句提議；`review` 報告寫明原則檢查不適用 |
| `review` 有原則的產品 | 違反原則的發現，Basis 為 `Principle <編號> <名稱>` |
| 專案指示區塊 | `assets/agent-pointer.snippet.md` 提到設計原則與「文件沒回答時依原則決定」 |
| 檔案層級 | `SKILL.md` 不超過 230 行、description 不超過 1024 字元且保留規格要求的八個觸發詞與「不點名也適用」；`uiux-director/` 的 Markdown 相對連結全部有效；比較頁範本通過 `scan_ai_tells.mjs`（0 筆）；兩組既有測試照常通過 |

範圍內：`uiux-director/` 的 `SKILL.md`、`references/`、`assets/`、`README.md`、`agents/openai.yaml`，以及 repo 的 `README.md`。範圍外：其他 skill 的內容、安裝腳本、任何掃描或檢查腳本。

## Risks / Trade-offs

- AI 起草的原則仍可能空泛。對策是五項測試、好壞對照的例子，以及用全新 agent 演練後由主 session 逐條對照測試。
- 原則可能被拿來合理化任何決定。對策是「第一條分得出兩個做法的才算」「分不出來就不要硬套」，以及回覆要點名是哪一條，PM 看得到也能反駁。
- 原則放在候選方向之後，PM 可能沒有捲到。對策是頁首有一行連到它，而且對話裡會逐條列出並詢問。
- PM 可能不回答原則的問題，留下一批 `unconfirmed`。這是如實記錄；`designer-check` 與 Open Questions 會再帶到。
- 已安裝舊版專案指示區塊的專案不會自動得到新句子；下次寫入區塊時才更新。
