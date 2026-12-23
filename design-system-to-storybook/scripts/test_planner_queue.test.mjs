import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const scripts = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => fs.readFileSync(file, "utf8");

function packageRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "planner-queue-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const files = {
    "design-system/COMPONENT_INVENTORY.md": `# Component Inventory

| Component | Category | Status | Evidence |
|---|---|---|---|
| button | primitive | extracted | S01 |
| card | data-display | extracted | S02 |
| banner | feedback | out-of-scope | S02 |
`,
    "design-system/DESIGN_EVIDENCE_MAP.md": `# Design Evidence Map

## Source Inventory

| ID | Type | Location |
|---|---|---|
| S01 | image | ./assets/button.png |
| S02 | image | ./assets/missing.png |
`,
    "design-system/components/button.md": "# button\n\nEvidence: S01\n",
    "design-system/components/card.md": "# card\n\n## Composition\n\nUses button.\n",
    "design-system/assets/button.png": "png",
  };
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  return root;
}

const run = (script, root, ...flags) =>
  execFileSync(process.execPath, [path.join(scripts, script), root, ...flags], { encoding: "utf8" });
const plan = (root, ...flags) => run("plan_component_batches.mjs", root, ...flags);
const queueOf = (root) => path.join(root, "design-system/STORYBOOK_COMPONENT_QUEUE.md");
const headings = (markdown) => [...markdown.matchAll(/^## (.+)$/gm)].map((match) => match[1]);

test("a new queue has every section of the queue template", (t) => {
  const root = packageRoot(t);
  plan(root, "--write", "--queue");
  const template = read(path.join(scripts, "../assets/storybook-component-queue-template.md"));
  const queue = read(queueOf(root));
  assert.deepEqual(headings(queue), headings(template));
  assert.match(queue, /\| State coverage confirmed \|/);
  assert.match(queue, /\| B01 \| 1 \| button \|/);
  assert.match(queue, /- Current batch: B01/);
});

test("rewriting the queue keeps hand-written records", (t) => {
  const root = packageRoot(t);
  plan(root, "--write", "--queue");
  const edited = read(queueOf(root))
    .replace("- Framework:", "- Framework: Vue 3 + Vite\n  - Node 22")
    .replace("- Current batch: B01", "- Current batch: B02, after review")
    .replace("| button | default |", "| button | default | evidenced | S01 | - |\n| button | loading | inferred | matches card | Harry |\n|  |  |")
    .replace(/\| (default|loading) \|  \|  \|  \|\n/g, "")
    .replace(/^\| B01 \| 1 \| button .*$/m, (row) => row.replace(/\| - \| queued \|$/, "| reuse `Btn` or `Button` \\| ask PM | done |"))
    .replace("\n## Batch Plan", "| B09 | 9 | banner | feedback | - | S02 | - | - | - | src/Banner.tsx | src/Banner.stories.tsx | kept by hand | done |\n\nRows from B09 on are added by hand.\n\n## Batch Plan")
    .replace("\n## State Coverage\n", "\n## Review Notes\n\nApproved in the review.\n\n## State Coverage (B01)\n\n| Component | State | Coverage | Evidence / reason | Confirmed by |\n|---|---|---|---|---|\n| button | loading | inferred | matches card | Harry |\n\n## Old states\n");
  fs.writeFileSync(queueOf(root), edited);

  plan(root, "--write", "--queue");
  const once = read(queueOf(root));
  for (const kept of [
    "- Framework: Vue 3 + Vite\n  - Node 22",
    "- Current batch: B02, after review",
    "| button | loading | inferred | matches card | Harry |",
    "## Review Notes\n\nApproved in the review.",
    "reuse `Btn` or `Button` \\| ask PM | done |",
    "| B09 | 9 | banner | feedback | - | S02 | - | - | - | src/Banner.tsx | src/Banner.stories.tsx | kept by hand | done |",
    "Rows from B09 on are added by hand.",
  ]) assert.ok(once.includes(kept), `lost: ${kept}`);
  assert.equal(headings(once).filter((heading) => heading.startsWith("State Coverage")).length, 1);
  assert.ok(once.indexOf("## Batch Plan") < once.indexOf("## Review Notes"));
  assert.ok(once.indexOf("## Review Notes") < once.indexOf("## Decisions"));

  plan(root, "--write", "--queue");
  assert.equal(read(queueOf(root)), once);
});

test("custom columns and repeated rows survive, and paths follow the package", (t) => {
  const root = packageRoot(t);
  fs.writeFileSync(queueOf(root), `# Queue

Owner: design team

## Context

- Design-system package: /old/place

## Component Queue

| Batch | Order | Component | Status | Notes |
|---|---|---|---|---|
| B01 | 1 | button | done | first pass |
| B03 | 7 | button | in-progress | knockout tone |
`);
  plan(root, "--write", "--queue");
  const queue = read(queueOf(root));
  assert.match(queue, /^# Queue\n\nOwner: design team\n/);
  assert.ok(!queue.includes("/old/place"));
  assert.match(queue, /\| Decision \| Status \| Notes \|/);
  assert.match(queue, /\| B01 \| 1 \| button \|.*\| done \| first pass \|/);
  assert.match(queue, /\| B03 \| 7 \| button \|.*\| in-progress \| knockout tone \|/);
  plan(root, "--write", "--queue");
  assert.equal(read(queueOf(root)), queue);
});

test("a confirmed dependency list replaces the inferred one and survives", (t) => {
  const root = packageRoot(t);
  fs.appendFileSync(path.join(root, "design-system/components/button.md"), "\n## Composition\n\nUses card.\n");
  assert.match(plan(root, "--write", "--queue"), /dependency cycles: 1/);
  const rows = () => read(queueOf(root)).split("## Component Queue")[1].split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
  const row = (name) => rows().find((cells) => cells[3] === name);
  const header = row("Component");
  const inferred = header.indexOf("Depends on");
  const confirmed = header.indexOf("Depends on (confirmed)");
  assert.equal(row("button")[inferred], "card");

  const cells = row("button");
  cells[confirmed] = "none (planner misread the spec)";
  fs.writeFileSync(queueOf(root), read(queueOf(root)).split("\n").map((line) => line.startsWith("| B01 |") && line.includes("| button | primitive |") ? cells.join(" | ").trim() : line).join("\n"));

  assert.match(plan(root, "--write", "--queue"), /dependency cycles: 0/);
  assert.equal(row("button")[inferred], "-");
  assert.equal(row("button")[confirmed], "none (planner misread the spec)");
  assert.equal(row("card")[inferred], "button");
  const once = read(queueOf(root));
  plan(root, "--write", "--queue");
  assert.equal(read(queueOf(root)), once);

  // Queues from before the column existed hold the correction in "Depends on".
  fs.writeFileSync(queueOf(root), "## Component Queue\n\n| Component | Depends on | Status |\n|---|---|---|\n| button | none（planner 誤判） | done |\n");
  assert.match(plan(root, "--write", "--queue"), /dependency cycles: 0/);
  assert.equal(row("button")[confirmed], "none（planner 誤判）");
});

test("writing the plan and the queue prints both files, the totals, and the next step", (t) => {
  const summary = plan(packageRoot(t), "--write", "--queue");
  assert.match(summary, /Wrote design-system\/STORYBOOK_COMPONENT_PLAN\.md\nWrote design-system\/STORYBOOK_COMPONENT_QUEUE\.md\n/);
  assert.match(summary, /Components: 2 in 1 batches; skipped: 1; dependency cycles: 0/);
  assert.match(summary, /\nNext: /);
  assert.ok(!summary.includes("|"));
});

for (const [script, title, table, file] of [
  ["plan_component_batches.mjs", "# Storybook Component Build Plan", "## Recommended Build Order", "STORYBOOK_COMPONENT_PLAN.md"],
  ["trace_sources.mjs", "# Storybook Source Trace", "## Source Index", "STORYBOOK_SOURCE_TRACE.md"],
]) {
  test(`${script} prints a summary only when it writes the report`, (t) => {
    const root = packageRoot(t);
    const report = path.join(root, "design-system", file);

    const printed = run(script, root);
    assert.ok(printed.startsWith(title) && printed.includes(table));
    assert.ok(!fs.existsSync(report));
    assert.doesNotThrow(() => JSON.parse(run(script, root, "--json", "--write")));

    const summary = run(script, root, "--write");
    assert.ok(!summary.includes(table) && !summary.includes("|"));
    assert.match(summary, new RegExp(`Wrote design-system/${file}`));
    assert.match(summary, /\nNext: /);
    assert.ok(read(report).includes(table));

    const full = run(script, root, "--write", "--full");
    assert.equal(full, read(report));
  });
}

test("the trace summary names sources that did not resolve", (t) => {
  assert.match(run("trace_sources.mjs", packageRoot(t), "--write"), /Missing: .*missing\.png/);
});
