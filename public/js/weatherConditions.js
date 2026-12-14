// Коды погоды WMO (их возвращает Open-Meteo) → описание по-русски и тип картинки.
// Тип (kind) определяет иконку и цвет «неба» в виджете.

const CONDITIONS = [
  { codes: [0], description: 'Ясно', kind: 'clear' },
  { codes: [1], description: 'Преимущественно ясно', kind: 'partly-cloudy' },
  { codes: [2], description: 'Переменная облачность', kind: 'partly-cloudy' },
  { codes: [3], description: 'Пасмурно', kind: 'cloudy' },
  { codes: [45], description: 'Туман', kind: 'fog' },
  { codes: [48], description: 'Туман с изморозью', kind: 'fog' },
  { codes: [51, 53, 55], description: 'Морось', kind: 'drizzle' },
  { codes: [56, 57], description: 'Ледяная морось', kind: 'drizzle' },
  { codes: [61], description: 'Небольшой дождь', kind: 'rain' },
  { codes: [63], description: 'Дождь', kind: 'rain' },
  { codes: [65], description: 'Сильный дождь', kind: 'rain' },
  { codes: [66, 67], description: 'Ледяной дождь', kind: 'rain' },
  { codes: [71], description: 'Небольшой снег', kind: 'snow' },
  { codes: [73], description: 'Снег', kind: 'snow' },
  { codes: [75], description: 'Сильный снег', kind: 'snow' },
  { codes: [77], description: 'Снежная крупа', kind: 'snow' },
  { codes: [80, 81], description: 'Ливень', kind: 'rain' },
  { codes: [82], description: 'Сильный ливень', kind: 'rain' },
  { codes: [85, 86], description: 'Снегопад', kind: 'snow' },
  { codes: [95], description: 'Гроза', kind: 'thunder' },
  { codes: [96, 99], description: 'Гроза с градом', kind: 'thunder' },
];

const UNKNOWN_CONDITION = { description: 'Нет данных о явлениях', kind: 'cloudy' };

export function getWeatherCondition(weatherCode) {
  return CONDITIONS.find(({ codes }) => codes.includes(weatherCode)) ?? UNKNOWN_CONDITION;
}
