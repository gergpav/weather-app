import { REVERSE_GEOCODING_API_URL } from '../config.js';
import { fetchJson } from './http.js';

// Поля адреса Nominatim от самого точного к самому общему.
const LOCALITY_KEYS = [
  'city',
  'town',
  'village',
  'hamlet',
  'municipality',
  'county',
  'state',
  'region',
];

// Название места по координатам (обратное геокодирование через OpenStreetMap Nominatim).
// Возвращает null, если точка не относится ни к какому населённому месту (например, океан).
export async function fetchPlaceName({ latitude, longitude }) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(latitude),
    lon: String(longitude),
    zoom: '10',
    'accept-language': 'ru',
  });
  const data = await fetchJson(`${REVERSE_GEOCODING_API_URL}?${params}`);
  return extractPlaceName(data);
}

function extractPlaceName(data) {
  if (!data || data.error || !data.address) {
    return null;
  }
  const { address } = data;
  const locality = LOCALITY_KEYS.map((key) => address[key]).find(Boolean);
  const parts = [...new Set([locality, address.country].filter(Boolean))];
  return parts.length > 0 ? parts.join(', ') : data.name || null;
}
