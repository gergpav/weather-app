// Форматирование значений погоды для показа пользователю (русская локаль).

const HPA_TO_MMHG = 0.750062;
const COMPASS_POINTS = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
const MINUS_SIGN = '−';
const EMPTY_VALUE = '—';

const isMissing = (value) => value === null || value === undefined || Number.isNaN(value);

export function formatTemperature(celsius) {
  if (isMissing(celsius)) {
    return EMPTY_VALUE;
  }
  const rounded = Math.round(celsius);
  if (rounded > 0) {
    return `+${rounded}°`;
  }
  return rounded < 0 ? `${MINUS_SIGN}${Math.abs(rounded)}°` : '0°';
}

export function formatTemperatureRange(max, min) {
  return `${formatTemperature(max)} / ${formatTemperature(min)}`;
}

export function formatWind(speed, directionDegrees) {
  if (isMissing(speed)) {
    return EMPTY_VALUE;
  }
  const speedText = `${Math.round(speed)} м/с`;
  return Math.round(speed) === 0 ? 'штиль' : `${speedText}, ${toCompassPoint(directionDegrees)}`;
}

export function formatSpeed(speed) {
  return isMissing(speed) ? EMPTY_VALUE : `${Math.round(speed)} м/с`;
}

export function formatPercent(value) {
  return isMissing(value) ? EMPTY_VALUE : `${Math.round(value)}%`;
}

export function formatPressure(hectopascals) {
  return isMissing(hectopascals)
    ? EMPTY_VALUE
    : `${Math.round(hectopascals * HPA_TO_MMHG)} мм рт. ст.`;
}

// «2026-12-13T08:55» (местное время из API) → «08:55».
export function formatClockFromIso(isoLocalDateTime) {
  return typeof isoLocalDateTime === 'string' ? isoLocalDateTime.slice(11, 16) : EMPTY_VALUE;
}

// Текущее время в точке со смещением utcOffsetSeconds относительно UTC.
export function formatLocalTime(utcOffsetSeconds, now = Date.now()) {
  if (isMissing(utcOffsetSeconds)) {
    return EMPTY_VALUE;
  }
  const shiftedDate = new Date(now + utcOffsetSeconds * 1000);
  const time = shiftedDate.toLocaleTimeString('ru-RU', {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${time} (${formatUtcOffset(utcOffsetSeconds)})`;
}

export function formatUtcOffset(utcOffsetSeconds) {
  const sign = utcOffsetSeconds < 0 ? MINUS_SIGN : '+';
  const totalMinutes = Math.abs(utcOffsetSeconds) / 60;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `UTC${sign}${hours}` : `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`;
}

// 55.7558, 37.6173 → «55.7558° с. ш., 37.6173° в. д.»
export function formatCoordinates(latitude, longitude) {
  const latitudeText = `${Math.abs(latitude)}° ${latitude >= 0 ? 'с. ш.' : 'ю. ш.'}`;
  const longitudeText = `${Math.abs(longitude)}° ${longitude >= 0 ? 'в. д.' : 'з. д.'}`;
  return `${latitudeText}, ${longitudeText}`;
}

// Направление, откуда дует ветер: 0° — северный, 90° — восточный.
export function toCompassPoint(degrees) {
  if (isMissing(degrees)) {
    return EMPTY_VALUE;
  }
  const sectorSize = 360 / COMPASS_POINTS.length;
  const index = Math.round((((degrees % 360) + 360) % 360) / sectorSize) % COMPASS_POINTS.length;
  return COMPASS_POINTS[index];
}
