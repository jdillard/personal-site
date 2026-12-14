"""Static HTML for a metro page's week-at-a-glance table: a row per crag, a cell per forecast
day colored by the chance of precipitation. Rendered at build time so the page needs no JS."""

from datetime import datetime

LEGEND = [('Dry', 0), ('Rain possible', 20), ('Rain likely', 50)]

_ESCAPES = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}


def esc(value):
    """Escape text for HTML content or a quoted attribute."""
    return ''.join(_ESCAPES.get(c, c) for c in text(value))


def text(value):
    return '' if value is None else str(value)


def chance_class(chance):
    """Softer than the palette's light-green, light-yellow and light-red so a mostly-dry table stays calm."""
    return 'tw-bg-[#ffbdb2]' if chance >= 50 else 'tw-bg-[#fdf3c4]' if chance >= 20 else 'tw-bg-[#ccf5e4]'


def glance_days(weekly):
    """A crag's forecast days: a daytime period plus the night after it (a leading night is dropped).
    NWS start times carry the crag's local offset, so the date and weekday come straight from them."""
    periods = weekly['periods']
    if periods and periods[0].get('isDaytime') is False:
        periods = periods[1:]
    days = []
    for i in range(0, len(periods), 2):
        day = periods[i]
        night = periods[i + 1] if i + 1 < len(periods) else None
        start = datetime.fromisoformat(day['startTime'])
        chance = max(
            ((p.get('probabilityOfPrecipitation') or {}).get('value') or 0)
            for p in (day, night) if p is not None
        )
        days.append({
            'date': start.strftime('%Y-%m-%d'),
            'name': start.strftime('%a'),
            'high': day['temperature'],
            'low': night['temperature'] if night else None,
            'chance': chance,
            'summary': f"{day['shortForecast']}, then {night['shortForecast'].lower()}" if night else day['shortForecast'],
        })
    return days


def render(crags):
    """crags: [{'name', 'page', 'days': [glance day] or None}]"""
    # Columns are the dates the forecasts cover; crags in other time zones can start a day off,
    # so each crag's days are placed by date and a missing one is left blank.
    names = {}
    for c in crags:
        for d in c['days'] or []:
            names[d['date']] = d['name']
    columns = sorted(names)[:7]

    out = '<div class="tw-max-w-3xl tw-mx-auto">\n'
    out += '<div class="tw-flex tw-justify-center ns:tw-justify-end tw-flex-wrap tw-gap-x-3 tw-gap-y-1 tw-mb-2 tw-text-sm tw-text-mid-gray">\n'
    for label, chance in LEGEND:
        out += f'<span class="tw-inline-flex tw-items-center tw-gap-1"><span class="tw-inline-block tw-w-3 tw-h-3 {chance_class(chance)}"></span>{label}</span>\n'
    out += '</div>\n'
    out += '<div class="tw-flex tw-pb-1 tw-text-sm ns:tw-text-base tw-font-bold tw-text-mid-gray">\n'
    out += '<div class="tw-hidden ns:tw-block ns:tw-w-1/3"></div>\n<div class="tw-flex tw-flex-1">'
    for date in columns:
        out += f'<div class="tw-flex-1 tw-min-w-0 tw-text-center tw-border-0 tw-border-l tw-border-solid tw-border-transparent">{esc(names[date])}</div>'
    out += '</div>\n</div>\n'
    for crag in crags:
        out += row(crag, columns)
    out += '</div>\n'
    return out


def row(crag, columns):
    if crag.get('page'):
        name = f'<a class="tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="{esc(crag["page"])}">{esc(crag["name"])}</a>'
    else:
        name = esc(crag['name'])
    if crag['days']:
        by_date = {}
        for d in crag['days']:
            by_date.setdefault(d['date'], d)
        cells = ''.join(cell(by_date.get(date), i, len(columns)) for i, date in enumerate(columns))
    else:
        cells = '<div class="tw-flex-1 tw-text-center tw-py-3 tw-text-gray">Forecast not available</div>'
    return (
        '<div class="tw-flex tw-flex-col ns:tw-flex-row tw-text-sm ns:tw-text-base tw-text-black/70 tw-mt-px tw-group/row">\n'
        f'<div class="tw-flex tw-items-center ns:tw-w-1/3 tw-px-2 ns:tw-pr-3 tw-transition-colors group-hover/row:tw-bg-near-white tw-py-2 tw-font-sans tw-font-bold tw-text-base tw-leading-snug">{name}</div>\n'
        f'<div class="tw-flex tw-flex-1">\n{cells}</div>\n</div>\n'
    )


def cell(d, i, count):
    if d is None:
        return '<div class="tw-flex-1 tw-min-w-0 tw-border-0 tw-border-l tw-border-solid tw-border-white tw-bg-near-white"></div>\n'
    low = '' if d['low'] is None else f", low {d['low']}°F"
    label = f"{d['name']}: high {text(d['high'])}°F{low}, {d['summary']}, {d['chance']}% chance of precipitation"
    return (
        f'<div tabindex="0" aria-label="{esc(label)}" class="tw-group tw-relative tw-cursor-default tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-mid-gray tw-transition-[filter] group-hover/row:tw-brightness-95 tw-flex tw-items-center tw-justify-center tw-flex-1 tw-min-w-0 tw-text-center tw-py-2 tw-leading-snug tw-border-0 tw-border-l tw-border-solid tw-border-white {chance_class(d["chance"])}">'
        f'<div class="tw-tabular-nums">{text(d["high"])}&deg;</div>{tooltip(d, i, count)}</div>\n'
    )


def tooltip(d, i, count):
    """Tooltips sit above the cell; the outer columns anchor them to their edge so they stay on screen."""
    if i < 2:
        box, arrow = 'tw-left-0', 'tw-left-4'
    elif i >= count - 2:
        box, arrow = 'tw-right-0', 'tw-right-4'
    else:
        box = arrow = 'tw-left-1/2 -tw-translate-x-1/2'
    low = '' if d['low'] is None else f' <span class="tw-font-normal tw-text-white/80">/ {d["low"]}&deg;F</span>'
    return (
        f'<div role="tooltip" class="tw-invisible tw-opacity-0 group-hover:tw-visible group-hover:tw-opacity-100 group-focus:tw-visible group-focus:tw-opacity-100 tw-transition-opacity tw-duration-200 tw-pointer-events-none tw-absolute tw-z-10 tw-bottom-full tw-mb-2 {box} tw-w-56 tw-p-2 tw-rounded tw-bg-mid-gray tw-text-white tw-text-sm tw-font-normal tw-text-left tw-leading-normal tw-shadow-4">'
        f'<div class="tw-font-bold">{esc(d["name"])} &middot; {text(d["high"])}&deg;F{low}</div>'
        f'<div>{esc(d["summary"])}</div>'
        f'<div class="tw-mt-1 tw-text-white/80">{d["chance"]}% chance of precipitation</div>'
        f'<div class="tw-absolute tw-top-full {arrow} tw-border-[5px] tw-border-solid tw-border-transparent tw-border-t-mid-gray"></div></div>'
    )
