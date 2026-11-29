require 'csv'
require 'fileutils'
require 'set'
require 'net/http'
require 'uri'
require 'json'
require 'date'

# weekly forecast properties per office, fetched once and shared by every page that needs them
$forecasts = {}

def fetch_forecast(office)
  return $forecasts[office] if $forecasts.key?(office)
  uri = URI.parse('https://api.weather.gov/gridpoints/' + office + '/forecast')
  response = Net::HTTP.get_response uri

  # check if null response
  if response.code == "200"
    $forecasts[office] = JSON.parse(response.body)["properties"]
  else
    #TODO retry if 500 or 503? try a different office?
    puts response.code
    puts office
    $forecasts[office] = false
  end

  sleep(0.5)
  $forecasts[office]
end

# icon names that weather.js treats as precipitation (see iconToSVG)
PRECIP_ICONS = %w[rain rain_showers rain_fzra rain_snow sleet tsra tsra_hi tsra_sct snow snow_fzra]

# [{date:, precip:}] for the first 7 forecast days, a day being its daytime and night periods
def forecast_week(office)
  forecast = fetch_forecast(office)
  return [] unless forecast && forecast["periods"]

  # like weather.js, skip a leading night-only period (e.g. "Tonight") so the week starts on the next full day
  periods = forecast["periods"]
  periods = periods.drop(1) unless periods.first && periods.first["isDaytime"]

  days = {}
  periods.each do |period|
    date = period["startTime"][0, 10]
    icons = URI.parse(period["icon"]).path.split("/").drop(4).map { |i| i.split(",")[0] }
    days[date] = (days[date] || false) || icons.any? { |i| PRECIP_ICONS.include?(i) }
  end
  days.first(7).map { |date, precip| { date: Date.parse(date), precip: precip } }
end

# thin 7-segment strip under a crag name, green for dry days and yellow for precipitation
def week_strip(office)
  week = forecast_week(office)
  return '' if week.empty?

  segments = week.map do |day|
    label = day[:date].strftime('%a') + (day[:precip] ? ': precipitation' : ': dry')
    '<span class="' + (day[:precip] ? 'tw-bg-yellow' : 'tw-bg-green') + '" title="' + label + '"></span>'
  end
  summary = week.map { |day| day[:date].strftime('%a') + ' ' + (day[:precip] ? 'precipitation' : 'dry') }.join(', ')
  '<span class="crag-week" role="img" aria-label="7-day forecast: ' + summary + '">' + segments.join + '</span>'
end

def create_crag_page(crags)
  # determine unique metros
  metros = Set[]
  states = Set[]
  state_locals = Hash.new

  #TODO needs to loop through each metros cell
  crags.each do |crag|
    crag[:metros].split("|").each do |metro|
      metros.add(metro)
    end
    states.add(crag[:state])
    end

  # determine the locales in each state
  states.each do |state|
    state_locals[state] = Set[]
  end

  #TODO combine into original crag loop?
  offices = Hash.new
  crags.each do |crag|
    state_locals[crag[:state]].add(crag[:name])
    offices[crag[:name]] = crag[:office]
  end

  File.open("source/crags.html","w") do |f|
    f << "---\n"
    f << "### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n"
    f << "layout: page\n"
    f << "wide: true\n"
    f << "title: Climbing Weather\n"
    f << "description: Real-time, precipitation-focused reports of current, past, and forecasted climbing weather for local climbing crags\n"
    f << "---\n\n"
    f << '<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8" style="text-align: justify;">'+"\n"
    f << '<strong>"Is it dry?"</strong>, an oft-repeated, age-old question. Here are real-time,'+"\n"
    f << 'precipitation-focused reports of current, past, and future climbing weather for crags located in the United States, sourced'+"\n"
    f << 'from <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" target="_blank" href="https://www.weather.gov/documentation/services-web-api">weather.gov</a>.'+"\n"
    f << "</section>\n\n"
    f << '<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-4" style="text-align: justify;">'+"\n"
    f << '<h2 class="tw-border-0 tw-border-b tw-border-solid tw-border-moon-gray">Crags by Nearest Metro</h2>'+"\n"
    f << '<ul class="tw-list-none tw-pl-4 tw-text-sm tw-mt-2">'+"\n"
    metros.each do |metro|
      metro_slug = metro.gsub(',', '').gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
      f << '<li><a class="tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="/crags/' + metro_slug + '-weather.html">' + metro + "</a></li>\n"
    end
    f << "</ul>\n"
    f << "</section>\n\n"
    # state cards, styled like the /avy region cards
    f << '<section class="avy-regions tw-px-4 tw-mb-8">'+"\n"
    state_locals.each do |state, crags|
      f << '<div class="avy-region avy-layer">'+"\n"
      f << '<h3 class="avy-layer-title">' + state + "</h3>\n"
      f << '<ul class="tw-list-none tw-pl-1 tw-text-base tw-my-1">'+"\n"
      crags.each do |crag|
        crag_slug = crag.gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase + '-' + state.gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
        f << '<li class="tw-py-1"><a class="crag-week-link tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="/crags/' + crag_slug + '-weather.html">' + crag + week_strip(offices[crag]) + "</a></li>\n"
      end
      f << "</ul>\n"
      f << "</div>\n"
    end
    f << "</section>\n\n"
    f << "{% include feedback.html %}\n"
  end
