/**
 * Tiny HTML templating with escaping by default.
 *
 *   html`<a href="${url}">${title}</a>`
 *
 * Every `${value}` is HTML-escaped unless it is itself the result of html`` or raw(),
 * so text from APIs (package descriptions, repo names, issue titles) can't inject markup.
 * Arrays are joined, so `${items.map(item => html`<li>${item}</li>`)}` works.
 * null, undefined and false render as nothing, so `${cond && html`...`}` works.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for use in HTML content or a quoted attribute. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ESCAPES[char]);
}

/** A string that is already safe HTML. Only html`` and raw() create these. */
class SafeHtml {
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }
}

/**
 * Mark a string as trusted HTML so html`` inserts it unescaped.
 * Only use this for markup you built yourself, with any outside text already escaped.
 */
export function raw(value) {
  return new SafeHtml(value == null ? '' : String(value));
}

function render(value) {
  if (value == null || value === false) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(render).join('');
  return escapeHtml(value);
}

/** Tagged template: escapes interpolated values and returns SafeHtml (usable with innerHTML). */
export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((value, i) => {
    out += render(value) + strings[i + 1];
  });
  return new SafeHtml(out);
}
