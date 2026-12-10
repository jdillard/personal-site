// /sphinx/dependencies: build.py draws the graph as static SVG; this traces a package on hover or
// focus: its paths back up to Sphinx and everything it pulls in, with the rest dimmed.
document.querySelectorAll<HTMLElement>(".sphinx-deps").forEach(figure => {
  // nodes and edges are SVG elements; data-node, data-requires, data-from and data-to are set by build.py
  const nodes = [...figure.querySelectorAll<SVGElement>(".sphinx-deps-node")];
  const edges = [...figure.querySelectorAll<SVGElement>(".sphinx-deps-edge")];
  const requires: Record<string, string[]> = Object.fromEntries(nodes.map(n => [n.dataset.node, n.dataset.requires ? n.dataset.requires.split(",") : []]));
  const parents: Record<string, string[]> = {};
  Object.entries(requires).forEach(([slug, deps]) => deps.forEach(d => { (parents[d] ||= []).push(slug); }));

  // every package reachable from `slug` through `next`
  function walk(slug: string, next: Record<string, string[]>): Set<string> {
    const seen = new Set([slug]);
    const stack = [slug];
    let current: string | undefined;
    while ((current = stack.pop()) !== undefined) (next[current] || []).forEach(s => { if (!seen.has(s)) { seen.add(s); stack.push(s); } });
    return seen;
  }

  function trace(slug: string | null): void {
    figure.classList.toggle("is-tracing", slug !== null);
    if (slug === null) {
      [...nodes, ...edges].forEach(el => el.classList.remove("is-on"));
      return;
    }
    const up = walk(slug, parents);
    const down = walk(slug, requires);
    const on = (side: Set<string>, node?: string) => node !== undefined && side.has(node);
    nodes.forEach(n => n.classList.toggle("is-on", on(up, n.dataset.node) || on(down, n.dataset.node)));
    // an edge is on the trace when both ends are on the same side of the package
    edges.forEach(e => {
      const { from, to } = e.dataset;
      e.classList.toggle("is-on", (on(up, from) && on(up, to)) || (on(down, from) && on(down, to)));
    });
  }

  nodes.forEach(n => {
    const slug = n.dataset.node ?? null;
    n.addEventListener("pointerenter", () => trace(slug));
    n.addEventListener("focus", () => trace(slug));
    n.addEventListener("pointerleave", () => trace(null));
    n.addEventListener("blur", () => trace(null));
  });
});
