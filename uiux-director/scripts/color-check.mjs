#!/usr/bin/env node
// Color numbers for uiux-director: tonal palettes, contrast, color-vision checks.
// Only Node built-ins. Every ratio, tone, and color-vision result that the skill
// writes into a document comes from this script (references/color-system.md).
//
//   node color-check.mjs palette --primary <hex> [--secondary <hex>] [--tertiary <hex>]
//                                [--neutral <hex>] [--error <hex>] [--extra name=<hex> ...] [--json]
//   node color-check.mjs contrast <fg> <bg> [<fg> <bg> ...] [--json]
//   node color-check.mjs cvd <hex> <hex> [<hex> ...] [--json]
//   node color-check.mjs check <file.css> [...] [--json] [--strict]
//
// Palettes approximate Material Design 3's HCT in CIELAB LCh: a tone is exactly the
// CIELAB L* (as in HCT), so contrast between tones holds; hue and chroma are kept as
// far as the sRGB gamut allows and can differ slightly from Material's tools. When the
// palette must match Material Theme Builder exactly, use it and record that as the
// palette source instead.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

export const TONES = [0, 4, 6, 10, 12, 17, 20, 22, 24, 30, 40, 50, 60, 70, 80, 87, 90, 92, 94, 95, 96, 98, 99, 100];
export const THRESHOLDS = { text: 4.5, large: 3, nonText: 3 };
// Color-vision distance bands (CIEDE2000). Common rules of thumb, not measured here.
export const CVD_BANDS = { clear: 20, weak: 10 };
const DEFAULT_ERROR = "#b3261e";
const APPROXIMATION_NOTE =
  "Tonal palettes approximate Material Design 3 HCT in CIELAB LCh: tone equals L* exactly, hue and chroma may differ slightly from Material Theme Builder.";

// ---------- Conversions ----------

