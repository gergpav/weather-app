// Общие настройки приложения. Все «магические числа» собраны здесь.

export const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
export const REVERSE_GEOCODING_API_URL = 'https://nominatim.openstreetmap.org/reverse';
export const MAP_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const MAP_PAGE_URL = 'https://www.openstreetmap.org/';

export const REQUEST_TIMEOUT_MS = 10_000;
export const LOCAL_CLOCK_TICK_MS = 15_000;
export const GEOLOCATION_TIMEOUT_MS = 10_000;

export const MAX_WIDGETS = 12;
export const STORAGE_KEY = 'weather-app:locations';
export const COORDINATE_PRECISION = 4;

export const MAP_TILE_SIZE = 256;
export const MAP_DEFAULT_ZOOM = 10;
export const MAP_MIN_ZOOM = 2;
export const MAP_MAX_ZOOM = 17;
