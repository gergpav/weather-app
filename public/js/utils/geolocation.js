import { COORDINATE_PRECISION, GEOLOCATION_TIMEOUT_MS } from '../config.js';

const GEOLOCATION_ERRORS = {
  1: 'Доступ к местоположению запрещён. Разрешите его в настройках браузера.',
  2: 'Не удалось определить местоположение.',
  3: 'Определение местоположения заняло слишком много времени.',
};

// Обёртка над navigator.geolocation в виде Promise.
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      reject(new Error('Браузер не даёт доступ к местоположению на этой странице (нужен HTTPS).'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        latitude: roundForInput(coords.latitude),
        longitude: roundForInput(coords.longitude),
      }),
      (error) => reject(new Error(GEOLOCATION_ERRORS[error.code] ?? GEOLOCATION_ERRORS[2])),
      { timeout: GEOLOCATION_TIMEOUT_MS, maximumAge: 60_000 },
    );
  });
}

function roundForInput(value) {
  return Number(value.toFixed(COORDINATE_PRECISION));
}
