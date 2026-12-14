import { STORAGE_KEY } from './config.js';
import { validateCoordinates } from './validation.js';

// Читает сохранённые места из localStorage. Повреждённые записи отбрасываются.
export function loadSavedLocations() {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY);
    const parsed = rawValue ? JSON.parse(rawValue) : [];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map((item) => validateCoordinates(item ?? {}))
      .filter((result) => result.isValid)
      .map((result) => result.values);
  } catch {
    return [];
  }
}

// Сохраняет список мест. Если хранилище недоступно (приватный режим), просто ничего не делает.
export function saveLocations(locations) {
  try {
    const compact = locations.map(({ latitude, longitude }) => ({ latitude, longitude }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // Хранилище недоступно — виджеты просто не переживут перезагрузку страницы.
  }
}
