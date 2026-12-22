// Token chains as the page actually resolves them: for each link, which rule
// wins on the scope element (:root unless the binding sets tokens.scope),
// compared with where the index says the token lives. A theme rule that wins
// marks the link "overridden".
import type { ChainLink, IndexJson, TokenItem } from "../shared/protocol";
import { normalizeValue } from "../shared/value-refs.mjs";
import { candidatesFor, type SheetEntry } from "./cascade";

export type EffectiveDecl = { entry: SheetEntry | null; selector: string; value: string };

/** Marks a value that comes from an element's style attribute (translated where it is shown). */
export const STYLE_ATTRIBUTE = "style-attribute";

/**
 * The element a token of the scope is declared on for `element`: <html> for
 * `:root`, otherwise the nearest ancestor-or-self matching the scope (since
 * 1.13.0), or null when the element is outside every scope element.
 */
export function scopeElementOf(element: Element, scope: string): Element | null {
  return scope === ":root" ? document.documentElement : element.closest(scope);
}

export class TokenResolver {
  // Per trace (see beginTrace): the page may change classes between selections.
  private candidates = new WeakMap<Element, ReturnType<typeof candidatesFor>>();
  private found = new WeakMap<Element, Map<string, { decl: EffectiveDecl; node: Element } | null>>();
  private readonly scope: string;

  constructor(
    private readonly index: IndexJson,
    readonly tokens: Map<string, TokenItem>,
    private readonly entries: SheetEntry[],
  ) {
    this.scope = index.tokens.scope ?? ":root";
  }

  /** Forget what the page looked like at the previous selection. */
  beginTrace(): void {
    this.candidates = new WeakMap();
    this.found = new WeakMap();
  }

  effectiveOn(element: Element, name: string): EffectiveDecl | null {
    const inline = (element as HTMLElement).style?.getPropertyValue?.(name);
    if (inline) return { entry: null, selector: STYLE_ATTRIBUTE, value: inline.trim() };
    let candidates = this.candidates.get(element);
    if (!candidates) {
      candidates = candidatesFor(element, this.entries);
      this.candidates.set(element, candidates);
    }
    for (let i = candidates.length - 1; i >= 0; i -= 1) {
      const value = candidates[i].flat.rule.style.getPropertyValue(name);
      if (value !== "") return { entry: candidates[i].entry, selector: candidates[i].flat.rule.selectorText, value: value.trim() };
    }
    return null;
  }

  /** The declaration that sets `name` at `start` or the nearest ancestor that declares it, and where. */
  private effectiveFrom(start: Element, name: string): { decl: EffectiveDecl; node: Element } | null {
    let byName = this.found.get(start);
    if (!byName) {
      byName = new Map();
      this.found.set(start, byName);
    }
    if (!byName.has(name)) {
      let hit: { decl: EffectiveDecl; node: Element } | null = null;
      for (let node: Element | null = start; node && !hit; node = node.parentElement) {
        const decl = this.effectiveOn(node, name);
        if (decl) hit = { decl, node };
      }
      byName.set(name, hit);
    }
    return byName.get(name) ?? null;
  }

  scopeElementOf(element: Element): Element | null {
    return scopeElementOf(element, this.scope);
  }

  /** A component or ancestor below the scope element (<html> for :root) re-declares the custom property. */
  scopedOverride(element: Element, name: string): EffectiveDecl | null {
    const stop = this.scopeElementOf(element) ?? document.documentElement;
    for (let node: Element | null = element; node && node !== stop && node !== document.documentElement; node = node.parentElement) {
      const found = this.effectiveOn(node, name);
      if (found) return found;
    }
    return null;
  }

  /** The chain of `name` as the page resolves it for `element`: read on its scope element. */
  chain(name: string, element: Element): ChainLink[] {
    const links: ChainLink[] = [];
    const first = this.tokens.get(name);
    const names = [name, ...(first?.chain ?? [])];
    const scopeElement = this.scopeElementOf(element);
    const at = scopeElement ?? document.documentElement;
    const live = getComputedStyle(at);
    for (const linkName of names) {
      const token = this.tokens.get(linkName);
      if (!token) {
        links.push({ name: linkName, tier: null, file: null, line: null, value: null, status: "not-a-token", overriddenBy: null });
        break;
      }
      // A design token is declared on the scope element itself; a read-only source may declare on :root or the scope.
      const hit = token.source === "tier" && !scopeElement ? null : this.effectiveFrom(at, linkName);
      const effective = hit?.decl ?? null;
      let status: ChainLink["status"] = "ok";
      let overriddenBy: ChainLink["overriddenBy"] = null;
      if (token.rootless || !effective) {
        status = "undefined";
      } else {
        const devId = effective.entry?.devId ?? "";
        const selector = normalizeValue(effective.selector);
        const expected =
          token.source === "tier"
            ? devId === this.index.tokens.entry.devId && selector === this.scope && hit!.node === scopeElement
            : devId.endsWith(`/${token.file}`) && (selector === ":root" || selector === this.scope);
        if (!expected) {
          status = "overridden";
          const known = token.shadowedBy.find((s) => s.selector === selector);
          overriddenBy = known
            ? { file: known.file, line: known.line, selector: known.selector }
            : { file: effective.entry?.label ?? STYLE_ATTRIBUTE, line: null, selector: effective.selector };
        }
      }
      links.push({
        name: linkName,
        tier: token.tier,
        file: token.file,
        line: token.line,
        value: live.getPropertyValue(linkName).trim() || null,
        status,
        overriddenBy,
      });
      if (status === "undefined") break;
    }
    return links;
  }

  /** Live values of every indexed token at `element`'s scope element, for picker swatches. */
  liveValues(element: Element | null = null): Record<string, string> {
    const live = getComputedStyle((element && this.scopeElementOf(element)) ?? document.documentElement);
    const out: Record<string, string> = {};
    for (const name of this.tokens.keys()) out[name] = live.getPropertyValue(name).trim();
    return out;
  }
}
