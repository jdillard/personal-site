"""Generates the climbing weather pages: source/crags.html, a page per crag and a page per metro
in source/_crags. Fetches forecasts from api.weather.gov. Run from the repo root."""

import csv
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import overview  # noqa: E402

CRAGS_DIR = 'source/_crags'
USER_AGENT = 'personal-site crag weather (github.com/jdillard/personal-site)'

# weekly forecast properties per office, fetched once and shared by every page that needs them
forecasts = {}


def http_get(url):
    """(status code as a string, body); weather.gov requires a User-Agent."""
    request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return str(response.status), response.read().decode('utf-8')
    except urllib.error.HTTPError as error:
        return str(error.code), ''
    except urllib.error.URLError as error:
        return str(error.reason), ''


def to_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def slug(text):
    """Spaces to dashes, other non-word characters dropped, repeated dashes collapsed."""
    text = re.sub(r'[^\w-]', '', text.replace(' ', '-'), flags=re.ASCII)
    return re.sub(r'(-){2,}', '-', text).lower()


def office_key(office):
    """"BOU/53,62" -> "BOU_53_62", the suffix of the page's forecast globals."""
    return office.replace('/', '_').replace(',', '_')


def metro_state(metro):
    return metro.split(', ')[1]


def metro_city(metro):
    return metro.split(', ')[0]


def fetch_forecast(office):
    if office in forecasts:
        return forecasts[office]
    code, body = http_get('https://api.weather.gov/gridpoints/' + office + '/forecast')
    if code == '200':
        forecasts[office] = json.loads(body)['properties']
    else:
        # TODO retry if 500 or 503? try a different office?
        print(code)
        print(office)
        forecasts[office] = False
    time.sleep(0.5)
    return forecasts[office]


def create_crag_page(crags):
    metros = {}
    state_locals = {}
    for crag in crags:
        for metro in crag['metros'].split('|'):
            metros[metro] = True
        state_locals.setdefault(crag['state'], {})[crag['name']] = True

    link = 'tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red'
    with open('source/crags.html', 'w', encoding='utf-8', newline='') as f:
        f.write('---\n')
        f.write('### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n')
        f.write('layout: page\n')
        f.write('title: Climbing Weather\n')
        f.write('description: Real-time, precipitation-focused reports of current, past, and forecasted climbing weather for local climbing crags\n')
        f.write('---\n\n')
        f.write('<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8" style="text-align: justify;">\n')
        f.write('<strong>"Is it dry?"</strong>, an oft-repeated, age-old question. Here are real-time,\n')
        f.write('precipitation-focused reports of current, past, and future climbing weather for crags located in the United States, sourced\n')
        f.write('from <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" target="_blank" href="https://www.weather.gov/documentation/services-web-api">weather.gov</a>.\n')
        f.write('</section>\n\n')
        f.write('<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-4" style="text-align: justify;">\n')
        f.write('<h2 class="tw-border-0 tw-border-b tw-border-solid tw-border-moon-gray">Crags by Nearest Metro</h2>\n')
        f.write('<ul class="tw-list-none tw-pl-4 tw-text-sm tw-mt-2">\n')
        for metro in metros:
            f.write(f'<li><a class="{link}" href="/crags/{slug(metro.replace(",", ""))}-weather.html">{metro}</a></li>\n')
        f.write('</ul>\n')
        f.write('<h2 class="tw-border-0 tw-border-b tw-border-solid tw-border-moon-gray">Crag by State</h2>\n')
        for state, names in state_locals.items():
            f.write(f'<h3 class="tw-mb-2">{state}</h3>\n')
            f.write('<ul class="tw-list-none tw-pl-4 tw-text-sm tw-mt-2">\n')
            for name in names:
                f.write(f'<li><a class="{link}" href="/crags/{slug(name)}-{slug(state)}-weather.html">{name}</a></li>\n')
            f.write('</ul>\n')
        f.write('</section>\n\n')


def write_forecast(f, office):
    weekly = fetch_forecast(office)
    f.write('  var weekly_' + office_key(office) + ' = ' + (to_json(weekly) if weekly else 'false') + '\n')


