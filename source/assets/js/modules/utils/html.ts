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

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for use in HTML content or a quoted attribute. */
export function escapeHtml(value: unknown): string {
  return String(value).replace(/[&<>"']/g, char => ESCAPES[char]);
}

/** A string that is already safe HTML. Only html`` and raw() create these. */
export class SafeHtml {
  readonly value: string;

  constructor(value: string) {
    this.value = value;
  }

  toString(): string {
    return this.value;
  }
}

/** Anything html`` accepts in a `${}`: text and numbers are escaped, SafeHtml is inserted as-is. */
export type HtmlValue = SafeHtml | string | number | boolean | null | undefined | readonly HtmlValue[];

/**
 * Mark a string as trusted HTML so html`` inserts it unescaped.
 * Only use this for markup you built yourself, with any outside text already escaped.
 */
export function raw(value: string | null | undefined): SafeHtml {
  return new SafeHtml(value == null ? '' : String(value));
}

function render(value: HtmlValue): string {
  if (value == null || value === false) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(render).join('');
  return escapeHtml(value);
}

/** Tagged template: escapes interpolated values and returns SafeHtml (usable with innerHTML). */
export function html(strings: TemplateStringsArray, ...values: HtmlValue[]): SafeHtml {
  let out = strings[0];
  values.forEach((value, i) => {
    out += render(value) + strings[i + 1];
  });
  return new SafeHtml(out);
}
