# Component Library

A product built from a component library looks consistent only when screens are composed from that library, not rebuilt beside it. This file covers finding the project's library (usually Storybook), learning what each component is for, and recording in `product-design/COMPONENT_GUIDE.md` how the product composes components into parts, modules, screens, and features. Each session then starts from what earlier sessions learned.

Deciding whether a new shared component or token may exist belongs to `ds-governance` and its Composition Gate. This skill knows the library and composes from it.

## When To Read

| Moment | Read |
| --- | --- |
| The status check's `due` lists `component-guide` or `component-guide-behind`, or UI is composed before the documents exist in a project with a component library | Finding The Library; Learning The Library; Keeping It Current |
| UI is composed in `build`, `fix`, or `feature-change` and the status check's `component library` line is not `none` | Composing With The Library; Recipes |
| `review` runs on a project with a component library | Library Checks In Review; Recipes |

## Finding The Library

Run the scan the first time UI is composed in a session, and whenever the status check reports `component-guide` or `component-guide-behind`:

```
node <this skill's folder>/scripts/component-library.mjs scan <project root>
```

It looks for:
- the Storybook configuration (`.storybook/`, also in workspace packages) and the Storybook version in `package.json`;
- every story file, with its title, component, and story names;
- MDX docs;
- a component catalog (`componentCatalog.ts`, written by `storybook-tools-install`), with each entry's purpose, use-when, avoid-when, and dependencies;
- component specification documents (`design-system/components/*.md`, written by `design-system-extractor` and `design-system-to-storybook`);
- component source folders that have no story.

It ends with a `fingerprint`, which changes whenever a story file, the catalog, or a specification document changes.

- **`library: storybook`.** Learn the library (below).
- **`library: components-only`** (components but no Storybook). Learn the components from their source, and offer `design-system-to-storybook` once, in one sentence, when the product keeps growing screens ([skill-routing.md](skill-routing.md) › The Route).
- **`library: none`.** Say nothing. There is nothing to learn yet.

Before `product-design/` exists, use the scan in the session and write nothing. The guide is written once the documents are (SKILL.md › Document Language).

## Learning The Library

Read each component in this order, and stop as soon as the question is answered:
1. its catalog entry;
2. its specification document (anatomy, variants, states);
3. its story file (the stories show the states the team documented, and the args show the props that matter);
4. its source, for the props;
5. its usages: `component-library.mjs usages <project root> <Name>` lists the files that use it, and how often.

Write `product-design/COMPONENT_GUIDE.md` from [../assets/COMPONENT_GUIDE.template.md](../assets/COMPONENT_GUIDE.template.md):

- **The header lines:**
  - `Library:` says where the library is and how to run it;
  - `Library fingerprint:` copies the scan's value;
  - `Scanned:` is the date.
- **One Components row per component the product uses or may use.**
  - Use for and Not for come from the catalog or the specification when they say it. When the agent derives them from source and usages, mark the row `unconfirmed`.
  - Variants that matter names only the props and variants that change what a user sees.
  - Used on names screens, as Screens And States names them.
- **One home for each fact.** Link to the story and the specification. Never copy their props tables, token contracts, or anatomy. The guide holds what they lack: what each component is for in this product, and how the product composes it.
- **A large library is learned in passes.** On the first pass, write the rows for the components the core-task screens use (Used on). Add the others the first time a screen needs one.

### Levels

The guide sorts everything by the level it sits at, using these words with the person:

| Level | Word | Is | Example |
| --- | --- | --- | --- |
| `component` | 元件 | One library component | Button, PriceChange |
| `composite` | 組件 | A few components that always appear together | 自選股列: symbol, name, price, change, sparkline |
| `module` | 模組 | A region of a screen with one job | 大盤摘要: index, change, volume, the time it was updated |
| `screen` | 介面 | A whole screen and its states | 自選股頁 |
| `feature` | 功能 | The screens and states along one task | 到價提醒: the watchlist, the alert sheet, the notification |

A component is a library fact. The other levels are recipes.

## Recipes

A recipe says how this product builds one composite, module, screen, or feature from the library. It is the guide's knowledge of the project, and it grows with every screen.

| Recipe column | Holds |
| --- | --- |
| Builds | The name the team uses, and its Level |
| Made of | The components or recipes in reading order, with the variant or prop that matters: `StockSymbol + Text(title-medium, 1 line) + Price + PriceChange(up or down by sign) + Sparkline(size=sm)` |
| Rules | What must hold every time: 「名稱只排一行，過長截斷」「漲跌有正負號，不只靠顏色」 |
| Example | The screen, story, or file that shows it |
| Source and Confirmation | As for conventions ([project-memory.md](project-memory.md) › Design Conventions) |

- **A recipe is recorded** when one of these happens:
  - the same composition appears on a second screen (observed in the code or made by the agent);
  - a composite story shows one;
  - the PM accepts a screen that introduces one;
  - someone corrects how a part was put together.
  What the agent recorded is `unconfirmed`. What the person stated or accepted is `confirmed`.
- **A recipe that should become a shared component** (three screens or more, the same rules each time) is offered to `ds-governance` in one sentence. It is never extracted without that gate.
- **Recipes follow the conventions' rules for IDs, retiring, and full sections:**
  - IDs are `REC-<n>`, never reused;
  - a changed rule retires the old row;
  - at twenty rows, merge or retire one before adding.

## Composing With The Library

In `build`, `fix`, and `feature-change`, before writing UI:

1. **A recipe for this kind of part?** Follow it, rules included.
2. **No recipe:** compose from Components rows by their Use for, the variant that exists before a new one. A choice between two components that both fit is decided by Not for, then by the design principles.
3. **Never rebuild a library component locally** (a styled `div` that looks like Button). Never restyle one in place on a screen. A missing variant or component is a gap: name it in the result, add a Gaps row, and send it through the `ds-governance` Composition Gate. Until then, use the closest existing component and say which.
4. **Say what was used,** inside the reply's existing sentences: 「用了 REC-3 自選股列，和 Button 的 tonal 變體」. Recipes that are new or changed are written as `unconfirmed` ([build-rules.md](build-rules.md) › What A Build Records).

## Keeping It Current

The status check compares the guide's `Library fingerprint:` with a fresh scan ([project-memory.md](project-memory.md) › The Status Check):

- **`component-guide`.** The project has a library and no guide. Learn it after the result of the current request. Do the first pass only, and say so in one sentence.
- **`component-guide-behind`.** The fingerprint changed. Before UI is composed from the guide, run the scan, compare its components with the Components rows, and handle the difference:
  - add rows for new components;
  - move removed ones to Removed, with the date and what replaced them;
  - re-read a component whose story or catalog entry changed;
  - then copy the new fingerprint and date.
  Recipes that use a removed component get an Open Question for the `design` area. Never rewrite them silently.

## Library Checks In Review

On the core-task screens, alongside the craft checks:

| ID | Check | Severity |
| --- | --- | --- |
| CL1 | A library component rebuilt or restyled locally | P1; P2 when only a token differs |
| CL2 | A component used against its Not for, or a variant used for a meaning it does not have | P1 |
| CL3 | The same composition built differently on two screens, with no recipe | P2; P1 on a core task |

Each finding's basis names the check and the guide row (`CL1 · Components: Button`). When the project has no library, these checks do not run and are not listed under Limits.