def write_hourly(f, office):
    code, body = http_get('https://api.weather.gov/gridpoints/' + office + '/forecast/hourly')
    if code == '200':
        hourly = to_json(json.loads(body))
    else:
        # TODO retry if 500 or 503? try a different office?
        print(code)
        print(office)
        hourly = 'false'
    f.write('  var hourly_' + office_key(office) + ' = ' + hourly + '\n')
    time.sleep(0.5)


def write_crags_config(f, crags):
    entries = []
    for crag in crags:
        entries.append(
            '  {\n'
            f'    "name": "{crag["name"]}",\n'
            f'    "note": "{crag["note"]}",\n'
            f'    "mountainProject": "{crag["url"]}",\n'
            f'    "station": "{crag["station"]}",\n'
            f'    "office": "{crag["office"]}",\n'
            '    "coordinates": [\n'
            f'      {crag["lat"]},\n'
            f'      {crag["long"]}\n'
            '    ]\n'
            '  }'
        )
    f.write('  var crags_config = [\n' + ',\n'.join(entries) + '\n]')


def metros_by_state(crags):
    """state -> its metros' cities, in first-seen order"""
    states = {}
    for crag in crags:
        for metro in crag['metros'].split('|'):
            states.setdefault(metro_state(metro), {})[metro_city(metro)] = True
    return states


def write_picker(f, states, selected_metro):
    """The state and metro selects, with the states' metros for the script that switches them."""
    f.write('<section id="nearby" class="tw-text-center tw-leading-normal tw-mt-6">\n')
    f.write('  <span class="avy-picker">\n')
    f.write('  <label for="stateSel">State</label>\n')
    f.write('  <select class="avy-select" id="stateSel">\n')
    for state in states:
        selected = ' selected' if state == metro_state(selected_metro) else ''
        f.write(f'    <option value="{state}"{selected}>{state}</option>\n')
    f.write('  </select>\n')
    f.write('  </span>\n')
    f.write('  <span class="avy-picker">\n')
    f.write('  <label for="citySel">Metro</label>\n')
    f.write('  <select class="avy-select" id="citySel">\n')
    for city in states[metro_state(selected_metro)]:
        selected = ' selected' if city == metro_city(selected_metro) else ''
        f.write(f'    <option value="{city}"{selected}>{city}</option>\n')
    f.write('  </select>\n')
    f.write('  </span>\n')
    f.write('  <script>\n')
    f.write('    var states = [];\n')
    for state, cities in states.items():
        f.write(f'    states["{state}"] = "{"|".join(cities)}"\n')
    f.write('  </script>\n')
    f.write('</section>\n')


def write_issues(f):
    f.write('<p id="issues-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Known Issues</p>\n')
    f.write('<section id="issues" class="tw-overflow-hidden tw-text-center tw-text-sm">\n')
    f.write('</section>\n\n')


def local_crags_by_metro(crags):
    local = {}
    for crag in crags:
        for metro in crag['metros'].split('|'):
            local.setdefault(metro, []).append(crag)
    return local


