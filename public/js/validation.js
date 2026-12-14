import { COORDINATE_PRECISION } from './config.js';

const COORDINATE_RULES = {
  latitude: {
    min: -90,
    max: 90,
    emptyMessage: 'Введите широту',
    formatMessage: 'Широта должна быть числом, например 55.7558',
    rangeMessage: 'Широта должна быть в диапазоне от −90 до 90',
  },
  longitude: {
    min: -180,
    max: 180,
    emptyMessage: 'Введите долготу',
    formatMessage: 'Долгота должна быть числом, например 37.6173',
    rangeMessage: 'Долгота должна быть в диапазоне от −180 до 180',
  },
};

// Целая часть до трёх цифр, дробная — по желанию.
const DECIMAL_PATTERN = /^[-+]?\d{1,3}(\.\d{1,15})?$/;

// «55.75, 37.61», «55,75 37,61», «55.75; 37.61» — пара координат одной строкой.
const COORDINATE_PAIR_PATTERN = /^\s*([-+−]?\d+(?:[.,]\d+)?)\s*[,;\s]\s*([-+−]?\d+(?:[.,]\d+)?)\s*$/;

// Проверяет обе координаты. Возвращает готовые числа и сообщения об ошибках по полям.
export function validateCoordinates({ latitude, longitude }) {
  const latitudeResult = parseCoordinate(latitude, 'latitude');
  const longitudeResult = parseCoordinate(longitude, 'longitude');
  return {
    isValid: !latitudeResult.error && !longitudeResult.error,
    values: { latitude: latitudeResult.value, longitude: longitudeResult.value },
    errors: { latitude: latitudeResult.error, longitude: longitudeResult.error },
  };
}

// Разбирает одно значение координаты: пустое, не число, вне диапазона или корректное.
export function parseCoordinate(rawValue, fieldName) {
  const rule = COORDINATE_RULES[fieldName];
  const normalized = normalizeNumberInput(rawValue);

  if (normalized === '') {
    return { value: null, error: rule.emptyMessage };
  }
  if (!DECIMAL_PATTERN.test(normalized)) {
    return { value: null, error: rule.formatMessage };
  }
  const value = Number(normalized);
  if (value < rule.min || value > rule.max) {
    return { value: null, error: rule.rangeMessage };
  }
  return { value: roundCoordinate(value), error: null };
}

// Пытается разобрать вставленную строку как пару «широта, долгота».
export function parseCoordinatePair(text) {
  const match = COORDINATE_PAIR_PATTERN.exec(String(text ?? ''));
  if (!match) {
    return null;
  }
  return { latitude: match[1], longitude: match[2] };
}

// Приводит ввод к виду, понятному Number(): запятая → точка, типографский минус → дефис.
function normalizeNumberInput(rawValue) {
  return String(rawValue ?? '')
    .trim()
    .replace(',', '.')
    .replace(/[−–—]/g, '-');
}

function roundCoordinate(value) {
  const factor = 10 ** COORDINATE_PRECISION;
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}
