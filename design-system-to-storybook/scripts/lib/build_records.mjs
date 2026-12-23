// Reads the component queue and the records around it for the gate audit and the resume brief.
import fs from "node:fs";
import path from "node:path";
import {
  componentKey,
  dependencyNamesOf,
  findSection,
  isBlank,
  namesIn,
  normalizeKey,
  parseSections,
  parseTable,
  parseTables,
  plain,
  splitRow,
} from "./queue_records.mjs";

const IMAGE_RE = /\.(?:png|jpe?g|webp|gif|avif|svg)\b/i;
const FIGMA_RE = /figma\.com\/|\bfigma:/i;
const REPORT_DIR = "reports/design-pixel-align";

export class RecordsError extends Error {}

export function loadBuildRecords(targetRoot, productRootOption = "") {
  const root = path.resolve(targetRoot);
  const designSystemDir = [root, path.join(root, "design-system")].find((dir) =>
    fs.existsSync(path.join(dir, "STORYBOOK_COMPONENT_QUEUE.md")));
  if (!designSystemDir) {
    throw new RecordsError(
      `Cannot find STORYBOOK_COMPONENT_QUEUE.md in ${root} or ${path.join(root, "design-system")}. Run plan_component_batches.mjs --write --queue first.`,
    );
  }

  const packageRoot = path.basename(designSystemDir) === "design-system" ? path.dirname(designSystemDir) : root;
  const queue = readSections(path.join(designSystemDir, "STORYBOOK_COMPONENT_QUEUE.md"));
  const productRoot = productRootOption ? path.resolve(productRootOption) : contextProductRoot(queue) || packageRoot;
  const queueTable = parseTable(findSection(queue, "Component Queue")?.lines || []);
  const rows = queueTable.rows
    .filter((row) => !isBlank(row.component))
    .map((row, index) => ({
      ...row,
      index,
      name: plain(row.component),
      id: normalizeKey(row.component),
      key: componentKey(row.component),
      state: statusOf(row.status),
    }));
  const stateCoverage = readStateCoverage(queue);

  const mapPath = [
    path.join(designSystemDir, "STORYBOOK_IMPLEMENTATION_MAP.md"),
    ...[productRoot, packageRoot].map((dir) => path.join(dir, "docs/design-system/storybook-implementation.md")),
  ].find((file) => fs.existsSync(file)) || "";
  const tracePath = path.join(designSystemDir, "STORYBOOK_SOURCE_TRACE.md");
  const trace = readSections(tracePath);
  const map = readSections(mapPath);
  const parityTable = parseTable(findSection(map, "Design Parity")?.lines || []);

  return {
    designSystemDir,
    packageRoot,
    productRoot,
    roots: [...new Set([productRoot, packageRoot, designSystemDir])],
    rows,
    stateCoverage: stateCoverage.rows,
    parity: parityTable.rows,
    map,
    mapLines: readLines(mapPath),
    unreadRows: [
      ["Component Queue", queueTable.unread],
      ["State Coverage", stateCoverage.unread],
      ["Design Parity", parityTable.unread],
    ].filter(([, count]) => count > 0).map(([section, count]) => ({ section, count })),
    sources: parseTable(findSection(trace, "Source Index")?.lines || []).rows,
  };
}

export function relativeTo(records, file) {
  return path.relative(records.packageRoot, file) || ".";
}

// Finished means the dependency can be built on: done, reused, or stopped by a recorded decision.
// `cycle` marks a dependency that needs this component in turn and comes later in the queue: the
// earlier one is built first, so nothing waits for the later one.
export function dependencyStates(records, row) {
  return dependencyNamesOf(row).map((name) => {
    const matches = rowsNamed(records, name);
    const finished = matches.find((candidate) =>
      ["done", "reused"].includes(candidate.state)
      || (["blocked", "deferred", "out-of-scope"].includes(candidate.state) && !isBlank(candidate.decision)));
    const shown = finished || matches[0];
    return {
      name,
      status: shown ? shown.state : "not in the queue",
      decision: shown && !isBlank(shown.decision) ? shown.decision : "",
      finished: Boolean(finished),
      cycle: !finished && matches.some((match) => match.index >= row.index && dependsOn(records, match, row)),
    };
  });
}

export function unfinishedDependencies(records, row) {
  return dependencyStates(records, row).filter((entry) => !entry.finished && !entry.cycle);
}

export function rowsNamed(records, name) {
  const exact = records.rows.filter((candidate) => candidate.id === normalizeKey(name));
  return exact.length > 0 ? exact : records.rows.filter((candidate) => candidate.key === componentKey(name));
}

// Follows dependencies through any number of rows.
function dependsOn(records, from, target) {
  records.dependencyRows ||= new Map();
  const seen = new Set();
  const pending = [from];
  while (pending.length > 0) {
    const row = pending.pop();
    if (row === target) return true;
    if (seen.has(row)) continue;
    seen.add(row);
    if (!records.dependencyRows.has(row)) {
      records.dependencyRows.set(row, dependencyNamesOf(row).flatMap((name) => rowsNamed(records, name)));
    }
    pending.push(...records.dependencyRows.get(row));
  }
  return false;
}