end

def create_forecast(f, office)
  weekly = fetch_forecast(office)

  f << '  var weekly_' + office.gsub('/', '_').gsub(',', '_') + ' = '
  f << (weekly ? weekly.to_json : 'false')
  f << "\n"
end

def create_hourly(f, office)
  uri = URI.parse('https://api.weather.gov/gridpoints/' + office + '/forecast/hourly')
  response = Net::HTTP.get_response uri

  if response.code == "200"
    hourly = JSON.parse(response.body).to_json
  else
    #TODO retry if 500 or 503? try a different office?
    puts response.code
    puts office
    hourly = false
  end

  f << '  var hourly_' + office.gsub('/', '_').gsub(',', '_') + ' = '
  f << hourly
  f << "\n"

  sleep(0.5)
end

def crags_config(f, crags)
  f << '  var crags_config = '
  f << "[\n"
  crags.each do |crag|
    f << "  {\n"
    f << '    "name": "' + crag[:name] + '",'+"\n"
    f << '    "note": "' + crag[:note] + '",'+"\n"
    f << '    "mountainProject": "' + crag[:url] + '",'+"\n"
    f << '    "station": "' + crag[:station] + '",'+"\n"
    f << '    "office": "' + crag[:office] + '",'+"\n"
    f << '    "coordinates": ['+"\n"
    f << "      " + crag[:lat] + ",\n"
    f << "      " + crag[:long] + "\n"
    f << "    ]\n"
    f << "  }"
    if crag != crags.last
      f << ",\n"
    else
      f << "\n"
    end
  end
  f << "]"
end

