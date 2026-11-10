/** A node of a kanji's component tree (from KanjiVG); the root is the kanji itself. */
export interface ComponentNode {
  element: string;
  /** For a variant form (⺨), the character it stands for (犬). */
  original?: string;
  position?: string;
  children: ComponentNode[];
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
