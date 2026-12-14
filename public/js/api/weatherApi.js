import { WEATHER_API_URL } from '../config.js';
import { ApiError, fetchJson } from './http.js';

const CURRENT_FIELDS = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'is_day',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
];

const DAILY_FIELDS = ['sunrise', 'sunset', 'temperature_2m_max', 'temperature_2m_min'];

// Текущая погода в точке через Open-Meteo (ключ API не нужен).
export async function fetchWeather({ latitude, longitude }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_FIELDS.join(','),
    daily: DAILY_FIELDS.join(','),
    timezone: 'auto',
    forecast_days: '1',
    wind_speed_unit: 'ms',
  });
  const data = await fetchJson(`${WEATHER_API_URL}?${params}`);
  return normalizeWeather(data);
}

// Переводит ответ API в плоский объект с понятными именами полей.
function normalizeWeather(data) {
  if (!data?.current || !data?.daily) {
    throw new ApiError('Сервис погоды вернул неполные данные.');
  }
  const { current, daily } = data;
  return {
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    isDay: current.is_day === 1,
    weatherCode: current.weather_code,
    cloudCover: current.cloud_cover,
    pressureHpa: current.pressure_msl,
    windSpeed: current.wind_speed_10m,
    windDirection: current.wind_direction_10m,
    windGusts: current.wind_gusts_10m,
    observedAt: current.time,
    utcOffsetSeconds: data.utc_offset_seconds,
    sunrise: daily.sunrise?.[0] ?? null,
    sunset: daily.sunset?.[0] ?? null,
    temperatureMax: daily.temperature_2m_max?.[0] ?? null,
    temperatureMin: daily.temperature_2m_min?.[0] ?? null,
  };
}