def create_crags(crags)
  # determine unique metros
  metros = Set[]
  local_crags = Hash.new
  states = Hash.new

  #TODO needs to loop through each metros cell
  crags.each do |crag|
    crag[:metros].split("|").each do |metro|
      metros.add(metro)
    end
  end

  # determine the crags near them
  metros.each do |metro|
    local_crags[metro] = [];
    states[metro.split(", ")[1]] ? states[metro.split(", ")[1]].add(metro.split(",")[0]) : states[metro.split(", ")[1]] = Set[metro.split(", ")[0]]
  end

  crags.each do |crag|
    crag[:metros].split("|").each do |metro|
      local_crags[metro].push({ name: crag[:name], state: crag[:state], note: crag[:note], url: crag[:url], station: crag[:station], office: crag[:office], lat: crag[:lat], long: crag[:long] })
    end
  end

  crags.each do |crag|
    slug = crag[:name].gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase + "-" + crag[:state].gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
    File.open("source/_crags/" + slug + "-weather.md","w") do |f|
      f << "---\n"
      f << "### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n"
      f << "layout: page\n"
      f << "title: " + crag[:name] + ", " + crag[:state] + " Climbing Weather - Current, Past, and Forecasted\n"
      f << "title_override: " + crag[:name] + "<br /><small class=\"tw-text-4xl\">Climbing Weather</small>\n"
      f << "description: A lightweight weather report for " + crag[:name] + ', ' + crag[:state] + ". Optimized for slow internet connections.\n"
      # f << "state: Washington\n"
      # f << "type: climbing\n"
      f << "js_includes:\n"
      f << "  - weather.js\n"
      # f << "  - trip.js\n"
      f << "---\n\n"
      f << '<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8" style="text-align: justify;">'+"\n"
      f << '<strong>"Is it dry?"</strong>, an oft-repeated, age-old question. Here are real-time,'+"\n"
      f << 'precipitation-focused reports of current, past, and forecasted climbing weather for ' + crag[:name] + ', ' + crag[:state] + '.'+"\n"
      # f << 'If it is too wet here, check for a dry crag near'
      # local_crags.each do |metro, crags|
      #   if metro == crag[:metros:]
      #     url = metro.gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
      #     f << ' <a class="tw-whitespace-nowrap tw-no-underline fancy-link tw-relative tw-text-light-red" href="/crags/' + url + '-weather.html">' + metro + '</a>'
      #   end
      # end
      # f << " and keep the stoke high.\n"
      f << "</section>\n\n"
      f << '<p id="settings-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Instructions</p>'+"\n"
      f << '<section id="settings" class="tw-overflow-hidden" style="display:none;">'+"\n"
      f << '    <div class="tw-my-2 tw-px-2 tw-mx-auto">'+"\n"
      f << '        <div class="tw-float-none tw-text-sm tw-text-center tw-py-2">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Show/hide hourly forecasts</strong> by clicking the desired day.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Current and Past conditions</strong> are measured by the nearest weather station. <strong>Forecast conditions</strong> are calculated and polled separately.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Having issues?</strong> Try <a id="clear-cache" class="tw-no-underline tw-relative fancy-link tw-text-light-red hover:tw-text-light-red focus-visible:tw-text-light-red" href="#">clearing the local cache</a>.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">Weather data sourced from <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" target="_blank" href="https://www.weather.gov/documentation/services-web-api">weather.gov</a>.</p>'+"\n"
      f << "        </div>\n"
      f << "    </div>\n"
      f << "</section>\n"
      f << '<section id="weather" data-crag="' + slug + '" class="ns:tw-my-8 tw-my-4 tw-px-2 tw-mx-auto"></section>'+"\n"
      f << '<section id="nearby" class="tw-text-center tw-leading-normal tw-mt-6">'+"\n"
      f << '  <span class="avy-picker">'+"\n"
      f << '  <label for="stateSel">State</label>'+"\n"
      f << '  <select class="avy-select" id="stateSel">'+"\n"
      states.each do |state, cities|
        f << '    <option value="' + state + '"'
        state === crag[:metros].split('|')[0].split(', ')[1] ?  f << ' selected' :  f << ''
        f << '>' + state + '</option>'+"\n"
      end
      f << '  </select>'+"\n"
      f << '  </span>'+"\n"
      f << '  <span class="avy-picker">'+"\n"
      f << '  <label for="citySel">Metro</label>'+"\n"
      f << '  <select class="avy-select" id="citySel">'+"\n"
      states[crag[:metros].split('|')[0].split(', ')[1]].each do |city|
        f << '    <option value="' + city + '"'
        city === crag[:metros].split('|')[0].split(', ')[0] ?  f << ' selected' :  f << ''
        f << '>' + city + '</option>'+"\n"
      end
      f << '  </select>'+"\n"
      f << '  </span>'+"\n"
      f << '  <script>'+"\n"
      f << '    var states = [];'+"\n"
      states.each do |state, cities|
        f << '    states["' + state + '"] = "' +  cities.to_a.join('|') + '"'+"\n"
      end
      f << '  </script>'+"\n"
      f << '</section>'+"\n"
      f << '<section id="nearby" class="tw-text-center tw-leading-normal tw-mt-6">'+"\n"
      local_crags.each do |metro, crags|
        crag[:metros].split("|").each do |metro2|
          if metro == metro2
            crags.each do |crag2|
              if crag2[:name] != crag[:name]
                url = crag2[:name].gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase + "-" + crag2[:state].gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
                f << '<a class="crag-week-link tw-whitespace-nowrap tw-no-underline tw-text-light-red tw-mx-4" href="/crags/' + url + '-weather.html">' + crag2[:name] + week_strip(crag2[:office]) + '</a>'+"\n"
              end
            end
          end
        end
      end
      f << '</section>'+"\n"
      # f << '<section class="tw-mx-auto tw-max-w-3xl tw-bg-white tw-px-2 tw-border-0 tw-border-r tw-border-l tw-border-solid tw-border-near-white">'+"\n"
      # f << '    <hr class="tw-max-w-64 tw-mt-8 tw-mb-4 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      # f << '    <div class="tw-max-w-6-5 tw-mx-auto tw-py-4 tw-px-2">'+"\n"
      # f << '        <div class="tw-font-bold ns:tw-text-2xl ns:tw-text-xl tw-text-base tw-text-black/70">Ways to Get Involved In This Area</div>'+"\n"
      # f << '        <p class="tw-leading-normal tw-text-sm tw-text-black/70">'+"\n"
      # f << '            Here are organizations that need help to make sure the beauty and'+"\n"
      # f << '            abundance is still there the next time you visit. For more information,'+"\n"
      # f << '            see the <a class="tw-no-underline fancy-link tw-relative tw-text-light-red'+"\n"
      # f << '            hover:tw-text-light-red" href="/get-involved"> Get Involved</a> section.'+"\n"
      # f << '        </p>'+"\n"
      # f << '        <div id="resources" data-state="{{ page.state }}" data-type="{{ page.type }}"></div>'+"\n"
      # f << '    </div>'+"\n"
      # f << '</section>'+"\n"
      f << "{% include feedback.html %}\n"
      f << '<p id="issues-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Known Issues</p>'+"\n"
      f << '<section id="issues" class="tw-overflow-hidden tw-text-center tw-text-sm">'+"\n"
      f << "</section>\n\n"
      f << "<script>\n"
      create_forecast(f, crag[:office])
      create_hourly(f, crag[:office])
      crag_array = Array.new
      crags_config(f, crag_array.push(crag.to_h))
      f << "</script>\n"
    end
  end
