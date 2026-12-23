// Markdown helpers shared by the planner, the gate audit, and the resume brief.
// Cells keep their inline formatting; use plain() when comparing values.

const NONE_RE = /^(?:none|n\/a)\s*(?:$|[^\w\s-])/i;

export function splitRow(line) {
  const trimmed = line.trim();
  if (trimmed.length < 2 || !trimmed.startsWith("|") || !trimmed.endsWith("|")) return null;
  return trimmed
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((value) => value.trim().replace(/\\\|/g, "|"));
}

export function isSeparatorRow(cells) {
  return cells.length > 0 && cells.every((value) => /^:?-{3,}:?$/.test(value));
}

export function plain(value) {
  return String(value || "").replace(/[`*]/g, "").trim();
}

export function normalizeKey(value) {
  return plain(value)
    .replace(/^<|>$/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// "text-field (extension)" and "text-field" are the same component.
export function componentKey(value) {
  return normalizeKey(plain(value).replace(/\s*\([^)]*\)\s*$/, "")) || normalizeKey(value);
}

export function isBlank(value) {
  return /^[-–—]?$/.test(plain(value));
}

// Splits a list of names, keeping commas inside parentheses. "none" and "none (reason)" are empty lists.
export function namesIn(value) {
  return plain(value)
    .split(/[,;](?![^(（]*[)）])/)
    .map((name) => name.trim())
    .filter((name) => !isBlank(name) && !NONE_RE.test(name));
}

// The dependency list a person wrote. The planner never writes "none", so a "none" in "Depends on"
// is a correction too.
export function confirmedDependencies(row) {
  if (!isBlank(row["depends-on-confirmed"])) return row["depends-on-confirmed"];
  return NONE_RE.test(plain(row["depends-on"])) ? row["depends-on"] : "";
}

export function dependencyNamesOf(row) {
  return namesIn(confirmedDependencies(row) || row["depends-on"]);
}

export function escapeCell(value) {
  return String(value ?? "").replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim();
}

// Splits a document into the text before the first "## " heading and its level-two sections.
export function parseSections(markdown) {
  const preamble = [];
  const sections = [];
  let current = null;
  let fence = "";

  for (const line of String(markdown || "").split(/\r?\n/)) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch && !fence) fence = fenceMatch[1][0];
    else if (fenceMatch && fence === fenceMatch[1][0]) fence = "";

    const heading = fence ? null : line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      current = { heading: heading[1], lines: [] };
      sections.push(current);
    } else {
      (current ? current.lines : preamble).push(line);
    }
  }

  return { preamble: trimBlankLines(preamble), sections: sections.map((section) => ({ ...section, lines: trimBlankLines(section.lines) })) };
}

export function findSection(sections, heading) {
  const wanted = heading.toLowerCase();
  return sections.find((section) => section.heading.toLowerCase() === wanted) || null;
}

// Reads every table of a section. Rows added below a blank line or a paragraph, and tables that
// repeat the same columns, belong to the table above them.
export function parseTables(lines) {
  const tables = [];
  const unread = [];
  for (let start = 0; start < lines.length; start += 1) {
    if (!splitRow(lines[start])) continue;
    let end = start;
    while (end < lines.length && splitRow(lines[end])) end += 1;
    const block = lines.slice(start, end).map((line, offset) => ({ cells: splitRow(line), index: start + offset }));
    const hasHeader = tables.length === 0 || (block.length > 1 && isSeparatorRow(block[1].cells));
    const keys = hasHeader ? block[0].cells.map(normalizeKey) : [];
    let table = hasHeader ? tables.find((candidate) => candidate.keys.join("|") === keys.join("|")) : tables.at(-1);

    if (hasHeader && !table) {
      table = { headers: block[0].cells, keys, rows: [], lineIndexes: new Set() };
      tables.push(table);
    }
    if (hasHeader || block.every(({ cells }) => cells.length === table.keys.length)) {
      for (const { cells, index } of block) {
        table.lineIndexes.add(index);
        if (isSeparatorRow(cells) || (hasHeader && index === start)) continue;
        table.rows.push(Object.fromEntries(table.keys.map((key, column) => [key, cells[column] || ""])));
      }
    } else unread.push(...block.map(({ cells }) => cells));
    start = end;
  }
  return { tables, unread };
}

// Reads the first table; `rest` holds every line that is not part of it, and `unread` counts the
// rows in `rest` that callers of this function never see.
export function parseTable(lines) {
  const { tables, unread } = parseTables(lines);
  const [first, ...others] = tables;
  if (!first) return { headers: [], keys: [], rows: [], rest: trimBlankLines(lines), unread: 0 };
  return {
    headers: first.headers,
    keys: first.keys,
    rows: first.rows,
    rest: trimBlankLines(lines.filter((_, index) => !first.lineIndexes.has(index))),
    unread: unread.length + others.reduce((total, table) => total + table.rows.length, 0),
  };
}

export function trimBlankLines(lines) {
  const copy = [...lines];
  while (copy.length > 0 && copy[0].trim() === "") copy.shift();
  while (copy.length > 0 && copy[copy.length - 1].trim() === "") copy.pop();
  return copy;
}
