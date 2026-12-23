## Why

`design-system-to-storybook` 內附的 `storybook-template` 是給任何專案用的起始範本，卻夾帶整套籌碼 K 線的內容：72 份元件規格、15 份設計文件、產生的文件頁、一份專案簡報、2,016 個元件 token、26 個圖示與品牌橘色（2026-12-23 實測）。安裝時這些會一起複製到新專案，AI 可能把別的產品的規格當成目前專案的規格來做。使用者已決定：範本要通用化，籌碼 K 線的內容全部移除。

## What Changes

- **BREAKING** 範本移除籌碼 K 線的設計文件、元件規格、產生的文件頁、簡報與元件審查狀態檔。
- **BREAKING** 範本 token 改為中性的起始組合：基礎層與系統層只留範本畫面、Inspector 與基礎指南用得到的角色，元件層只留 `example-card`；品牌橘色改為中性黑白，明暗兩種主題都可用。
- 補上範本引用卻沒有定義的 token（例如卡片內距用的 `spacing-container-lg`），範本卡片恢復正常內距。
- 移除 26 個沒有任何引用的圖示，以及只給籌碼 K 線元件用的樣式。
- 基礎指南（顏色、字級、間距等）的內容改為只列中性 token。
- 新增 `example-card` 的元件規格，讓範本目錄指到的文件真的存在。
- 範本安裝程式不再把範本自己的開發紀錄 `openspec/`，以及只說明該流程的 `AGENTS.md`、`CLAUDE.md` 複製到使用者的專案。
- `check:storybook-catalog` 改用 Node 列出檔案，不再要求機器裝有 `rg`。
- 修正驗證時發現、讓新專案裝不起來或檢查必定失敗的既有問題：鎖定檔停在舊版 addon 使 `npm install` 卡住；`check:figma-plugin` 引用 addon 已不提供的模組；初始化腳本漏寫視覺留言設定，型別檢查因此失敗；淺色主題的樣式選擇器與程式設定的屬性名稱不同，從未生效。
- **BREAKING** 移除 `npm run build:figma-plugin`，它產生的檔案早已不存在；importer 直接使用 skill 附帶的版本。
- **BREAKING** Prototype Inspector 裡以籌碼 K 線命名的顏色 token `--pi-sys-color-portfolio-allocation-series-4` 改名為 `--pi-sys-color-annotation-tertiary`，並同步 `storybook-product-prototype` 的副本。
- Figma export addon 與 importer 的測試資料、README 範例，以及 skill 參考文件裡的籌碼 K 線名稱與 `cm-` 前綴範例，改為中性名稱。

## Capabilities

### New Capabilities

- `storybook-template-content`: 內附 Storybook 範本只含中性的起始內容，並且自己引用的 token 與文件都存在。

### Modified Capabilities

(none)

## Impact

- Affected specs: `storybook-template-content`（新增）
- Affected code:
  - New:
    - `design-system-to-storybook/storybook-template/design-system/components/example-card.md`
    - `design-system-to-storybook/scripts/test_template_content.test.mjs`
    - `design-system-to-storybook/storybook-template/scripts/check-figma-plugin.mjs`
  - Modified:
    - `design-system-to-storybook/scripts/install_storybook_template.mjs`
    - `design-system-to-storybook/storybook-template/tokens/tokens-ref.css`
    - `design-system-to-storybook/storybook-template/tokens/tokens-sys.css`
    - `design-system-to-storybook/storybook-template/tokens/tokens-comp.css`
    - `design-system-to-storybook/storybook-template/src/styles/storybook.css`
    - `design-system-to-storybook/storybook-template/src/stories/_shared/copy.ts`
    - `design-system-to-storybook/storybook-template/src/components/example-card/ExampleCard.css`
    - `design-system-to-storybook/storybook-template/src/pages/prototypes/example-prototype/example-prototype.css`
    - `design-system-to-storybook/storybook-template/src/pages/prototypes/README.md`
    - `design-system-to-storybook/storybook-template/scripts/check-storybook-catalog.mjs`
    - `design-system-to-storybook/storybook-template/scripts/init-storybook-template.mjs`
    - `design-system-to-storybook/storybook-template/package.json`
    - `design-system-to-storybook/storybook-template/package-lock.json`
    - `design-system-to-storybook/storybook-template/src/stories/foundations/TemplateFoundation.css`
    - `design-system-to-storybook/storybook-template/README.md`
    - `design-system-to-storybook/storybook-template/design-system/FIGMA_EXPORT_TOOLING.md`
    - `design-system-to-storybook/storybook-template/design-system/STORYBOOK_ARCHITECTURE.md`
    - `design-system-to-storybook/storybook-template/.storybook/prototype-inspector/prototype-inspector.css`
    - `design-system-to-storybook/storybook-template/.storybook/prototype-inspector/flow-canvas.css`
    - `design-system-to-storybook/storybook-template/.storybook/prototype-inspector/flow-canvas.js`
    - `storybook-product-prototype/assets/prototype-inspector/prototype-inspector.css`
    - `storybook-product-prototype/assets/prototype-inspector/flow-canvas.css`
    - `storybook-product-prototype/assets/prototype-inspector/flow-canvas.js`
    - `design-system-to-storybook/storybook-template/.storybook/prototype-inspector/preview.js`
    - `storybook-product-prototype/assets/prototype-inspector/preview.js`
    - `design-system-to-storybook/references/figma-export-review-setup.md`
    - `design-system-to-storybook/references/storybook-template.md`
    - `design-system-extractor/README.md`
    - `design-system-extractor/assets/design-system-template/design-system/COMPONENT_INVENTORY.md`
    - `design-system-to-storybook/assets/figma-export-addon/README.md`
    - `design-system-to-storybook/assets/figma-export-addon/test/run-visual-comment-store-test.mjs`
    - `design-system-to-storybook/assets/figma-plugin-code-to-design/test/verify-pure-functions.cjs`
  - Removed:
    - `design-system-to-storybook/storybook-template/scripts/build-figma-plugin.mjs`
    - `design-system-to-storybook/storybook-template/design-system/component-review-status.json`
    - `design-system-to-storybook/storybook-template/docs/design-system/index.html`
    - `design-system-to-storybook/storybook-template/docs/design-system/review.html`
    - `design-system-to-storybook/storybook-template/docs/design-system/chipk-design-system-journey.pptx`
    - 範本 `design-system/` 內 72 份元件規格與 15 份設計文件、`src/assets/` 內 26 個圖示（完整清單見 design.md）
