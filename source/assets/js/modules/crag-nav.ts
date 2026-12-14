/**
 * Navigation shared by the crag and metro weather pages: the state/metro picker and the
 * "Known Issues" toggle.
 */
import { getJSON } from './utils/http.ts';
import { html } from './utils/html.ts';
import { byId } from './utils/dom.ts';

declare global {
  /** state -> its metros, "|"-separated; set by an inline script on the crag pages */
  var states: Record<string, string>;
}

export function slugify(text: string): string {
  return text.toString().toLowerCase().trim()
    .replace(/&/g, '-and-')      // Replace & with 'and'
    .replace(/[\s\W-]+/g, '-')   // Replace spaces, non-word characters and dashes with a single dash (-)
    .replace(/-$/, '');          // Remove last floating dash if exists
}

function getIssues(): void {
  getJSON<{ html_url: string; title: string }[]>('https://api.github.com/repos/jdillard/personal-site/issues', { params: { labels: 'crags', state: 'open' } })
    .then(function (data) {
      const issues = html`${data.map(issue => html`<div class="tw-my-2"><a class="tw-no-underline tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${issue.html_url}">${issue.title}</a></div>`)}`;
      byId("issues").insertAdjacentHTML("beforeend", String(issues));
    })
    .catch(function (error) {
      console.log(error);
  });
}

export function initCragNav(): void {
  const stateSel = document.getElementById("stateSel") as HTMLSelectElement | null;
  const citySel = document.getElementById("citySel") as HTMLSelectElement | null;

  if (stateSel && citySel) {
    // picking a metro goes straight to its page; a state change lists its metros
    // under a "Select metro" placeholder and waits for a pick
    const goToMetro = (city: string, state: string) => {
      window.location.href = '/crags/' + slugify(city) + '-' + slugify(state) + '-weather.html';
    };

    stateSel.onchange = function () {
      citySel.length = 0;
      const placeholder = new Option("Select metro", "", true, true);
      placeholder.disabled = true;
      citySel.add(placeholder);
      states[stateSel.value].split("|").forEach(city => citySel.add(new Option(city, city)));
      citySel.focus();
    }

    citySel.onchange = function () {
      if (citySel.value) goToMetro(citySel.value, stateSel.value);
    }
  }

  document.getElementById("issues-toggle")?.addEventListener("click", function(this: HTMLElement) {
    const issues = byId("issues");
    if (issues.classList.contains('open')) {
      issues.classList.remove('open');
      this.textContent = 'Show Known Issues';
      issues.innerHTML = "";
    } else {
      issues.classList.add('open');
      this.textContent = 'Hide Known Issues';
      getIssues();
    }
  });
}
