import { SaxesParser } from "saxes";
import { drive } from "./xml";

export interface ComponentNode {
  element: string;
  /** For a variant form (⺨), the character it stands for (犬). */
  original?: string;
  position?: string;
  children: ComponentNode[];
}

export interface KanjiVgCharacter {
  literal: string;
  /** Stroke paths in drawing order, in a 109×109 coordinate space. */
  strokes: string[];
  /** Components of the kanji (the root node itself is the kanji). */
  tree: ComponentNode;
}

/**
 * Streams the KanjiVG XML release. Only the base form of each character is kept
 * (ids like `kvg:kanji_0732b`, not variants such as `kvg:kanji_0732b-Kaisho`).
 */
export function parseKanjiVg(chunks: AsyncIterable<string>): AsyncGenerator<KanjiVgCharacter> {
  const parser = new SaxesParser();
  const out: KanjiVgCharacter[] = [];
  let current: {
    literal: string;
    strokes: string[];
    stack: ComponentNode[];
    root?: ComponentNode;
  } | null = null;

  parser.on("opentag", (tag) => {
    const a = tag.attributes as Record<string, string>;
    if (tag.name === "kanji") {
      const m = /^kvg:kanji_([0-9a-f]+)$/.exec(a.id ?? "");
      current = m
        ? {
            literal: String.fromCodePoint(Number.parseInt(m[1] as string, 16)),
            strokes: [],
            stack: [],
          }
        : null;
      return;
    }
    if (!current) return;
    if (tag.name === "g") {
      const node: ComponentNode = { element: a["kvg:element"] ?? "", children: [] };
      if (a["kvg:original"]) node.original = a["kvg:original"];
      if (a["kvg:position"]) node.position = a["kvg:position"];
      const parent = current.stack.at(-1);
      if (parent) parent.children.push(node);
      else current.root ??= node;
      current.stack.push(node);
    } else if (tag.name === "path" && a.d) {
      current.strokes.push(a.d);
    }
  });
  parser.on("closetag", (tag) => {
    if (!current) return;
    if (tag.name === "g") current.stack.pop();
    else if (tag.name === "kanji") {
      if (current.root)
        out.push({ literal: current.literal, strokes: current.strokes, tree: prune(current.root) });
      current = null;
    }
  });
  return drive(parser, chunks, out);
}

/**
 * KanjiVG also groups strokes without naming a component (no kvg:element);
 * replace such groups by their children so the tree only holds real components.
 */
function prune(node: ComponentNode): ComponentNode {
  const children = node.children.flatMap((c) => {
    const p = prune(c);
    return p.element ? [p] : p.children;
  });
  return { ...node, children };
}

/** Distinct components anywhere below the root, including the originals of variant forms. */
export function flattenComponents(tree: ComponentNode): string[] {
  const found = new Set<string>();
  const visit = (n: ComponentNode) => {
    for (const c of n.children) {
      found.add(c.element);
      if (c.original) found.add(c.original);
      visit(c);
    }
  };
  visit(tree);
  found.delete(tree.element);
  return [...found];
}

/** Standalone stroke-order SVG; each stroke is a separate path, in order, for animation. */
export function strokesToSvg(strokes: string[]): string {
  const paths = strokes.map((d) => `<path d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 109 109" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}