end

def create_metros(crags)
  # determine unique metros
  metros = Set[]
  local_crags = Hash.new
  states = Hash.new

  #TODO needs to loop through each metros cell
  crags.each do |crag|
    crag[:metros].split("|").each do |metro|
      metros.add(metro)
      states[metro.split(", ")[1]] ? states[metro.split(", ")[1]].add(metro.split(",")[0]) : states[metro.split(", ")[1]] = Set[metro.split(", ")[0]]
    end
  end

  # determine the crags near them
  metros.each do |metro|
    local_crags[metro] = [];
  end

  crags.each do |crag|
    crag[:metros].split("|").each do |metro|
      local_crags[metro].push({ name: crag[:name], note: crag[:note], url: crag[:url], station: crag[:station], office: crag[:office], lat: crag[:lat], long: crag[:long] })
    end
  end

  metros.each do |metro|
    slug = metro.gsub(' ', '-').gsub(/[^\w-]/, '').gsub(/(-){2,}/, '-').downcase
    File.open("source/_crags/" + slug + "-weather.md","w") do |f|
      f << "---\n"
      f << "### THIS FILE IS AUTO-GENERATED - DO NOT EDIT ###\n"
      f << "layout: page\n"
      f << "title: " + metro + " Climbing Weather - Current, Past, and Forecasted\n"
      f << "title_override: " + metro + "<br /><small>Climbing Weather</small>\n"
      f << "description: A lightweight climbing weather report for crags near " + metro + ". Optimized for slow internet connections.\n"
      f << "js_includes:\n"
      f << "  - weather.js\n"
      f << "---\n\n"
      f << '<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-8" style="text-align: justify;">'+"\n"
      f << '<strong>"Is it dry?"</strong>, an oft-repeated, age-old question. Here are real-time,'+"\n"
      f << 'precipitation-focused reports of current, past, and forecasted climbing weather for crags near ' + metro + ', sourced'+"\n"
      f << 'from <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" target="_blank" href="https://www.weather.gov/documentation/services-web-api">weather.gov</a>.'+"\n"
      f << "</section>\n\n"
      f << '<p id="settings-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Settings</p>'+"\n"
      f << '<section id="settings" class="tw-overflow-hidden" style="display:none;">'+"\n"
      f << '    <div class="tw-my-2 tw-px-2 tw-mx-auto">'+"\n"
      f << '        <div id="menu" class="tw-float-none ns:tw-float-left l:tw-w-1/2 tw-w-full tw-py-2 l:tw-pr-8">'+"\n"
      f << '            <div class="tw-text-xs tw-text-center tw-font-bold">Select Defaults:</div>'+"\n"
      f << "        </div>\n"
      f << '        <div class="tw-float-none tw-text-sm tw-text-center ns:tw-float-left l:tw-w-1/2 tw-w-full tw-py-2">'+"\n"
      f << '            <span class="tw-text-xs tw-font-bold">Instructions:</span>'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Show/hide crags</strong> by clicking on their name to the left; green mean shown and gray means hidden.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Show/hide hourly forecasts</strong> by clicking the desired day.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Current and Past conditions</strong> are measured by the nearest weather station. <strong>Forecast conditions</strong> are calculated and polled separately.</p>'+"\n"
      f << '            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Having issues?</strong> Try <a id="clear-cache" class="tw-no-underline tw-relative fancy-link tw-text-light-red hover:tw-text-light-red focus-visible:tw-text-light-red" href="#">clearing the local cache</a>.</p>'+"\n"
      f << "        </div>\n"
      f << "    </div>\n"
      f << '      <hr class="tw-clear-both tw-max-w-64 tw-mb-4 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">'+"\n"
      f << '    <section class="ns:tw-mx-16 tw-mx-2 tw-p-4 tw-border tw-border-solid tw-border-moon-gray tw-rounded tw-bg-near-white">'+"\n"
      f << '      <h3 class="tw-mt-2">Submit a New Area</h3>'+"\n"
      f << '      <form class="tw-text-black/80" name="new-crag" data-netlify="true">'+"\n"
      f << '          <label for="mp-url" class="tw-text-sm tw-font-bold tw-block tw-mb-2">Mountain Project Area URL</label>'+"\n"
      f << '          <input id="metro" name="metro" type="hidden" value="' + metro + '">'+"\n"
      f << '          <input id="mp-url" name="mp-url" class="tw-appearance-none tw-border tw-border-solid tw-border-moon-gray tw-p-2 tw-mb-2 tw-block tw-w-full" placeholder="https://www.mountainproject.com/area/105833381/yosemite-national-park" type="text">'+"\n"
      f << '        <div class="tw-mt-4"><input class="tw-font-bold tw-px-4 tw-py-2 tw-appearance-none tw-border tw-border-solid tw-border-black tw-bg-white tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-cursor-pointer tw-text-sm" type="submit" value="Submit"></div>'+"\n"
      f << '      </form>'+"\n"
      f << '    </section>'+"\n"
      f << "</section>\n"
      f << '<section id="weather" data-metro data-crag="' + slug + '" class="ns:tw-my-8 tw-my-4 tw-px-2 tw-mx-auto"></section>'+"\n"
      f << "<script>\n"
      local_crags[metro].each do |crag|
        create_forecast(f, crag[:office])
        create_hourly(f, crag[:office])
      end
      crag_array = Array.new
      crags_config(f, local_crags[metro])
      f << "</script>\n"
      f << '<section id="nearby" class="tw-text-center tw-leading-normal tw-mt-6">'+"\n"
      f << '  <span class="avy-picker">'+"\n"
      f << '  <label for="stateSel">State</label>'+"\n"
      f << '  <select class="avy-select" id="stateSel">'+"\n"
      states.each do |state, cities|
        f << '    <option value="' + state + '"'
        state === metro.split(', ')[1] ?  f << ' selected' :  f << ''
          f << '>' + state + '</option>'+"\n"
      end
      f << '  </select>'+"\n"
      f << '  </span>'+"\n"
      f << '  <span class="avy-picker">'+"\n"
      f << '  <label for="citySel">Metro</label>'+"\n"
      f << '  <select class="avy-select" id="citySel">'+"\n"
      states[metro.split(', ')[1]].each do |city|
        f << '    <option value="' + city + '"'
        city === metro.split(', ')[0] ?  f << ' selected' :  f << ''
        f << '>' + city + '</option>'+"\n"
      end
      f << '  </select>'+"\n"
      f << '  </span>'+"\n"
      f << '  <script>'+"\n"
      f << '    var states = [];'+"\n"
      states.each do |state, cities|
        f << '    states["' + state + '"] = "' +  cities.to_a.join('|') + '"'+"\n"
      end
      f << '  </script>'+"\n"
      f << '</section>'+"\n"
      f << "{% include feedback.html %}\n"
      f << '<p id="issues-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red tw-text-black/70 tw-cursor-pointer">Show Known Issues</p>'+"\n"
      f << '<section id="issues" class="tw-overflow-hidden tw-text-center tw-text-sm">'+"\n"
      f << "</section>\n\n"
    end
  end
end

crags = CSV.read(File.join(__dir__, "crags.csv"), headers: true, header_converters: :symbol)

# clear the old crags markdown files
Dir.foreach('source/_crags') do |f|
  fn = File.join('source/_crags', f)
  File.delete(fn) if f != '.' && f != '..'
end

create_crag_page(crags)
create_crags(crags)
create_metros(crags)
