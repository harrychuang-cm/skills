## Context

`uiux-director` 目前假設對話的人是 PM。`SKILL.md` 的開頭、description、回覆規則（白話、先講結論）、確認的記法（「PM in the conversation」）都建立在這個假設上。設計師只有兩處例外：`DECISION_LOG.md` 的 `Designer:` 那一行，以及「對話的人說自己是設計師時，把他的決定記成設計師的」。工程師沒有任何規則。

實際的團隊裡，同一個專案會被不同的人各自開 session：PM 加功能、設計師調整方向、工程師接畫面。也有很多一人團隊，同一個人三件事都做。人也會換：新的 PM 接手、工程師加入。

上一個 change（`add-uiux-director-project-memory`）讓設計決定累積成慣例，並把每次要讀的文件限制在五份核心文件。這個 change 處理「誰在說話」與「怎麼交接」。

限制：`SKILL.md` 不超過 230 行（現在 220 行、42,906 字元）；description 不超過 1024 字元，要保留「without being named」與八個必要的詞；第一次接觸的四選一問題不變；不改四個搭配 skill；既有參考檔有上百處寫「the PM」。

## Goals / Non-Goals

**Goals:**

- skill 知道對話的人負責什麼，用他聽得懂的方式說話，只讓他確認他負責的事。
- 一人團隊不會被多問：說一次「都自己來」之後，行為和現在一樣。
- 新的人接手時有一頁可以看，而且是依他的角色寫的。
- 有人問設計上的問題時直接回答，並說得出依據。
- 定位從「給 PM 的工具」改成「產品團隊的設計總監」。

**Non-Goals:**

- 權限控管、身分驗證、通知。
- 逐檔改寫「the PM」。
- 其他 skill 的調度（下一個 change）。

## Decisions

### 權限看「決定的範圍」，角色只是稱呼

三個範圍：

| 範圍 | 包含 | 文件 |
| --- | --- | --- |
| `product` | 受眾、目的、功能、流程 | `PRODUCT_BRIEF.md`、Feature Registry |
| `design` | 外觀與感受：設計概念、原則、八項決策、密度、token 計畫、慣例 | `DESIGN_DIRECTION.md`、`DESIGN_CONVENTIONS.md` |
| `engineering` | 技術限制、資料從哪來、邏輯 | 各條目裡註明的限制、Owner 是 `engineering` 的待確認 |

導航與核心任務路徑由 `product` 與 `design` 任一方確認（沿用 `designer-check.md` › Who Decides What）。

角色是自由的稱呼（PM、設計師、工程師、創辦人、行銷）。每個人在 Team 表有一欄 Decides，列出他決定的範圍。預設：PM 是 `product`，沒有設計師時加上 `design`；設計師是 `design`；工程師是 `engineering`；一人團隊三個都是；其他角色預設不決定任何範圍，除非他們說。

不採用的做法：用固定的角色清單各寫一套規則。一人團隊、身兼設計的 PM、會做設計的工程師都會落在清單之外。

### Team 記在 DECISION_LOG.md，Designer 那一行保留

`DECISION_LOG.md` 在開頭那幾行之後、Entries 之前新增 `## Team`：

| Who | Role | Decides | Since | Until |
| --- | --- | --- | --- | --- |
| Harry | PM | product | 2026-12-08 | |
| Amy | designer | design | 2026-12-08 | |

- Who 是對方給的名字，沒有給就用 `git config user.name`。不記 email。
- 人離開時填 Until，不刪列。
- `Designer:` 那一行繼續是「團隊有沒有設計師」的答案，既有規則都依賴它。Team 裡加入角色是設計師的人時，那一行寫他的名字（也決定 `design` 的工程師或 PM 不寫）；那一行是 `none` 時，`design` 由決定 `product` 的人決定。
- 沒有 Team 段落的舊專案：行為和現在一樣（對話的人當作決定 `product`），第一次問到角色時才加上這個段落。

不採用的做法：另開一份 `TEAM.md`（多一份要讀的文件；Team 很短，而且和 `Designer:` 放在一起才不會兩邊不一致）。

### 認人：對話中的自述，其次 git 使用者名稱，再來才問

