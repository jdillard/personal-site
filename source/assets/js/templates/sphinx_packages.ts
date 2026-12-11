import { html } from '../modules/utils/html.ts';

/** What a card needs: sphinx.json's short keys plus the display fields sphinx.ts derives. */
export interface PackageCard {
  /** name */
  n: string;
  /** PyPI summary */
  d?: string | null;
  /** score out of 10 */
  sc: number;
  /** official sphinx-doc package */
  o?: boolean;
  /** bundled with Sphinx */
  b?: boolean;
  /** why it's inactive; inactive packages have no page here */
  x?: string;
  typeLabel: string;
  /** SVG path data */
  typeIcon: string;
  href: string;
  catList: { slug: string; name: string }[];
  downloads: string;
  ossf: string;
  released: string;
}

// mirrors tools/sphinx/templates/card.html.j2

const OFFICIAL_BADGE = html`<svg class="sphinx-badge sphinx-official" viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="Official sphinx-doc package"><title>Official sphinx-doc package</title><circle cx="8" cy="8" r="8"/><path d="M4.5 8.3 7 10.7l4.5-5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BUNDLED_BADGE = html`<svg class="sphinx-badge sphinx-bundled" viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="Bundled with Sphinx"><title>Bundled with Sphinx</title><path d="M8 1.5 14 4.5v7L8 14.5 2 11.5v-7Z M2 4.5 8 7.5 14 4.5 M8 7.5v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

// ternaries, not &&: a falsy 0 would otherwise render as "0"

/**
 * One package card. Field names are the short keys from sphinx.json plus fields sphinx.ts derives.
 * x: inactive reason (no page here, links to PyPI), o: official, b: bundled, n: name, d: summary, sc: score
 */
const card = (p: PackageCard) => html`
<li class="sphinx-card${p.x ? ' sphinx-card-inactive' : ''}">
  <div class="sphinx-card-head">
    <h3 class="sphinx-card-title"><svg class="sphinx-type-icon" viewBox="0 0 24 24" width="16" height="16" role="img" aria-label="${p.typeLabel}"><title>${p.typeLabel}</title><path d="${p.typeIcon}"/></svg><a class="sphinx-name" href="${p.href}"${p.x ? html` target="_blank" rel="noopener"` : ''}>${p.n}</a>${p.o ? OFFICIAL_BADGE : ''}${p.b ? BUNDLED_BADGE : ''}</h3>
    ${p.x || p.b ? '' : html`<span class="sphinx-score" title="score out of 10">${p.sc}</span>`}
  </div>
  <p class="sphinx-summary">${p.d || 'No description on PyPI.'}</p>
  <p class="sphinx-chips">
    ${p.x ? html`<span class="sphinx-chip sphinx-chip-inactive">Inactive</span>` : ''}${p.catList.map(c => html`<a class="sphinx-chip sphinx-chip-cat" href="/sphinx/${c.slug}" data-cat="${c.slug}">${c.name}</a>`)}
  </p>
  ${p.x ? html`<p class="sphinx-inactive-note">${p.x} &middot; no page here, links to PyPI</p>` : ''}
  <dl class="sphinx-card-stats">
    <div><dt>Downloads</dt><dd>${p.downloads}<small>/mo</small></dd></div>
    <div title="OpenSSF Scorecard score, out of 10"><dt>OpenSSF</dt><dd>${p.ossf}</dd></div>
    <div><dt>Released</dt><dd>${p.released}</dd></div>
  </dl>
</li>`;

/**
 * Sphinx package explorer results.
 */
export default function sphinxPackages(packages: readonly PackageCard[]) {
  return html`${packages.map(card)}`;
}
