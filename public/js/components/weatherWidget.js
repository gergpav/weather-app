import { fetchPlaceName } from '../api/geocodingApi.js';
import { fetchWeather } from '../api/weatherApi.js';
import { LOCAL_CLOCK_TICK_MS } from '../config.js';
import { buildWeatherIcon } from '../icons.js';
import { cloneTemplate } from '../utils/dom.js';
import {
  formatClockFromIso,
  formatCoordinates,
  formatLocalTime,
  formatPercent,
  formatPressure,
  formatSpeed,
  formatTemperature,
  formatTemperatureRange,
  formatWind,
} from '../utils/format.js';
import { getWeatherCondition } from '../weatherConditions.js';
import { TileMap } from './tileMap.js';

const UNKNOWN_PLACE_NAME = 'Место без названия';

// Карточка погоды для одной точки: место, текущая погода, детали и карта.
// Состояния: loading → ready | error (атрибут data-state управляет видимостью блоков в CSS).
export class WeatherWidget {
  constructor(location, { onRemove }) {
    this.location = location;
    this.onRemove = onRemove;
    this.placeName = null;
    this.weather = null;
    this.clockTimerId = null;
    this.isDestroyed = false;
    this.isLoading = false;
    this.element = cloneTemplate('widget-template');
    this.renderStaticParts();
    this.bindEvents();
  }

  renderStaticParts() {
    const { latitude, longitude } = this.location;
    this.setText('.widget-coords', formatCoordinates(latitude, longitude));
    const map = new TileMap(this.location);
    this.query('.widget-map-slot').append(map.element);
  }

  bindEvents() {
    this.element.addEventListener('click', (event) => {
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'remove') {
        this.onRemove(this);
      } else if (action === 'refresh' || action === 'retry') {
        this.load();
      }
    });
  }

  // Загружает погоду и название места параллельно.
  // Без названия места виджет работает, без погоды — показывает ошибку.
  async load() {
    if (this.isLoading) {
      return;
    }
    this.isLoading = true;
    this.setState('loading');
    const results = await Promise.allSettled([
      fetchWeather(this.location),
      this.placeName ? Promise.resolve(this.placeName) : fetchPlaceName(this.location),
    ]);
    this.isLoading = false;
    if (!this.isDestroyed) {
      this.applyResults(results);
    }
  }

  applyResults([weatherResult, placeResult]) {
    this.renderPlace(placeResult.status === 'fulfilled' ? placeResult.value : null);
    if (weatherResult.status === 'rejected') {
      this.showError(weatherResult.reason);
      return;
    }
    this.showWeather(weatherResult.value);
  }

  renderPlace(placeName) {
    this.placeName = placeName;
    this.setText('.widget-place', placeName ?? UNKNOWN_PLACE_NAME);
  }

  showWeather(weather) {
    this.weather = weather;
    this.renderCurrentConditions(weather);
    this.renderDetails(weather);
    this.setText('.widget-updated', `Данные на ${formatClockFromIso(weather.observedAt)} по местному времени`);
    this.setState('ready');
    this.startClock();
  }

  renderCurrentConditions(weather) {
    const condition = getWeatherCondition(weather.weatherCode);
    this.element.dataset.weather = condition.kind;
    this.element.dataset.daytime = weather.isDay ? 'day' : 'night';
    this.query('.widget-icon').innerHTML = buildWeatherIcon(condition.kind, weather.isDay, condition.description);
    this.setText('.widget-temperature', formatTemperature(weather.temperature));
    this.setText('.widget-condition', condition.description);
    this.setText('.widget-feels', `Ощущается как ${formatTemperature(weather.feelsLike)}`);
  }

  renderDetails(weather) {
    const details = {
      wind: formatWind(weather.windSpeed, weather.windDirection),
      gusts: formatSpeed(weather.windGusts),
      humidity: formatPercent(weather.humidity),
      pressure: formatPressure(weather.pressureHpa),
      cloudCover: formatPercent(weather.cloudCover),
      sunrise: formatClockFromIso(weather.sunrise),
      sunset: formatClockFromIso(weather.sunset),
      dayRange: formatTemperatureRange(weather.temperatureMax, weather.temperatureMin),
    };
    Object.entries(details).forEach(([field, value]) => this.setText(`[data-field="${field}"]`, value));
    this.updateLocalTime();
  }

  showError(error) {
    this.setText('.widget-error-text', error?.message ?? 'Не удалось загрузить погоду.');
    this.setState('error');
  }

  startClock() {
    this.stopClock();
    this.clockTimerId = setInterval(() => this.updateLocalTime(), LOCAL_CLOCK_TICK_MS);
  }

  stopClock() {
    clearInterval(this.clockTimerId);
    this.clockTimerId = null;
  }

  updateLocalTime() {
    this.setText('[data-field="localTime"]', formatLocalTime(this.weather?.utcOffsetSeconds));
  }

  highlight() {
    this.element.classList.remove('is-highlighted');
    void this.element.offsetWidth; // перезапуск CSS-анимации
    this.element.classList.add('is-highlighted');
    this.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  destroy() {
    this.isDestroyed = true;
    this.stopClock();
    this.element.remove();
  }

  setState(state) {
    this.element.dataset.state = state;
    this.element.setAttribute('aria-busy', String(state === 'loading'));
  }

  setText(selector, text) {
    this.query(selector).textContent = text;
  }

  query(selector) {
    return this.element.querySelector(selector);
  }
}