1. 對話中說的（「我是工程師」）優先，也可以只對這一次有效（「這次我幫設計師轉達」）。
2. Team 裡 Who 等於 `git config user.name` 的那一列。由 `project-memory.mjs status` 回報（`person`），不讓 AI 自己比對。
3. 都沒有就是不認識的人：問一次。問不到（非互動環境、對方沒回答）時當作決定 `product` 的人，用白話，和現在的行為一樣。

什麼時候問：

| 情況 | 什麼時候問 |
| --- | --- |
| `discover` | 第一個問題，和文件語言一起問 |
| 第一次接觸的四選一 | 那一則只問四選一；角色在下一則回覆問 |
| 其他模式 | 先做事，在結果之後當作那一則回覆的一個問題（不擋） |

問法：「先確認一下：你在這個產品主要負責什麼？產品（PM）、設計、工程，還是都自己來？」每個人只問一次，答案記進 Team。

「一開始就確認」在 `discover` 做得到，因為那裡本來就在訪談。其他模式維持先做事：為了一個角色問題擋住請求，違反「Let the PM explore」。

### 依角色調整說法，回覆的結構與長度不變

| 對誰 | 怎麼說 | 可以出現 |
| --- | --- | --- |
| 決定 `product` 的人（PM） | 白話；先講結論與對使用者的影響；設計用語要在同一句解釋 | 畫面、使用者會怎樣、要他決定什麼 |
| 決定 `design` 的人（設計師） | 可以用設計用語；講理由與另一個做法 | 條目名稱、檢查編號（V2、MO5）、token 名稱、慣例編號 |
| 決定 `engineering` 的人（工程師） | 講做了什麼、在哪裡、沒動什麼 | 檔案與元件、token 名稱、狀態、哪些邏輯沒有動、還缺什麼資料 |
| 其他 | 白話 | 同 PM |

`build` 回覆仍是最多四個部分、七句加一個問題。`build-rules.md` 的 Left out 清單（不講檔案、token 名稱、通過的檢查編號）是給 PM 的；對設計師與工程師依上表放寬。一個人負責多個範圍時用白話，除非他要求細節。

### 每個人只能確認自己的範圍，範圍外的要求照做但不算定案

- 範圍內：照既有規則記 `confirmed`。Confirmed by 寫角色與名字（「designer (Amy) in the conversation」）。`design` 範圍由設計師確認的仍寫 `confirmed (designer)`。
- 新增 `confirmed (engineering)`：只用在工程限制與 Owner 是 `engineering` 的待確認的答案（「這個清單一次最多載 50 筆」）。它是事實而不是設計選擇，之後的設計決定要在它允許的範圍內。
- 範圍外的要求：照做，記成 `unconfirmed`，Source 或紀錄寫是誰要求的，並開一列（或併入這個請求共用的那一列）給負責的人。
- 範圍外的要求會改到 `confirmed` 條目時：說出是哪一條、誰決定，問負責的人是否同意過（轉達的答案記成 relayed）。沒有的話，只有在對方說仍然要做時才改畫面，條目不改，並開一列給負責的人，寫明哪個畫面現在和條目不同。
- 會擋住的問題（核心任務超過步數上限的取捨、token 新增的核准）只問決定那個範圍的人；對話的人不決定時，選不超過上限、不新增 token 的做法，並把取捨開成一列。

### 新模式 handoff：一頁交接，依角色寫

觸發：有人要交接或接手（交接、接手、新來的、onboard、hand over），對象不是設計師。交給設計師仍走 `designer-check`，因為那一頁已經是給設計師的交接加上要他回答的問題。

- 最多先問一件事：交給誰、什麼角色（請求沒說時）。其餘不知道的寫成假設。
- 讀五份核心文件，加上最新的 review 報告與設計師確認頁。
- 寫 `product-design/handoffs/<YYYY-MM-DD>-<role>.md`（同一天第二份加 `-2`），模板 `assets/HANDOFF.template.md`，固定段落：

| 段落 | 內容 | 上限 |
| --- | --- | --- |
| The Product | 給誰用、要完成什麼、現在做到哪 | 三行 |
| The Direction | 概念、識別點、原則、密度與配色字體的性格 | 五行 |
| Who Decides What | Team 表，加上這個人決定什麼 | — |
| Waiting For You | Owner 是這個角色的待確認，各附 AI 目前的做法 | 十列，其餘寫數量與位置 |
| What Is Settled | 這個角色的範圍裡已確認、不該不問就改的事 | 十列 |
| Recent Changes | 最近十筆紀錄 | 十列 |
| For Your Role | 依角色：見下表 | — |
| Where To Look | 先讀哪份文件、哪些用到才讀 | — |
| Working With The Director | 這個 skill 會主動做什麼、怎麼叫它 | 五行 |

