// The swap-only 3D project the scene swap and resize tests share: a story that
// places sheep in three ways (an array entry, a JSX attribute, an object
// literal), a file the story does not import, and the dev server's module graph.
import fs from "node:fs";
import path from "node:path";

import { addon, tempDir, testProject, writeFiles } from "./helpers.mjs";

const { resolveConfig } = await addon("server/config.mjs");
const { loadTypeScript } = await addon("server/scene-swap.mjs");

export const MANIFEST = {
  sheep: { file: "sheep.glb", size: [0.681, 1, 0.779] },
  star: { file: "star.glb", size: [1, 0.266, 0.955] },
  tree: { file: "tree.glb", size: [1, 1, 2] },
  pine: { file: "pine.glb" },
};

export const VILLAGE_TSX = `import { places } from "./places";
import { Thing } from "./Thing";

type Kind = "sheep" | "star";
const LABELS = { "sheep": "a sheep" };
export const PARADE: [string, number][] = [['tree', 1.05], ['sheep', 0.95], ["star", 0.85]];

export function Village({ kind }: { kind: Kind }) {
  if (kind === "sheep") return null;
  const lookup = LABELS["sheep"];
  return (
    <group>
      <Thing name="sheep" scale={1.5} />
      {/* a sheep in a comment */}
      {places.map((p) => <Thing key={p.id} name={p.name} scale={p.scale} />)}
    </group>
  );
}
`;

export const PLACES_TS = `export const places = [
  { id: 1, name: "tree", scale: 2 },
  { id: 2, name: "sheep", scale: 0.8 },
];
`;

export const SWAP = { files: ["src/**/*.{ts,tsx}"], preview: "previews/{object}.png", size: { key: "size", width: 0, height: 2 } };

/** A swap-only 3D project: a story that places sheep in three ways, and a file the story does not import. */
export function swapProject({ swap = {}, agent = { enabled: true }, typescript = true } = {}) {
  const ws = tempDir("code-layer-scene-swap-");
  const project = path.join(ws, "sb");
  writeFiles(project, {
    "package.json": JSON.stringify({ name: "scene-swap-fixture" }),
    ".storybook/main.ts": "export default { framework: { name: '@storybook/react-vite', options: {} }, addons: [] };\n",
    "models/manifest.json": `${JSON.stringify(MANIFEST, null, 2)}\n`,
    "previews/sheep.png": Buffer.from("PNG sheep"),
    "previews/star.png": Buffer.from("PNG star"),
    "src/Village.stories.tsx": 'import { Village } from "./Village";\nexport default { component: Village };\nexport const Default = {};\n',
    "src/Village.tsx": VILLAGE_TSX,
    "src/places.ts": PLACES_TS,
    "src/Thing.tsx": "export function Thing(props: { name: string; scale?: number }) {\n  return null;\n}\n",
    "src/Other.tsx": "export const lost = ['sheep', 1];\n",
  });
  if (typescript) {
    fs.mkdirSync(path.join(project, "node_modules"), { recursive: true });
    fs.symlinkSync(fs.realpathSync(path.join(testProject(), "node_modules", "typescript")), path.join(project, "node_modules", "typescript"), "dir");
  }
  const binding = {
    schemaVersion: 1,
    projectId: "scene-swap-fixture",
    workspaceRoot: ".",
    stateDir: "../.code-layer/scene-swap-fixture",
    agent,
    scene: { components: { source: "models/manifest.json" }, units: "m", swap: { ...SWAP, ...swap } },
  };
  const configFile = path.join(project, ".storybook/code-layer/code-layer.config.json");
  writeFiles(project, { ".storybook/code-layer/code-layer.config.json": JSON.stringify(binding, null, 2) });
  const config = resolveConfig(binding, { projectRoot: project, configFile });
  fs.mkdirSync(config.stateDir, { recursive: true });
  const abs = (rel) => path.join(project, rel);
  // The dev server's module graph, as plugin.mjs gives it: the story imports Village, Village imports places and Thing.
  const edges = new Map([
    [abs("src/Village.stories.tsx"), [abs("src/Village.tsx")]],
    [abs("src/Village.tsx"), [abs("src/places.ts"), `${abs("src/Thing.tsx")}?v=1`, path.join(project, "node_modules/react/index.js")]],
    [abs("src/places.ts"), []],
    [abs("src/Thing.tsx"), []],
  ]);
  const graph = { imports: (file) => edges.get(file) ?? null };
  return { ws, project, binding, configFile, config, abs, graph, ts: loadTypeScript(project) };
}
