## Summary

讓 `uiux-director` 每個模式只讀它用得到的規則段落：新增一份依模式列出的閱讀清單與一支把那些段落印出來的腳本，並用測試守住每個模式的字元上限。規則的文字不改寫、不搬家。

## Motivation

使用者希望這個 skill 長期使用後不會拖慢 AI 或佔掉記憶。專案自己的紀錄已經有上限（五份核心文件在演練專案是 28,248 字元，實測），真正的固定成本是 skill 自己的說明：

- 2026-12-08 的演練 B（一個 `build` 請求）動手前讀了 15 個檔案、239,453 字元（實測），其中 `uiux-director` 自己的 11 個檔案佔 197,705。
- 之後又加了 `roles.md`（16,584）與 `skill-routing.md`（15,734）。同樣 11 個檔案加上 `roles.md`，今天是 218,331 字元（依目前檔案大小計算；加了 `roles.md` 之後還沒有實際演練過）。
- `SKILL.md` 加 21 份參考檔共 349,127 字元（實測）。一個 `build` 用得到的段落估計約 80,000 字元（估計；實作後由腳本的 `--sizes` 與一次演練確認）。

原因是參考檔以主題分檔（視覺工藝、動效、token、原則），每一份同時裝了「定方向時才用」與「每次做畫面都用」的段落，而 `SKILL.md` 的步驟用連結指到整份檔案，AI 就整份讀。每加一個功能，所有請求的成本一起變高，而且沒有任何東西會提醒。

## Proposed Solution

1. **閱讀清單** `uiux-director/references/reading-list.md`：每個模式一段，列出它一定要讀的段落（`檔名 › 標題`），以及「遇到某個情況才讀」的段落。所有模式共用的段落（狀態檢查、認人與說法、紀錄怎麼寫、提議的規則）另列一段。`discover` 依步驟分成三段（訪談與研究、定方向、體驗地圖），不在訪談第一句就載入定方向的全部規則。
2. **腳本** `uiux-director/scripts/reading-list.mjs`：`node reading-list.mjs <mode>` 一次印出該模式清單上的段落原文，開頭說明這就是該模式需要的全部，後面列出各種情況與對應的指令；`--after <mode>` 略過同一個 session 已經印過的段落；`--section "<檔名> › <標題>"` 印出單一段落；`--sizes` 印出每個模式的字元數、對應整份檔案的字元數與上限。段落直接取自參考檔，沒有第二份文字。
3. **`SKILL.md` 的載入規則**：決定模式之後跑一次腳本；文中的連結說明規則寫在哪裡，不是要求打開整份檔案；沒有 Node 時改讀閱讀清單列出的段落。Resource Map 的說明縮短，騰出這段規則的空間（`SKILL.md` 仍不超過 230 行與 42,908 字元）。
4. **測試守住上限**：一致性測試檢查閱讀清單的每一項都指向存在的段落、每個模式不超過清單上寫的字元上限、每份參考檔的每個段落都至少被一個模式或一個情況列到（不會有讀不到的規則）。
5. **狀態腳本回報過長的紀錄**：`project-memory.mjs status` 回報最新十筆決策紀錄的平均長度與超過 400 字元的筆數（規則是兩句、約 300 字元）。只回報，不列為待辦；已寫的紀錄不改寫。
6. **順帶修正**：`Reading the documents by need` 規格補上 `handoff` 也讀最新的健檢報告與設計師確認頁（實作已如此）。

## Alternatives Considered

- **把參考檔依「定方向／做畫面」拆成兩份**：要搬動約 15 萬字元的規則、改寫上百個 `檔名 › 標題` 引用，搬完也沒有機制防止再長回去。
- **為每個模式另寫一份精簡版**：同一條規則會有兩份文字，改一邊忘了另一邊。
- **只在 `SKILL.md` 寫「只讀指到的段落」**：AI 要自己找標題、分段讀，一個 `build` 要二十多次讀檔；實際上多半還是整份讀。
- **把各模式的步驟搬出 `SKILL.md`**：`SKILL.md` 是唯一保證被載入的檔案，步驟留在裡面，腳本沒跑時行為仍然完整。這次不動。

## Impact

- Affected specs: `uiux-director-skill`（修改既有能力）
- Affected code:
  - New:
    - uiux-director/references/reading-list.md
    - uiux-director/scripts/reading-list.mjs
    - uiux-director/scripts/test_reading_list.test.mjs
  - Modified:
    - uiux-director/SKILL.md
    - uiux-director/README.md
    - uiux-director/references/project-memory.md
    - uiux-director/scripts/project-memory.mjs
    - uiux-director/scripts/test_project_memory.test.mjs
    - uiux-director/scripts/test_skill_consistency.test.mjs
  - Removed: (none)