| 角色 | For Your Role |
| --- | --- |
| PM | 功能清單（active、planned、parked）、核心任務與步數、還沒決定的取捨、前任決定不做的事 |
| 工程師 | token 在程式的哪裡、元件與狀態的慣例、畫面與狀態清單、哪些檔案是範例資料、邏輯鎖的界線、等工程回答的資料問題 |
| 其他 | 依他說要負責的事，從上面兩列取用 |

- 不改 UI，只寫 `product-design/`。
- 對方確認後更新 Team：新的人加一列；有人離開時填 Until。Owner 以角色記，所以待確認不用改。
- 對話的人就是接手的人時（「我是新來的工程師」），回覆直接給五到七句的口頭簡報，再給頁面位置。

不採用的做法：每次交接都重寫一份完整的產品說明（文件已經有了，交接頁是導讀與待辦，不是副本）。

### 設計問題直接回答，不對應模式

有人問為什麼這樣設計、某個狀態該怎麼做、兩個做法哪個比較符合產品，而沒有要求改東西：

- 不解析模式，第一句不寫模式名稱，直接回答。
- 從文件回答，並指出依據（文件與標題，或慣例編號）。答案在 `log/` 裡時去讀。
- 文件沒有答案時，依「這個畫面的已確認條目、慣例、原則、受眾與證據」的順序給建議，並說這還不是定案。
- 純問答不寫文件。對方依建議要求做出來時才是 `build`，照既有規則記錄；對方在自己的範圍內說「就這樣定」時記成決定。
- 不採用的做法：新增第八個模式 `advise`。模式的規則是「每個請求解析成一個模式並在第一句說出來」，問問題時這樣回答很怪，而且問答不產生輸出檔。

### 定位改成產品團隊的設計總監；「the PM」只定義一次

- `SKILL.md` 開頭改成：擔任這個產品的設計總監，替整個團隊工作。
- 在 Loading And Scope 定義一次：這份 skill 的檔案裡，「the PM」指決定 `product` 範圍的人，「the designer」指決定 `design` 範圍的人；對話的人可能是其中之一、兩者都是、或都不是（`references/roles.md`）。
- description 改寫，保留必要的句子與八個詞，加入交接與接手，拿掉 `扮演使用者` 與 `交接給設計師`（「交接」已涵蓋）。
- 不逐檔替換「the PM」：上百處，改寫的風險大於收益，而且多數規則說的確實是產品決定。

### 狀態腳本回報 Team 與現在是誰

`project-memory.mjs status` 新增 `team`（每個範圍由誰決定、有沒有 Team 段落）與 `person`（`git config user.name` 與對到的列；對不到時 `known: false`）。`due` 新增 `ask-role`（`person.known` 為 false 時就列出，不論專案是不是 git repo、有沒有 Team 段落）。腳本不寫 Team；寫入由 AI 在對方回答後做。

### SKILL.md 用 Proactive Use 段落換空間

新增：模式表一列、解析表兩列（handoff、設計問題）、The Team 小節、Handoff 段落、Resource Map 一行。Proactive Use And The Instruction Block 的四個長條目改成一段摘要，細節本來就在 `proactive-use.md`；Designer Check 段落的四個條目各縮成一句。完成後不超過 230 行、不超過 42,908 字元。

## Implementation Contract

**行為**

- 新專案 `discover` 的第一個問題同時問文件語言與角色；既有專案裡不認識的人在第一次得到結果後被問一次角色。
- 回覆依角色調整用語；範圍外的確認不會被記成定案。
- 說「交接給新的 PM」或「我是新來的工程師」會得到 `product-design/handoffs/` 下的一頁與口頭簡報。
- 問「為什麼這樣設計」會直接得到答案與依據，不會被反問模式。

**資料形狀**

- `DECISION_LOG.md` 的 Team 段落：欄位 `Who | Role | Decides | Since | Until`；Decides 是 `product`、`design`、`engineering` 的逗號分隔組合，或 `—`。
- `status --json` 新增：

