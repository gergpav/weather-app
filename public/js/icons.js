// SVG-иконки погоды. Собираются из частей: солнце, луна, облако, капли, снежинки, молния, туман.
// Вся разметка — константы приложения, пользовательские данные сюда не попадают.

const SUN_COLOR = '#f5b31b';
const MOON_COLOR = '#f1e3a6';
const CLOUD_LIGHT = '#ffffff';
const CLOUD_DARK = '#c7d0d9';
const RAIN_COLOR = '#7fc4ff';
const SNOW_COLOR = '#ffffff';
const BOLT_COLOR = '#ffd43b';

const CLOUD_PATH = 'M20 46H46A9 9 0 0 0 46 28A13 13 0 0 0 21.5 26A10.5 10.5 0 0 0 20 46Z';
const MOON_PATH = 'M38 18A15.2 15.2 0 1 0 46 38A12 12 0 0 1 38 18Z';
const BOLT_PATH = 'M34 40L27 51H32L29 60L39 47H33.5L36 40Z';

function sun() {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const [x1, y1] = [32 + 16 * Math.cos(angle), 32 + 16 * Math.sin(angle)];
    const [x2, y2] = [32 + 22 * Math.cos(angle), 32 + 22 * Math.sin(angle)];
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join('');
  return `
    <g class="icon-sun-rays" stroke="${SUN_COLOR}" stroke-width="3.5" stroke-linecap="round">${rays}</g>
    <circle cx="32" cy="32" r="11" fill="${SUN_COLOR}"/>`;
}

function moon() {
  return `<path d="${MOON_PATH}" fill="${MOON_COLOR}"/>`;
}

function cloud(fill = CLOUD_LIGHT, offsetY = 0) {
  return `<path d="${CLOUD_PATH}" fill="${fill}" transform="translate(0 ${offsetY})"/>`;
}

// Солнце или луна в уменьшенном виде, выглядывающие из-за облака.
function smallSky(isDay) {
  return `<g transform="translate(4 2) scale(0.62)">${isDay ? sun() : moon()}</g>`;
}

function fallingParticles(className, shapeBuilder) {
  const positions = [22, 32, 42];
  const particles = positions.map((x) => `<g class="${className}">${shapeBuilder(x)}</g>`);
  return `<g>${particles.join('')}</g>`;
}

const drop = (x) =>
  `<line x1="${x}" y1="46" x2="${x - 3}" y2="54" stroke="${RAIN_COLOR}" stroke-width="3" stroke-linecap="round"/>`;
const drizzleDot = (x) => `<circle cx="${x}" cy="50" r="2" fill="${RAIN_COLOR}"/>`;
const flake = (x) => `<circle cx="${x}" cy="51" r="3" fill="${SNOW_COLOR}" stroke="#6f8aa6" stroke-width="1"/>`;

function fogLines() {
  return `
    <g stroke="${CLOUD_DARK}" stroke-width="3" stroke-linecap="round">
      <line x1="14" y1="50" x2="46" y2="50"/>
      <line x1="20" y1="56" x2="52" y2="56"/>
    </g>`;
}

const ICON_BUILDERS = {
  clear: (isDay) => (isDay ? sun() : moon()),
  'partly-cloudy': (isDay) => smallSky(isDay) + cloud(),
  cloudy: () => cloud(CLOUD_DARK, -6) + cloud(CLOUD_LIGHT, 2),
  fog: () => cloud(CLOUD_LIGHT, -6) + fogLines(),
  drizzle: () => cloud(CLOUD_LIGHT, -8) + fallingParticles('icon-drop', drizzleDot),
  rain: () => cloud(CLOUD_DARK, -8) + fallingParticles('icon-drop', drop),
  snow: () => cloud(CLOUD_LIGHT, -8) + fallingParticles('icon-flake', flake),
  thunder: () => cloud(CLOUD_DARK, -10) + `<path class="icon-bolt" d="${BOLT_PATH}" fill="${BOLT_COLOR}"/>`,
};

// Возвращает SVG-разметку иконки для типа погоды (kind из weatherConditions.js).
export function buildWeatherIcon(kind, isDay, label) {
  const buildContent = ICON_BUILDERS[kind] ?? ICON_BUILDERS.cloudy;
  return `<svg class="weather-icon" viewBox="0 0 64 64" role="img" aria-label="${label}">${buildContent(isDay)}</svg>`;
}
