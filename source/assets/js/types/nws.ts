// The parts of api.weather.gov responses the crag pages use.

/** A value with units, e.g. {value: 2.5, unitCode: "wmoUnit:mm"}; value is null when not reported. */
export interface Quantity {
  value: number | null;
  unitCode?: string;
}

/** One period of a daily (12-hour) or hourly forecast. */
export interface ForecastPeriod {
  /** "Wednesday", "Wednesday Night", "Tonight"...; "" for hourly periods */
  name: string;
  startTime: string;
  endTime: string;
  temperature: number;
  /** daily periods only */
  isDaytime?: boolean;
  /** percent; value is null when not given */
  probabilityOfPrecipitation?: Quantity;
  /** e.g. https://api.weather.gov/icons/land/day/rain,40/snow,60?size=medium */
  icon: string;
  shortForecast: string;
}

/** /gridpoints/{office}/forecast, as the crag pages embed it (var weekly_*). */
export interface DailyForecast {
  updateTime?: string;
  generatedAt?: string;
  updated?: string;
  periods: ForecastPeriod[];
}

/** /gridpoints/{office}/forecast/hourly, as the crag pages embed it (var hourly_*). */
export interface HourlyForecast {
  /** the forecast grid cell; coordinates[0][0] is [longitude, latitude] */
  geometry: { coordinates: number[][][] };
  properties: { periods: ForecastPeriod[] };
}

/** One feature of /stations/{id}/observations. */
export interface Observation {
  /** [longitude, latitude] */
  geometry: { coordinates: number[] };
  properties: {
    timestamp: string;
    /** METAR text; only airport stations send it */
    rawMessage?: string;
    temperature?: Quantity;
    heatIndex?: Quantity;
    windChill?: Quantity;
    windSpeed?: Quantity;
    windDirection?: Quantity;
    relativeHumidity?: Quantity;
    /** running total since the last routine report */
    precipitationLastHour?: Quantity;
  };
}