```json
{
  "team": { "exists": true, "people": 2, "decides": { "product": ["Harry"], "design": ["Amy"], "engineering": [] } },
  "person": { "gitName": "Harry", "known": true, "who": "Harry", "role": "PM", "decides": ["product"], "matches": ["Harry"] }
}
```

- 沒有 git 使用者名稱時 `person.gitName` 為 `null`；這時 Team 只有一個人就當成那個人（`known` 為 `true`），兩人以上則 `known` 為 `false`。Until 有值的列不算在 `decides` 與比對裡。
- 比對不分大小寫。Who 欄可以寫成 `Harry (harrychuang)`：對方說的名字，加上括號裡的 git 使用者名稱；兩個都能對到。對不到時 `due` 多一項 `ask-role`，排在其他項目之後；角色問題與「一次看完待確認」同時該出現時先問角色，後者只對負責 `product` 的人提。
- 交接頁：`product-design/handoffs/<YYYY-MM-DD>-<role>.md`，`<role>` 是小寫英文的角色（`pm`、`engineer`，其他角色用對方說的稱呼轉成小寫連字號）。

**驗收**

- `node --test uiux-director/scripts/test_project_memory.test.mjs` 通過，新增 Team 與 `person` 的案例（有 Team、沒有 Team、git 名稱對到、對不到、Until 已填的列不算、`ask-role`）。
- `node --test uiux-director/scripts/test_skill_consistency.test.mjs` 通過：`SKILL.md` 230 行以內、description 1024 字元以內且含必要的詞、七個模式在模式表與紀錄模板一致、區塊版本號隨內容更新。
- 全新 agent 演練兩段：以工程師身分在既有專案提出一個畫面修改與一個設計問題；以新 PM 身分要求交接。由主 session 檢查 Team 的記錄、回覆的用語、範圍外的要求有沒有被記成 `unconfirmed`、交接頁的段落與上限。

**範圍**

- 範圍內：`uiux-director/` 的 `SKILL.md`、`README.md`、`agents/openai.yaml`、新舊參考檔、模板、指示檔區塊、狀態腳本與測試；repo 的 `README.md` 與 `docs/skills-usage.md`。
- 範圍外：其他 skill、`docs/skills-guide.html`（三個 change 做完後一起更新）、權限與通知。

## Risks / Trade-offs

- [git 使用者名稱和 Team 裡的名字寫法不同，認不出人] → 認不出時只是多問一次；回答後 Who 用 git 的名稱記下，下次就對得上。
- [多一個問題，一人團隊覺得煩] → 只問一次，而且有「都自己來」的選項；之後行為與現在相同。
- [對話的人謊報角色] → 沒有驗證，這是文件化的自述；紀錄會寫是誰確認的，事後查得到。
- [範圍外的要求照做，讓畫面和已確認條目不一致] → 條目不改、開一列給負責的人並寫明哪個畫面不同；`review` 也會抓到。
- [「the PM」沒有逐檔改，讀到的 agent 以為只能服務 PM] → `SKILL.md` 開頭與 Loading And Scope 明確定義，`roles.md` 再說一次；演練會看工程師身分下的表現。
- [description 改寫後觸發率改變] → 保留全部必要的詞，只換掉兩個觸發詞；改寫前後各自列出字元數與差異。

## 演練 C 之後的調整（2026-12-08）

- git 使用者名稱只在是同一個人時才加在括號裡（同名的帳號，或本人說這台電腦是他的）。是別人的名字、或已有其他列用了，就不加：那是共用的電腦，下個 session 再問一次。狀態腳本遇到兩列以上對到同一個 git 名稱時，回報認不出是誰並列出 `ask-role`，不取第一列。原因：演練裡 git 名稱是要離開的 PM，工程師與新 PM 都被加上同一個名稱，結束時腳本把新 PM 認成工程師。
- 角色在結果之後才問，所以這個 session 已用 PM 身分記成 `confirmed` 的要求，若對方的範圍不包含它，就地改回 `unconfirmed` 並開待確認，不另寫更正的紀錄。
- 交接時離開的人的 Until 填交棒的那一天，不是最後上班日；沒有列的人補一列，Since 寫 `—`。交接頁的 Who Decides What 加上 Until 欄。
- 有人說明自己範圍內的事實（API 限制）不對應任何模式；只回答了待確認列的一部分時，把那一部分移到 Resolved Questions；事實帶出別的範圍的選擇時，開給那個範圍的人。