// Records written for the exact name win. "card" also covers "card (extension)", but a record that
// names another queue row, such as "chip (filter)" for "chip (input)", is never borrowed.
function recordsFor(records, row, entries) {
  const exact = entries.filter((entry) => normalizeKey(entry.component) === row.id);
  if (exact.length > 0) return exact;
  return entries.filter((entry) => {
    const id = normalizeKey(entry.component);
    return componentKey(entry.component) === row.key
      && (id === row.key || !records.rows.some((candidate) => candidate.id === id));
  });
}

export function stateCoverageOf(records, row) {
  return recordsFor(records, row, records.stateCoverage);
}

// Figma or image evidence, given directly, through a source ID, or through the source trace.
export function visualEvidence(records, row) {
  const cell = isBlank(row["design-sources"]) ? "" : row["design-sources"];
  if (FIGMA_RE.test(cell) || IMAGE_RE.test(cell)) return true;
  return sourcesOf(records, row).some((source) => ["figma", "image"].includes(plain(source.type).toLowerCase()));
}

export function sourcesOf(records, row) {
  const cell = isBlank(row["design-sources"]) ? "" : plain(row["design-sources"]);
  const ids = new Set(cell.match(/[A-Za-z][A-Za-z0-9_-]*\d+/g) || []);
  return records.sources.filter((source) => cell
    ? namesIn(source["source-ids"]).some((id) => ids.has(id))
    : namesIn(source.components).some((name) => componentKey(name) === row.key));
}

export function parityOf(records, row) {
  const [entry] = recordsFor(records, row, records.parity);
  const recorded = entry && !isBlank(entry.report) ? linkTarget(entry.report) : "";
  const files = recorded
    ? records.roots.map((root) => path.resolve(root, recorded))
    : [records.productRoot, records.packageRoot].flatMap((root) => {
        const base = path.join(root, REPORT_DIR);
        if (!fs.existsSync(base)) return [];
        return fs.readdirSync(base).filter((name) => componentKey(name) === row.key).map((name) => path.join(base, name));
      });
  const findingsPath = files.map(findingsFile).find((file) => fs.existsSync(file)) || "";
  const result = {
    blockedReason: entry && !isBlank(entry["blocked-reason"]) ? plain(entry["blocked-reason"]) : "",
    error: "",
    findingsPath,
    openStrict: [],
    recorded,
  };
  if (!findingsPath) return result;

  try {
    const { findings } = JSON.parse(fs.readFileSync(findingsPath, "utf8"));
    if (!Array.isArray(findings)) throw new Error("`findings` is not a list");
    result.openStrict = findings.filter((finding) =>
      finding.parityClass === "strict" && (!finding.status || finding.status === "open"));
  } catch (error) {
    result.error = error.message;
  }
  return result;
}