export function parseHex(input) {
  const value = String(input).trim().replace(/^#/, "");
  const full = value.length === 3 ? [...value].map((c) => c + c).join("") : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Not a hex color: ${input}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

export function toHex(rgb) {
  return "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("");
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function linearToXyz([r, g, b]) {
  return [
    0.4124564 * r + 0.3575761 * g + 0.1804375 * b,
    0.2126729 * r + 0.7151522 * g + 0.072175 * b,
    0.0193339 * r + 0.119192 * g + 0.9503041 * b,
  ];
}

function xyzToLinear([x, y, z]) {
  return [
    3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
    -0.969266 * x + 1.8760108 * y + 0.041556 * z,
    0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
  ];
}

const WHITE = [0.95047, 1, 1.08883];
const EPSILON = 216 / 24389;
const KAPPA = 24389 / 27;

function xyzToLab(xyz) {
  const f = (t) => (t > EPSILON ? Math.cbrt(t) : (KAPPA * t + 16) / 116);
  const [fx, fy, fz] = xyz.map((v, i) => f(v / WHITE[i]));
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labToXyz([l, a, b]) {
  const fy = (l + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const xr = fx ** 3 > EPSILON ? fx ** 3 : (116 * fx - 16) / KAPPA;
  const yr = l > KAPPA * EPSILON ? fy ** 3 : l / KAPPA;
  const zr = fz ** 3 > EPSILON ? fz ** 3 : (116 * fz - 16) / KAPPA;
  return [xr * WHITE[0], yr * WHITE[1], zr * WHITE[2]];
}

export function hexToLab(hex) {
  return xyzToLab(linearToXyz(parseHex(hex).map(toLinear)));
}

export function hexToLch(hex) {
  const [l, a, b] = hexToLab(hex);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [l, Math.hypot(a, b), (h + 360) % 360];
}

function lchToLinear(l, c, h) {
  const rad = (h * Math.PI) / 180;
  return xyzToLinear(labToXyz([l, c * Math.cos(rad), c * Math.sin(rad)]));
}

const inGamut = (lin) => lin.every((v) => v >= -1e-7 && v <= 1 + 1e-7);

/** The sRGB color with L* = tone and the given hue, keeping as much of the chroma as fits. */
export function toneColor(hue, chroma, tone) {
  if (tone <= 0) return "#000000";
  if (tone >= 100) return "#ffffff";
  let lin = lchToLinear(tone, chroma, hue);
  if (!inGamut(lin)) {
    let low = 0;
    let high = chroma;
    for (let i = 0; i < 40; i += 1) {
      const mid = (low + high) / 2;
      if (inGamut(lchToLinear(tone, mid, hue))) low = mid;
      else high = mid;
    }
    lin = lchToLinear(tone, low, hue);
  }
  return toHex(lin.map((v) => fromLinear(Math.min(1, Math.max(0, v)))));
}

export function tonalPalette(hue, chroma) {
  return Object.fromEntries(TONES.map((t) => [t, toneColor(hue, chroma, t)]));
}

// ---------- Contrast ----------

export function luminance(hex) {
  const [r, g, b] = parseHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

export function contrastReport(fg, bg) {
  const ratio = contrastRatio(fg, bg);
  return {
    fg,
    bg,
    ratio: Math.round(ratio * 100) / 100,
    text: ratio >= THRESHOLDS.text,
    large: ratio >= THRESHOLDS.large,
    nonText: ratio >= THRESHOLDS.nonText,
  };
}

// ---------- Color vision ----------

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear RGB.
const CVD_MATRICES = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

export function simulateCvd(hex, type) {
  const m = CVD_MATRICES[type];
  if (!m) throw new Error(`Unknown color-vision type: ${type}`);
  const lin = parseHex(hex).map(toLinear);
  const out = m.map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]);
  return toHex(out.map((v) => fromLinear(Math.min(1, Math.max(0, v)))));
}

export function deltaE2000(hexA, hexB) {
  return deltaE2000Lab(hexToLab(hexA), hexToLab(hexB));
}

export function deltaE2000Lab([l1, a1, b1], [l2, a2, b2]) {
  const rad = Math.PI / 180;
  const c1 = Math.hypot(a1, b1);
  const c2 = Math.hypot(a2, b2);
  const cBar = (c1 + c2) / 2;
  const g = 0.5 * (1 - Math.sqrt(cBar ** 7 / (cBar ** 7 + 25 ** 7)));
  const a1p = (1 + g) * a1;
  const a2p = (1 + g) * a2;
  const c1p = Math.hypot(a1p, b1);
  const c2p = Math.hypot(a2p, b2);
  const hue = (b, a) => (b === 0 && a === 0 ? 0 : ((Math.atan2(b, a) / rad) + 360) % 360);
  const h1p = hue(b1, a1p);
  const h2p = hue(b2, a2p);
  const dLp = l2 - l1;
  const dCp = c2p - c1p;
  let dhp = 0;
  if (c1p * c2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(c1p * c2p) * Math.sin((dhp / 2) * rad);
  const lBarP = (l1 + l2) / 2;
  const cBarP = (c1p + c2p) / 2;
  let hBarP = h1p + h2p;
  if (c1p * c2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hBarP = (h1p + h2p) / 2;
    else hBarP = h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2;
  }
  const t =
    1 -
    0.17 * Math.cos((hBarP - 30) * rad) +
    0.24 * Math.cos(2 * hBarP * rad) +
    0.32 * Math.cos((3 * hBarP + 6) * rad) -
    0.2 * Math.cos((4 * hBarP - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hBarP - 275) / 25) ** 2));
  const rc = 2 * Math.sqrt(cBarP ** 7 / (cBarP ** 7 + 25 ** 7));
  const sl = 1 + (0.015 * (lBarP - 50) ** 2) / Math.sqrt(20 + (lBarP - 50) ** 2);
  const sc = 1 + 0.045 * cBarP;
  const sh = 1 + 0.015 * cBarP * t;
  const rt = -Math.sin(2 * dTheta * rad) * rc;
  return Math.sqrt((dLp / sl) ** 2 + (dCp / sc) ** 2 + (dHp / sh) ** 2 + rt * (dCp / sc) * (dHp / sh));
}

const band = (d) => (d >= CVD_BANDS.clear ? "clear" : d >= CVD_BANDS.weak ? "weak" : "not distinct");

export function cvdReport(hexA, hexB) {
  const round = (n) => Math.round(n * 10) / 10;
  const normal = deltaE2000(hexA, hexB);
  const types = {};
  for (const type of Object.keys(CVD_MATRICES)) {
    const a = simulateCvd(hexA, type);
    const b = simulateCvd(hexB, type);
    const d = deltaE2000(a, b);
    types[type] = { a, b, deltaE: round(d), result: band(d) };
  }
  const worst = Object.values(types).reduce((m, v) => Math.min(m, v.deltaE), Infinity);
  return {
    a: hexA,
    b: hexB,
    normal: { deltaE: round(normal), result: band(normal) },
    lightnessDifference: round(Math.abs(hexToLab(hexA)[0] - hexToLab(hexB)[0])),
    ...types,
    result: band(worst),
    needsNonColorCue: band(worst) !== "clear",
  };
}

// ---------- Scheme ----------

const LIGHT = {
  primary: ["primary", 40], "on-primary": ["primary", 100], "primary-container": ["primary", 90], "on-primary-container": ["primary", 10],
  secondary: ["secondary", 40], "on-secondary": ["secondary", 100], "secondary-container": ["secondary", 90], "on-secondary-container": ["secondary", 10],
  tertiary: ["tertiary", 40], "on-tertiary": ["tertiary", 100], "tertiary-container": ["tertiary", 90], "on-tertiary-container": ["tertiary", 10],
  error: ["error", 40], "on-error": ["error", 100], "error-container": ["error", 90], "on-error-container": ["error", 10],
  surface: ["neutral", 98], "on-surface": ["neutral", 10], "surface-variant": ["neutralVariant", 90], "on-surface-variant": ["neutralVariant", 30],
  "surface-dim": ["neutral", 87], "surface-bright": ["neutral", 98],
  "surface-container-lowest": ["neutral", 100], "surface-container-low": ["neutral", 96], "surface-container": ["neutral", 94],
  "surface-container-high": ["neutral", 92], "surface-container-highest": ["neutral", 90],
  outline: ["neutralVariant", 50], "outline-variant": ["neutralVariant", 80],
  "inverse-surface": ["neutral", 20], "inverse-on-surface": ["neutral", 95], "inverse-primary": ["primary", 80],
  scrim: ["neutral", 0], shadow: ["neutral", 0],
};

const DARK = {
  primary: ["primary", 80], "on-primary": ["primary", 20], "primary-container": ["primary", 30], "on-primary-container": ["primary", 90],
  secondary: ["secondary", 80], "on-secondary": ["secondary", 20], "secondary-container": ["secondary", 30], "on-secondary-container": ["secondary", 90],
  tertiary: ["tertiary", 80], "on-tertiary": ["tertiary", 20], "tertiary-container": ["tertiary", 30], "on-tertiary-container": ["tertiary", 90],
  error: ["error", 80], "on-error": ["error", 20], "error-container": ["error", 30], "on-error-container": ["error", 90],
  surface: ["neutral", 6], "on-surface": ["neutral", 90], "surface-variant": ["neutralVariant", 30], "on-surface-variant": ["neutralVariant", 80],
  "surface-dim": ["neutral", 6], "surface-bright": ["neutral", 24],
  "surface-container-lowest": ["neutral", 4], "surface-container-low": ["neutral", 10], "surface-container": ["neutral", 12],
  "surface-container-high": ["neutral", 17], "surface-container-highest": ["neutral", 22],
  outline: ["neutralVariant", 60], "outline-variant": ["neutralVariant", 30],
  "inverse-surface": ["neutral", 90], "inverse-on-surface": ["neutral", 20], "inverse-primary": ["primary", 40],
  scrim: ["neutral", 0], shadow: ["neutral", 0],
};

const ACCENT_PAIRS = ["primary", "secondary", "tertiary", "error"];

function schemePairs(roles, extras) {
  const pairs = [];
  for (const name of [...ACCENT_PAIRS, ...extras]) {
    pairs.push({ fg: `on-${name}`, bg: name, need: "text" });
    pairs.push({ fg: `on-${name}-container`, bg: `${name}-container`, need: "text" });
  }
  for (const bg of ["surface", "surface-container-lowest", "surface-container-low", "surface-container", "surface-container-high", "surface-container-highest"]) {
    pairs.push({ fg: "on-surface", bg, need: "text" });
  }
  pairs.push({ fg: "on-surface-variant", bg: "surface", need: "text" });
  pairs.push({ fg: "on-surface-variant", bg: "surface-container-highest", need: "text" });
  pairs.push({ fg: "inverse-on-surface", bg: "inverse-surface", need: "text" });
  pairs.push({ fg: "primary", bg: "surface", need: "text" });
  for (const name of extras) pairs.push({ fg: name, bg: "surface", need: "text" });
  pairs.push({ fg: "outline", bg: "surface", need: "nonText" });
  return pairs.map((p) => {
    const r = contrastReport(roles[p.fg], roles[p.bg]);
    return { ...p, fgHex: roles[p.fg], bgHex: roles[p.bg], ratio: r.ratio, pass: r.ratio >= THRESHOLDS[p.need] };
  });
}

export function buildScheme({ primary, secondary, tertiary, neutral, error = DEFAULT_ERROR, extras = {} }) {
  if (!primary) throw new Error("palette needs --primary <hex>");
  const [sl, sc, sh] = hexToLch(primary);
  const fromKey = (hex, fallback) => {
    if (!hex) return fallback;
    const [, c, h] = hexToLch(hex);
    return { hue: h, chroma: c, key: hex.toLowerCase() };
  };
  const keys = {
    primary: { hue: sh, chroma: Math.max(sc, 16), key: primary.toLowerCase() },
    secondary: fromKey(secondary, { hue: sh, chroma: 16 }),
    tertiary: fromKey(tertiary, { hue: (sh + 60) % 360, chroma: 24 }),
    neutral: fromKey(neutral, { hue: sh, chroma: 6 }),
    neutralVariant: neutral ? { ...fromKey(neutral), chroma: Math.min(16, fromKey(neutral).chroma * 1.5 + 2) } : { hue: sh, chroma: 8 },
    error: fromKey(error, null),
  };
  for (const [name, hex] of Object.entries(extras)) keys[name] = fromKey(hex, null);
  const palettes = {};
  for (const [name, k] of Object.entries(keys)) {
    palettes[name] = { hue: Math.round(k.hue * 10) / 10, chroma: Math.round(k.chroma * 10) / 10, key: k.key ?? null, tones: tonalPalette(k.hue, k.chroma) };
  }
  const extraNames = Object.keys(extras);
  const themes = {};
  for (const [themeName, map] of [["light", LIGHT], ["dark", DARK]]) {
    const roles = {};
    for (const [role, [palette, tone]] of Object.entries(map)) roles[role] = palettes[palette].tones[tone];
    for (const name of extraNames) {
      const t = themeName === "light" ? [40, 100, 90, 10] : [80, 20, 30, 90];
      roles[name] = palettes[name].tones[t[0]];
      roles[`on-${name}`] = palettes[name].tones[t[1]];
      roles[`${name}-container`] = palettes[name].tones[t[2]];
      roles[`on-${name}-container`] = palettes[name].tones[t[3]];
    }
    themes[themeName] = { roles, contrast: schemePairs(roles, extraNames) };
  }
  const source = {
    hex: primary.toLowerCase(),
    tone: Math.round(sl * 10) / 10,
    chroma: Math.round(sc * 10) / 10,
    hue: Math.round(sh * 10) / 10,
    whiteTextOnIt: contrastReport("#ffffff", primary).ratio,
    againstLightSurface: contrastReport(primary, themes.light.roles.surface).ratio,
  };
  source.usableAsActionColor = source.whiteTextOnIt >= THRESHOLDS.text && source.againstLightSurface >= THRESHOLDS.nonText;
  const cvd = [];
  const meaningful = extraNames.length >= 2 ? extraNames : [];
  for (let i = 0; i < meaningful.length; i += 1) {
    for (let j = i + 1; j < meaningful.length; j += 1) {
      for (const themeName of ["light", "dark"]) {
        const roles = themes[themeName].roles;
        cvd.push({ theme: themeName, pair: [meaningful[i], meaningful[j]], ...cvdReport(roles[meaningful[i]], roles[meaningful[j]]) });
      }
    }
  }
  return { note: APPROXIMATION_NOTE, source, palettes, themes, cvd, thresholds: THRESHOLDS, cvdBands: CVD_BANDS };
}

// ---------- CSS check ----------

const COLOR_FN = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i;

function normalizeColor(value) {
  const v = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return toHex(parseHex(v));
  if (/^#[0-9a-f]{8}$/i.test(v)) return v.slice(7, 9).toLowerCase() === "ff" ? v.slice(0, 7).toLowerCase() : null;
  const m = v.match(COLOR_FN);
  if (m) {
    if (m[4] !== undefined) {
      const alpha = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      if (alpha < 1) return null;
    }
    return toHex([m[1], m[2], m[3]].map((n) => Number(n) / 255));
  }
  return null;
}

export function checkCss(text, file = "<css>") {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = [];
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim().replace(/\s+/g, " ");
    const props = {};
    for (const p of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) props[p[1]] = p[2].trim();
    if (Object.keys(props).length) blocks.push({ selector, props });
  }
  const rootProps = Object.assign({}, ...blocks.filter((b) => /(^|,)\s*(:root|html)\s*($|,)/.test(b.selector)).map((b) => b.props));
  const anyProps = Object.assign({}, ...blocks.map((b) => b.props).reverse());
  const resolve = (name, props, depth = 0) => {
    if (depth > 12) return null;
    const raw = props[name] ?? rootProps[name] ?? anyProps[name];
    if (raw === undefined) return null;
    const varMatch = raw.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/);
    if (varMatch) return resolve(varMatch[1], props, depth + 1) ?? (varMatch[2] ? normalizeColor(varMatch[2]) : null);
    return normalizeColor(raw);
  };
  const results = [];
  const unresolved = [];
  for (const block of blocks) {
    for (const name of Object.keys(block.props)) {
      const m = name.match(/^--md-sys-color-on-([\w-]+)$/);
      if (!m) continue;
      const bgName = `--md-sys-color-${m[1]}`;
      const bgOwn = bgName in block.props;
      if (!bgOwn && !(bgName in rootProps)) continue;
      const fg = resolve(name, block.props);
      const bg = resolve(bgName, block.props);
      if (!fg || !bg) {
        unresolved.push({ file, selector: block.selector, fg: name, bg: bgName });
        continue;
      }
      const r = contrastReport(fg, bg);
      results.push({ file, selector: block.selector, fg: name, bg: bgName, fgHex: fg, bgHex: bg, ratio: r.ratio, need: "text", pass: r.text, bgFromRoot: !bgOwn });
    }
    if ("--md-sys-color-outline" in block.props) {
      const fg = resolve("--md-sys-color-outline", block.props);
      const bg = resolve("--md-sys-color-surface", block.props);
      if (fg && bg) {
        const r = contrastReport(fg, bg);
        results.push({ file, selector: block.selector, fg: "--md-sys-color-outline", bg: "--md-sys-color-surface", fgHex: fg, bgHex: bg, ratio: r.ratio, need: "nonText", pass: r.nonText, bgFromRoot: !("--md-sys-color-surface" in block.props) });
      }
    }
  }
  return { results, unresolved, failures: results.filter((r) => !r.pass) };
}

// ---------- CLI ----------

function printTable(rows) {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length)));
  for (const r of rows) console.log(r.map((c, i) => String(c).padEnd(widths[i])).join("  ").trimEnd());
}