def create_crags(crags):
    states = metros_by_state(crags)
    local_crags = local_crags_by_metro(crags)

    for crag in crags:
        crag_slug = slug(crag['name']) + '-' + slug(crag['state'])
        place = crag['name'] + ', ' + crag['state']
        with open(f'{CRAGS_DIR}/{crag_slug}-weather.md', 'w', encoding='utf-8', newline='') as f:
            f.write('---\n')
            f.write('### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n')
            f.write('layout: page\n')
            f.write(f'title: {place} Climbing Weather - Current, Past, and Forecasted\n')
            f.write('masthead: Climbing Weather\n')
            f.write('masthead_url: /crags\n')
            f.write(f'title_override: {crag["name"]}\n')
            f.write(f'description: A lightweight weather report for {place}. Optimized for slow internet connections.\n')
            f.write('js_includes:\n')
            f.write('  - weather.js\n')
            f.write('---\n\n')
            f.write('<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8" style="text-align: justify;">\n')
            f.write('<strong>"Is it dry?"</strong>, an oft-repeated, age-old question. Here are real-time,\n')
            f.write(f'precipitation-focused reports of current, past, and forecasted climbing weather for {place}.\n')
            f.write('</section>\n\n')
            f.write('<p id="settings-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Instructions</p>\n')
            f.write('<section id="settings" class="tw-overflow-hidden" style="display:none;">\n')
            f.write('    <div class="tw-my-2 tw-px-2 tw-mx-auto">\n')
            f.write('        <div class="tw-float-none tw-text-sm tw-text-center tw-py-2">\n')
            f.write('            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Show/hide hourly forecasts</strong> by clicking the desired day.</p>\n')
            f.write('            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">\n')
            f.write('            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Current and Past conditions</strong> are measured by the nearest weather station. <strong>Forecast conditions</strong> are calculated and polled separately.</p>\n')
            f.write('            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">\n')
            f.write('            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">Weather data sourced from <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" target="_blank" href="https://www.weather.gov/documentation/services-web-api">weather.gov</a>.</p>\n')
            f.write('        </div>\n')
            f.write('    </div>\n')
            f.write('</section>\n')
            f.write(f'<section id="weather" data-crag="{crag_slug}" class="ns:tw-my-8 tw-my-4 tw-px-2 tw-mx-auto"></section>\n')
            write_picker(f, states, crag['metros'].split('|')[0])
            # the other crags near this one's metros
            f.write('<section id="nearby" class="tw-text-center tw-leading-normal tw-mt-6">\n')
            crag_metros = crag['metros'].split('|')
            for metro, nearby in local_crags.items():
                for _ in range(crag_metros.count(metro)):
                    for other in nearby:
                        if other['name'] != crag['name']:
                            url = slug(other['name']) + '-' + slug(other['state'])
                            f.write(f'<a class="tw-whitespace-nowrap tw-no-underline fancy-link tw-relative tw-text-light-red tw-mx-4" href="/crags/{url}-weather.html">{other["name"]}</a>\n')
            f.write('</section>\n')
            write_issues(f)
            f.write('<script>\n')
            write_forecast(f, crag['office'])
            write_hourly(f, crag['office'])
            write_crags_config(f, [crag])
            f.write('</script>\n')


def create_metros(crags):
    states = metros_by_state(crags)
    local_crags = local_crags_by_metro(crags)

    for metro, nearby in local_crags.items():
        with open(f'{CRAGS_DIR}/{slug(metro)}-weather.md', 'w', encoding='utf-8', newline='') as f:
            f.write('---\n')
            f.write('### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n')
            f.write('layout: page\n')
            f.write(f'title: {metro} Climbing Weather - Current, Past, and Forecasted\n')
            f.write('masthead: Climbing Weather\n')
            f.write('masthead_url: /crags\n')
            f.write(f'title_override: {metro}\n')
            f.write(f'description: A lightweight climbing weather report for crags near {metro}. Optimized for slow internet connections.\n')
            f.write('js_includes:\n')
            f.write('  - weatherMetro.js\n')
            f.write('---\n\n')
            f.write('<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8 tw-text-center">\n')
            f.write(f'<strong>"Is it dry?"</strong> The week ahead for crags near {metro}, at a glance. Each day is colored by its\n')
            f.write('chance of rain; pick a crag for past precipitation and hourly forecasts.\n')
            f.write('</section>\n\n')
            # the overview is plain HTML; the hourly forecasts and observations are on the crag pages
            rows = []
            for crag in nearby:
                weekly = fetch_forecast(crag['office'])
                page = f'/crags/{slug(crag["name"])}-{slug(crag["state"])}-weather.html'
                rows.append({'name': crag['name'], 'page': page, 'days': overview.glance_days(weekly) if weekly else None})
            f.write('<section class="ns:tw-my-8 tw-my-4 tw-px-2 tw-mx-auto">\n')
            f.write(overview.render(rows))
            f.write('</section>\n')
            write_picker(f, states, metro)
            write_issues(f)


def main():
    with open(Path(__file__).parent / 'crags.csv', encoding='utf-8', newline='') as f:
        crags = [{k: v or '' for k, v in row.items()} for row in csv.DictReader(f)]

    # clear the old crags markdown files
    for name in os.listdir(CRAGS_DIR):
        os.remove(os.path.join(CRAGS_DIR, name))

    create_crag_page(crags)
    create_crags(crags)
    create_metros(crags)


if __name__ == '__main__':
    main()