// Any line that names the component, for the resume brief.
export function mapMentions(records, key) {
  return records.mapLines.filter((line) => {
    const heading = line.match(/^#{3,}\s+(.+)$/);
    return (heading ? [heading[1]] : splitRow(line) || []).some((value) =>
      value.split(/[,;/]/).some((name) => name.trim() && componentKey(name) === key));
  });
}

// A record of the component itself: its name opens a heading or the name column of a table. Tables
// that only refer to components, such as Design Parity, do not count.
export function hasMapEntry(records, row) {
  records.mapEntryKeys ||= new Set(records.map
    .filter((section) => !/^(?:design parity|source trace)/i.test(section.heading))
    .flatMap((section) => [
      section.heading,
      ...section.lines.map((line) => line.match(/^#{3,}\s+(.+)$/)?.[1] || ""),
      ...parseTables(section.lines).tables.flatMap((table) => {
        const column = table.keys.find((name) => /(?:^|-)(?:component|item|owner|name)(?:-|$)/.test(name)) || table.keys[0];
        return table.rows.map((entry) => entry[column]);
      }),
    ])
    .flatMap((value) => queuedNamesOpening(records, value)));
  return records.mapEntryKeys.has(row.key);
}

// "outline-button.comfortable" and "Quote Row `stock` states" are entries of outline-button and Quote
// Row. The longest name in the queue wins, so "card list" is not an entry of card when both exist.
function queuedNamesOpening(records, value) {
  const text = plain(value);
  return [text, ...text.split(/[,;/]/)].flatMap((piece) => {
    const name = piece.trim();
    const ends = [...name.matchAll(/[\s.(（:：—–]|$/g)].map((match) => match.index).reverse();
    const key = ends.map((end) => componentKey(name.slice(0, end))).find((candidate) =>
      candidate && records.rows.some((row) => row.key === candidate));
    return key ? [key] : [];
  });
}

// The implementation map entry for a project whose component docs do not come from the autodocs tag.
export function docsConvention(records) {
  const line = records.mapLines.find((item) => /^- Component docs convention:/i.test(item)) || "";
  const value = plain(line.replace(/^- Component docs convention:/i, ""));
  return namesIn(value).length > 0 ? value : "";
}

export function specPathOf(records, row) {
  const dir = path.join(records.designSystemDir, "components");
  const listed = isBlank(row["source-spec"]) ? "" : linkTarget(row["source-spec"]);
  const candidates = [
    ...(listed ? records.roots.map((root) => path.resolve(root, listed)) : []),
    ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => componentKey(name.replace(/\.md$/, "")) === row.key).map((name) => path.join(dir, name)) : []),
  ];
  return candidates.find((file) => file.endsWith(".md") && fs.existsSync(file)) || "";
}

export function storyFilesOf(records, row) {
  const cell = plain(row["story-target"]);
  const listed = cell.match(/[^\s;,()]+\.stories\.\w+/g) || [];
  const found = listed.flatMap((story) => {
    for (const root of records.roots) {
      const file = path.resolve(root, story);
      if (fs.existsSync(file)) return [file];
      // The planner writes .tsx for every framework, so accept the same story with another extension.
      const siblings = storiesIn(path.dirname(file)).filter((name) =>
        path.basename(name).split(".stories.")[0] === path.basename(file).split(".stories.")[0]);
      if (siblings.length > 0) return siblings;
    }
    return [];
  });
  if (found.length > 0) return [...new Set(found)];

  // Without a usable Story target, take a story next to the component, but not a neighbour's.
  const product = plain(row["product-target"]).match(/[^\s;,()]+\/[^\s;,()]*/)?.[0];
  if (!product) return [];
  const extension = path.extname(product);
  const folder = extension ? path.dirname(product) : product;
  const names = [row.key, ...(extension ? [componentKey(path.basename(product).split(".")[0])] : [])];
  const ownFolder = names.includes(componentKey(path.basename(folder)));
  return records.roots
    .map((root) => storiesIn(path.resolve(root, folder))
      .filter((file) => ownFolder || names.includes(componentKey(path.basename(file).split(".stories.")[0]))))
    .find((files) => files.length > 0) || [];
}

// An authored docs page next to the story: Card.mdx, or any .mdx that imports the story file.
export function hasMdxDocs(storyFile) {
  const dir = path.dirname(storyFile);
  const storyName = path.basename(storyFile).split(".stories.")[0];
  return fs.readdirSync(dir).filter((name) => name.endsWith(".mdx")).some((name) =>
    name.split(".")[0] === storyName
    || fs.readFileSync(path.join(dir, name), "utf8").includes(`${storyName}.stories`));
}

export function globalAutodocs(records) {
  const dir = [records.productRoot, records.packageRoot].map((root) => path.join(root, ".storybook")).find((candidate) => fs.existsSync(candidate));
  if (!dir) return false;
  return fs.readdirSync(dir).filter((name) => /^preview\./.test(name)).some((name) => hasAutodocsTag(fs.readFileSync(path.join(dir, name), "utf8")));
}

export function hasAutodocsTag(source) {
  return /\btags\s*[:=]\s*\{?\s*\[[^\]]*["'`]autodocs["'`]/.test(source);
}

function readStateCoverage(sections) {
  const rows = [];
  let unread = 0;
  for (const section of sections.filter(({ heading }) => /^state coverage\b/i.test(heading))) {
    const parsed = parseTables(section.lines);
    unread += parsed.unread.length;
    for (const table of parsed.tables) {
      const standard = ["component", "state", "coverage"].every((key) => table.keys.includes(key));
      rows.push(...table.rows.filter((row) => !isBlank(row.component)).map((row) => ({ ...row, section: section.heading, standard })));
    }
  }
  return { rows, unread };
}

function contextProductRoot(sections) {
  const line = (findSection(sections, "Context")?.lines || []).find((item) => /^- Product repo:/i.test(item)) || "";
  const value = plain(line.replace(/^- Product repo:/i, ""));
  const candidates = [value, value.replace(/\s+\(.*$/, ""), value.split(/\s/)[0]];
  return candidates.find((candidate) => path.isAbsolute(candidate) && fs.existsSync(candidate)) || "";
}

function statusOf(value) {
  return plain(value).toLowerCase().match(/^[a-z-]+/)?.[0] || "queued";
}

function linkTarget(value) {
  return plain(value.match(/\]\(([^)\s]+)/)?.[1] || value);
}

function findingsFile(target) {
  if (target.endsWith(".json")) return target;
  return path.join(path.extname(target) ? path.dirname(target) : target, "findings.json");
}

function storiesIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => /\.stories\.\w+$/.test(name)).map((name) => path.join(dir, name));
}

function readLines(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/) : [];
}

function readSections(file) {
  const { preamble, sections } = parseSections(readLines(file).join("\n"));
  return [{ heading: "", lines: preamble }, ...sections];
}