function parseArgs(argv) {
  const flags = { extra: [] };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--json" || a === "--strict") flags[a.slice(2)] = true;
    else if (a.startsWith("--")) {
      const key = a.slice(2);
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) throw new Error(`${a} needs a value`);
      i += 1;
      if (key === "extra") flags.extra.push(value);
      else flags[key] = value;
    } else positional.push(a);
  }
  return { flags, positional };
}

function main(argv) {
  const [command, ...rest] = argv;
  const { flags, positional } = parseArgs(rest);
  if (command === "palette") {
    const extras = {};
    for (const e of flags.extra) {
      const [name, hex] = e.split("=");
      if (!name || !hex || !/^[a-z][\w-]*$/.test(name)) throw new Error(`--extra expects name=<hex>, got ${e}`);
      extras[name] = hex;
    }
    const scheme = buildScheme({ primary: flags.primary, secondary: flags.secondary, tertiary: flags.tertiary, neutral: flags.neutral, error: flags.error, extras });
    if (flags.json) return console.log(JSON.stringify(scheme, null, 2));
    console.log(scheme.note);
    const s = scheme.source;
    console.log(`\nKey color ${s.hex}: tone ${s.tone}, chroma ${s.chroma}, hue ${s.hue}. White text on it ${s.whiteTextOnIt}:1, against the light surface ${s.againstLightSurface}:1 → ${s.usableAsActionColor ? "usable as the action color" : "not usable as the action color as it is; use primary (tone 40) for actions and keep the key color for brand moments"}.`);
    console.log("\nTonal palettes");
    printTable([["palette", ...TONES.map(String)], ...Object.entries(scheme.palettes).map(([n, p]) => [n, ...TONES.map((t) => p.tones[t])])]);
    for (const theme of ["light", "dark"]) {
      console.log(`\n${theme} contrast`);
      printTable([["foreground", "background", "ratio", "needs", "result"], ...scheme.themes[theme].contrast.map((c) => [`${c.fg} ${c.fgHex}`, `${c.bg} ${c.bgHex}`, `${c.ratio}:1`, `${THRESHOLDS[c.need]}:1`, c.pass ? "pass" : "FAIL"])]);
    }
    if (scheme.cvd.length) {
      console.log("\nColor-vision checks (CIEDE2000)");
      printTable([["theme", "pair", "normal", "protanopia", "deuteranopia", "tritanopia", "result"], ...scheme.cvd.map((c) => [c.theme, c.pair.join(" / "), c.normal.deltaE, c.protanopia.deltaE, c.deuteranopia.deltaE, c.tritanopia.deltaE, c.needsNonColorCue ? `${c.result}: add a non-color cue` : c.result])]);
    }
    return;
  }
  if (command === "contrast") {
    if (positional.length < 2 || positional.length % 2) throw new Error("contrast expects <fg> <bg> pairs");
    const rows = [];
    for (let i = 0; i < positional.length; i += 2) rows.push(contrastReport(toHex(parseHex(positional[i])), toHex(parseHex(positional[i + 1]))));
    if (flags.json) return console.log(JSON.stringify({ thresholds: THRESHOLDS, results: rows }, null, 2));
    printTable([["foreground", "background", "ratio", "text 4.5", "large 3", "non-text 3"], ...rows.map((r) => [r.fg, r.bg, `${r.ratio}:1`, r.text ? "pass" : "FAIL", r.large ? "pass" : "FAIL", r.nonText ? "pass" : "FAIL"])]);
    return;
  }
  if (command === "cvd") {
    if (positional.length < 2) throw new Error("cvd expects at least two colors");
    const colors = positional.map((c) => toHex(parseHex(c)));
    const rows = [];
    for (let i = 0; i < colors.length; i += 1) for (let j = i + 1; j < colors.length; j += 1) rows.push(cvdReport(colors[i], colors[j]));
    if (flags.json) return console.log(JSON.stringify({ bands: CVD_BANDS, results: rows }, null, 2));
    console.log(`CIEDE2000 distance: clear ≥ ${CVD_BANDS.clear}, weak ≥ ${CVD_BANDS.weak}, otherwise not distinct.`);
    printTable([["a", "b", "normal", "protanopia", "deuteranopia", "tritanopia", "ΔL*", "result"], ...rows.map((r) => [r.a, r.b, r.normal.deltaE, r.protanopia.deltaE, r.deuteranopia.deltaE, r.tritanopia.deltaE, r.lightnessDifference, r.needsNonColorCue ? `${r.result}: add a non-color cue` : r.result])]);
    return;
  }
  if (command === "check") {
    if (!positional.length) throw new Error("check expects CSS files");
    const all = { results: [], unresolved: [], failures: [] };
    for (const file of positional) {
      const r = checkCss(fs.readFileSync(file, "utf8"), path.relative(process.cwd(), file));
      for (const k of Object.keys(all)) all[k].push(...r[k]);
    }
    if (flags.json) console.log(JSON.stringify({ thresholds: THRESHOLDS, ...all }, null, 2));
    else if (!all.results.length) console.log("No --md-sys-color-on-* pairs found.");
    else {
      printTable([["file", "selector", "foreground", "background", "ratio", "needs", "result"], ...all.results.map((r) => [r.file, r.selector, `${r.fg} ${r.fgHex}`, `${r.bg} ${r.bgHex}${r.bgFromRoot ? " (from :root)" : ""}`, `${r.ratio}:1`, `${THRESHOLDS[r.need]}:1`, r.pass ? "pass" : "FAIL"])]);
      if (all.unresolved.length) console.log(`\n${all.unresolved.length} pair(s) could not be resolved to opaque colors (translucent, color-mix, or undefined).`);
      console.log(`\n${all.failures.length} pair(s) below the minimum.`);
    }
    if (flags.strict && all.failures.length) process.exitCode = 1;
    return;
  }
  console.error("usage: color-check.mjs palette|contrast|cvd|check ... (see the header of this file)");
  process.exitCode = 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
