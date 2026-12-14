import {
  MAP_DEFAULT_ZOOM,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  MAP_PAGE_URL,
  MAP_TILE_SIZE,
  MAP_TILE_URL,
} from '../config.js';
import { clamp, cloneTemplate } from '../utils/dom.js';

// Сколько тайлов рисовать слева/справа и сверху/снизу от центрального.
const TILES_AROUND_X = 2;
const TILES_AROUND_Y = 1;
// Предел проекции Web Mercator: выше этой широты тайлов нет.
const MAX_MERCATOR_LATITUDE = 85.05112878;

// Мини-карта без библиотек: собирается из PNG-тайлов OpenStreetMap,
// точка с заданными координатами всегда в центре и отмечена маркером.
export class TileMap {
  constructor({ latitude, longitude }) {
    this.latitude = latitude;
    this.longitude = longitude;
    this.zoom = MAP_DEFAULT_ZOOM;
    this.element = cloneTemplate('map-template');
    this.layer = this.element.querySelector('.tile-map-layer');
    this.openLink = this.element.querySelector('.tile-map-open');
    this.bindZoomButtons();
    this.render();
  }

  bindZoomButtons() {
    this.zoomButtons = [...this.element.querySelectorAll('[data-zoom-step]')];
    this.zoomButtons.forEach((button) => {
      button.addEventListener('click', () => this.changeZoom(Number(button.dataset.zoomStep)));
    });
  }

  changeZoom(step) {
    const nextZoom = clamp(this.zoom + step, MAP_MIN_ZOOM, MAP_MAX_ZOOM);
    if (nextZoom !== this.zoom) {
      this.zoom = nextZoom;
      this.render();
    }
  }

  render() {
    const center = projectToPixels(this.latitude, this.longitude, this.zoom);
    const centerTileX = Math.floor(center.x / MAP_TILE_SIZE);
    const centerTileY = Math.floor(center.y / MAP_TILE_SIZE);
    const fragment = document.createDocumentFragment();

    for (let dx = -TILES_AROUND_X; dx <= TILES_AROUND_X; dx += 1) {
      for (let dy = -TILES_AROUND_Y; dy <= TILES_AROUND_Y; dy += 1) {
        const tile = createTile(centerTileX + dx, centerTileY + dy, this.zoom, center);
        if (tile) {
          fragment.append(tile);
        }
      }
    }
    this.layer.replaceChildren(fragment);
    this.updateControls();
  }

  updateControls() {
    this.zoomButtons.forEach((button) => {
      const step = Number(button.dataset.zoomStep);
      button.disabled = step > 0 ? this.zoom >= MAP_MAX_ZOOM : this.zoom <= MAP_MIN_ZOOM;
    });
    const params = new URLSearchParams({ mlat: this.latitude, mlon: this.longitude });
    this.openLink.href = `${MAP_PAGE_URL}?${params}#map=${this.zoom}/${this.latitude}/${this.longitude}`;
  }
}

// Координаты точки в пикселях «мировой» карты на заданном масштабе (проекция Web Mercator).
function projectToPixels(latitude, longitude, zoom) {
  const worldSize = MAP_TILE_SIZE * 2 ** zoom;
  const safeLatitude = clamp(latitude, -MAX_MERCATOR_LATITUDE, MAX_MERCATOR_LATITUDE);
  const sinLatitude = Math.sin((safeLatitude * Math.PI) / 180);
  const x = ((longitude + 180) / 360) * worldSize;
  const y = (0.5 - Math.log((1 + sinLatitude) / (1 - sinLatitude)) / (4 * Math.PI)) * worldSize;
  return { x, y };
}

// Один тайл, расположенный относительно центра карты. По горизонтали карта «зацикливается».
function createTile(tileX, tileY, zoom, center) {
  const tilesPerSide = 2 ** zoom;
  if (tileY < 0 || tileY >= tilesPerSide) {
    return null;
  }
  const wrappedX = ((tileX % tilesPerSide) + tilesPerSide) % tilesPerSide;
  const image = document.createElement('img');
  image.className = 'tile-map-tile';
  image.alt = '';
  image.decoding = 'async';
  image.draggable = false;
  image.src = buildTileUrl(zoom, wrappedX, tileY);
  image.style.left = `${tileX * MAP_TILE_SIZE - center.x}px`;
  image.style.top = `${tileY * MAP_TILE_SIZE - center.y}px`;
  return image;
}

function buildTileUrl(zoom, x, y) {
  return MAP_TILE_URL.replace('{z}', zoom).replace('{x}', x).replace('{y}', y);
}
