// /sphinx/dependencies: build.py draws the graph as static SVG; this traces a package on hover or
// focus: its paths back up to Sphinx and everything it pulls in, with the rest dimmed.
document.querySelectorAll(".sphinx-deps").forEach(figure => {
  const nodes = [...figure.querySelectorAll(".sphinx-deps-node")];
  const edges = [...figure.querySelectorAll(".sphinx-deps-edge")];
  const requires = Object.fromEntries(nodes.map(n => [n.dataset.node, n.dataset.requires ? n.dataset.requires.split(",") : []]));
  const parents = {};
  Object.entries(requires).forEach(([slug, deps]) => deps.forEach(d => { (parents[d] ||= []).push(slug); }));

  // every package reachable from `slug` through `next`
  function walk(slug, next) {
    const seen = new Set([slug]);
    const stack = [slug];
    while (stack.length) (next[stack.pop()] || []).forEach(s => { if (!seen.has(s)) { seen.add(s); stack.push(s); } });
    return seen;
  }

  function trace(slug) {
    figure.classList.toggle("is-tracing", slug !== null);
    if (slug === null) {
      [...nodes, ...edges].forEach(el => el.classList.remove("is-on"));
      return;
    }
    const up = walk(slug, parents);
    const down = walk(slug, requires);
    nodes.forEach(n => n.classList.toggle("is-on", up.has(n.dataset.node) || down.has(n.dataset.node)));
    // an edge is on the trace when both ends are on the same side of the package
    edges.forEach(e => {
      const { from, to } = e.dataset;
      e.classList.toggle("is-on", (up.has(from) && up.has(to)) || (down.has(from) && down.has(to)));
    });
  }

  nodes.forEach(n => {
    n.addEventListener("pointerenter", () => trace(n.dataset.node));
    n.addEventListener("focus", () => trace(n.dataset.node));
    n.addEventListener("pointerleave", () => trace(null));
    n.addEventListener("blur", () => trace(null));
  });
});
