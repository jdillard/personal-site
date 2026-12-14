require 'cgi'
require 'date'

# Static HTML for a metro page's week-at-a-glance table: a row per crag, a cell per forecast
# day colored by the chance of precipitation. Rendered at build time so the page needs no JS.
module Overview
  LEGEND = [['Dry', 0], ['Rain possible', 20], ['Rain likely', 50]].freeze

  module_function

  def esc(value)
    CGI.escapeHTML(value.to_s)
  end

  # Softer than the palette's light-green, light-yellow and light-red so a mostly-dry table stays calm
  def chance_class(chance)
    chance >= 50 ? 'tw-bg-[#ffbdb2]' : chance >= 20 ? 'tw-bg-[#fdf3c4]' : 'tw-bg-[#ccf5e4]'
  end

  # A crag's forecast days: a daytime period plus the night after it (a leading night is dropped).
  # NWS start times carry the crag's local offset, so the date and weekday come straight from them.
  def glance_days(weekly)
    periods = weekly['periods']
    periods = periods.drop(1) if periods.first && periods.first['isDaytime'] == false
    periods.each_slice(2).map do |day, night|
      start = DateTime.iso8601(day['startTime'])
      chance = [day, night].compact.map { |p| p.dig('probabilityOfPrecipitation', 'value') || 0 }.max
      {
        date: start.strftime('%F'),
        name: start.strftime('%a'),
        high: day['temperature'],
        low: night && night['temperature'],
        chance: chance,
        summary: night ? "#{day['shortForecast']}, then #{night['shortForecast'].downcase}" : day['shortForecast'],
      }
    end
  end

  # crags: [{ name:, page:, days: [glance day] or nil }]
  def render(crags)
    # Columns are the dates the forecasts cover; crags in other time zones can start a day off,
    # so each crag's days are placed by date and a missing one is left blank.
    names = {}
    crags.each { |c| (c[:days] || []).each { |d| names[d[:date]] = d[:name] } }
    columns = names.keys.sort.first(7)

    out = +''
    out << %(<div class="tw-max-w-3xl tw-mx-auto">\n)
    out << %(<div class="tw-flex tw-justify-center ns:tw-justify-end tw-flex-wrap tw-gap-x-3 tw-gap-y-1 tw-mb-2 tw-text-sm tw-text-mid-gray">\n)
    LEGEND.each do |label, chance|
      out << %(<span class="tw-inline-flex tw-items-center tw-gap-1"><span class="tw-inline-block tw-w-3 tw-h-3 #{chance_class(chance)}"></span>#{label}</span>\n)
    end
    out << %(</div>\n)
    out << %(<div class="tw-flex tw-pb-1 tw-text-sm ns:tw-text-base tw-font-bold tw-text-mid-gray">\n)
    out << %(<div class="tw-hidden ns:tw-block ns:tw-w-1/3"></div>\n<div class="tw-flex tw-flex-1">)
    columns.each do |date|
      out << %(<div class="tw-flex-1 tw-min-w-0 tw-text-center tw-border-0 tw-border-l tw-border-solid tw-border-transparent">#{esc(names[date])}</div>)
    end
    out << %(</div>\n</div>\n)
    crags.each { |crag| out << row(crag, columns) }
    out << %(</div>\n)
  end

  def row(crag, columns)
    name = crag[:page] ?
      %(<a class="tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="#{esc(crag[:page])}">#{esc(crag[:name])}</a>) :
      esc(crag[:name])
    cells = if crag[:days]
      columns.each_with_index.map { |date, i| cell(crag[:days].find { |d| d[:date] == date }, i, columns.length) }.join
    else
      %(<div class="tw-flex-1 tw-text-center tw-py-3 tw-text-gray">Forecast not available</div>)
    end
    %(<div class="tw-flex tw-flex-col ns:tw-flex-row tw-text-sm ns:tw-text-base tw-text-black/70 tw-mt-px tw-group/row">\n) +
      %(<div class="tw-flex tw-items-center ns:tw-w-1/3 tw-px-2 ns:tw-pr-3 tw-transition-colors group-hover/row:tw-bg-near-white tw-py-2 tw-font-sans tw-font-bold tw-text-base tw-leading-snug">#{name}</div>\n) +
      %(<div class="tw-flex tw-flex-1">\n#{cells}</div>\n</div>\n)
  end

  def cell(d, i, count)
    return %(<div class="tw-flex-1 tw-min-w-0 tw-border-0 tw-border-l tw-border-solid tw-border-white tw-bg-near-white"></div>\n) unless d
    low = d[:low].nil? ? '' : ", low #{d[:low]}°F"
    label = "#{d[:name]}: high #{d[:high]}°F#{low}, #{d[:summary]}, #{d[:chance]}% chance of precipitation"
    %(<div tabindex="0" aria-label="#{esc(label)}" class="tw-group tw-relative tw-cursor-default tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-mid-gray tw-transition-[filter] group-hover/row:tw-brightness-95 tw-flex tw-items-center tw-justify-center tw-flex-1 tw-min-w-0 tw-text-center tw-py-2 tw-leading-snug tw-border-0 tw-border-l tw-border-solid tw-border-white #{chance_class(d[:chance])}">) +
      %(<div class="tw-tabular-nums">#{d[:high]}&deg;</div>#{tooltip(d, i, count)}</div>\n)
  end

  # Tooltips sit above the cell; the outer columns anchor them to their edge so they stay on screen.
  def tooltip(d, i, count)
    box, arrow = if i < 2
      ['tw-left-0', 'tw-left-4']
    elsif i >= count - 2
      ['tw-right-0', 'tw-right-4']
    else
      ['tw-left-1/2 -tw-translate-x-1/2', 'tw-left-1/2 -tw-translate-x-1/2']
    end
    low = d[:low].nil? ? '' : %( <span class="tw-font-normal tw-text-white/80">/ #{d[:low]}&deg;F</span>)
    %(<div role="tooltip" class="tw-invisible tw-opacity-0 group-hover:tw-visible group-hover:tw-opacity-100 group-focus:tw-visible group-focus:tw-opacity-100 tw-transition-opacity tw-duration-200 tw-pointer-events-none tw-absolute tw-z-10 tw-bottom-full tw-mb-2 #{box} tw-w-56 tw-p-2 tw-rounded tw-bg-mid-gray tw-text-white tw-text-sm tw-font-normal tw-text-left tw-leading-normal tw-shadow-4">) +
      %(<div class="tw-font-bold">#{esc(d[:name])} &middot; #{d[:high]}&deg;F#{low}</div>) +
      %(<div>#{esc(d[:summary])}</div>) +
      %(<div class="tw-mt-1 tw-text-white/80">#{d[:chance]}% chance of precipitation</div>) +
      %(<div class="tw-absolute tw-top-full #{arrow} tw-border-[5px] tw-border-solid tw-border-transparent tw-border-t-mid-gray"></div></div>)
  end
end
