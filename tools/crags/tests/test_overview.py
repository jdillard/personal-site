import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import overview  # noqa: E402
from crags import slug  # noqa: E402


def period(start, daytime, temp, chance, forecast):
    return {'startTime': start, 'isDaytime': daytime, 'temperature': temp,
            'probabilityOfPrecipitation': {'value': chance}, 'shortForecast': forecast}


def test_glance_days_drops_leading_night_and_uses_local_date():
    weekly = {'periods': [
        period('2026-12-12T18:00:00-08:00', False, 30, 90, 'Snow'),
        period('2026-12-13T06:00:00-08:00', True, 40, 10, 'Sunny'),
        period('2026-12-13T18:00:00-08:00', False, 28, None, 'Clear'),
        period('2026-12-14T06:00:00-08:00', True, 42, 30, 'Showers'),
    ]}
    days = overview.glance_days(weekly)
    assert [(d['date'], d['name'], d['high'], d['low'], d['chance']) for d in days] == [
        ('2026-12-13', 'Sun', 40, 28, 10),
        ('2026-12-14', 'Mon', 42, None, 30),
    ]
    assert days[0]['summary'] == 'Sunny, then clear'


def test_render_escapes_and_blanks_missing_days():
    day = {'date': '2026-12-13', 'name': 'Sun', 'high': 40, 'low': None, 'chance': 60, 'summary': 'Rain & "wind"'}
    html = overview.render([
        {'name': 'A & B', 'page': '/crags/a.html', 'days': [day]},
        {'name': 'C', 'page': None, 'days': None},
    ])
    assert 'A &amp; B</a>' in html
    assert 'Rain &amp; &quot;wind&quot;' in html
    assert 'tw-bg-[#ffbdb2]' in html
    assert 'Forecast not available' in html


def test_slug():
    assert slug("Reimer's Ranch") == 'reimers-ranch'
    assert slug('Austin, Texas') == 'austin-texas'
