# Component Guide

<!--
Written by uiux-director into the target project's product-design/ folder once the project has a component library and the documents exist (uiux-director/references/component-library.md › Learning The Library).
- This guide is how this product uses its library. The library itself (Storybook stories, the component catalog, the specification documents) stays the record of what each component is: link to it, never copy its props tables, token contracts, or anatomy.
- The three lines under the title are read by the status script. `Library fingerprint:` is copied from `component-library.mjs scan`; when a fresh scan prints another value, the guide is behind.
- Components: one row per component the product uses or may use. Level is always `component`. Story is the Storybook title, as the story file's `title:` gives it. Use for and Not for come from the catalog or the specification when they say it; otherwise they are derived from source and usages, and the row is `unconfirmed`. Used on names screens as EXPERIENCE_MAP.md › Screens And States names them.
- Recipes: how this product builds one composite, module, screen, or feature (Level `composite`, `module`, `screen`, or `feature`). Made of lists the parts in reading order with the variant or prop that matters. IDs are REC- and a number, never reused. A recipe whose rule changes is retired, with the new row's ID as the reason. Twenty rows at most: merge or retire one before adding the twenty-first.
- Gaps: a component or variant a screen needed and the library lacks. Each goes through the ds-governance Composition Gate; Workaround says which existing component stands in until then.
- Removed: components that left the library, with the date and what replaced them. Rows are never deleted.
- Source and Confirmation follow DESIGN_CONVENTIONS.md: who said it or where it was seen, with the date; `confirmed`, `unconfirmed`, or `confirmed (designer)`.
- Headings, table headers, and enumerated values stay in English. When the Document Language is not English, append the translation of a heading in full-width parentheses. Write the cells in the document language.
- The rows below are sample content for a stock watchlist app. Replace all of them.
-->

Library: <Storybook 8 at .storybook/ · 42 story files · catalog src/storybook/componentCatalog.ts · run: npm run storybook>
Library fingerprint: <value printed by component-library.mjs scan>
Scanned: <YYYY-MM-DD>

## Components

| Component | Level | Story | Use for | Not for | Variants that matter | Used on | Source | Confirmation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Button | component | Components/Actions/Button | 每個區塊唯一的主要動作用 filled；次要動作用 tonal | 列表內的文字連結（用 TextLink） | `variant`: filled, tonal, text · `size`: md, lg | 自選股頁、個股頁 | catalog, 2026-12-21 | confirmed |
| PriceChange | component | Components/Data Display/Price Change | 漲跌與漲跌幅，漲紅跌綠並帶正負號 | 帳戶損益（用 ProfitLoss） | `size`: sm, md · `showPercent` | 自選股頁、個股頁 | derived from source and 3 usages, 2026-12-21 | unconfirmed |

## Recipes

| ID | Builds | Level | Made of | Rules | Example | Source | Confirmation | Since |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REC-1 | 自選股列 | composite | StockSymbol + Text(title-medium, 1 line) + Price + PriceChange(size=sm) + Sparkline(size=sm) | 名稱只排一行，過長截斷；漲跌有正負號，不只靠顏色 | 自選股頁 `src/pages/watchlist/WatchlistRow.tsx` | observed on 自選股頁、搜尋結果, 2026-12-21 | unconfirmed | 2026-12-21 |
| REC-2 | 大盤摘要 | module | Text(加權指數, title-large) + PriceChange(size=md) + Text(成交量) + Text(更新時間, label-small) | 更新時間一定要顯示；收盤後標「已收盤」 | 自選股頁 | PM in the conversation, 2026-12-21 | confirmed | 2026-12-21 |

## Gaps

| Needed for | What is missing | Workaround | Owner | Since |
| --- | --- | --- | --- | --- |
| 到價提醒 | AlertBadge 沒有「已觸發」狀態 | 用 Chip(disabled) 標示 | design | 2026-12-21 |

## Removed

| Component | Removed | Replaced by |
| --- | --- | --- |

## Retired Recipes

| ID | Recipe | Retired | Reason |
| --- | --- | --- | --- |
