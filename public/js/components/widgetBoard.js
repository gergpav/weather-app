import { MAX_WIDGETS } from '../config.js';
import { loadSavedLocations, saveLocations } from '../storage.js';
import { WeatherWidget } from './weatherWidget.js';

export const ADD_RESULT = Object.freeze({
  ADDED: 'added',
  DUPLICATE: 'duplicate',
  LIMIT_REACHED: 'limit-reached',
});

// Набор виджетов на странице: добавление, удаление, защита от дублей
// и сохранение списка мест между перезагрузками.
export class WidgetBoard {
  constructor({ listElement, emptyStateElement }) {
    this.listElement = listElement;
    this.emptyStateElement = emptyStateElement;
    this.widgets = [];
  }

  // Восстанавливает виджеты, сохранённые в прошлый раз (в том же порядке).
  restore() {
    loadSavedLocations()
      .slice(0, MAX_WIDGETS)
      .reverse()
      .forEach((location) => this.createWidget(location));
    this.updateEmptyState();
  }

  // Добавляет виджет в начало списка. Возвращает результат из ADD_RESULT.
  add(location) {
    const existingWidget = this.findByLocation(location);
    if (existingWidget) {
      existingWidget.highlight();
      return ADD_RESULT.DUPLICATE;
    }
    if (this.widgets.length >= MAX_WIDGETS) {
      return ADD_RESULT.LIMIT_REACHED;
    }
    this.createWidget(location);
    this.persist();
    this.updateEmptyState();
    return ADD_RESULT.ADDED;
  }

  createWidget(location) {
    const widget = new WeatherWidget(location, { onRemove: (target) => this.remove(target) });
    this.widgets.unshift(widget);
    this.listElement.prepend(widget.element);
    widget.load();
  }

  remove(widget) {
    this.widgets = this.widgets.filter((item) => item !== widget);
    widget.destroy();
    this.persist();
    this.updateEmptyState();
  }

  findByLocation({ latitude, longitude }) {
    return this.widgets.find(
      ({ location }) => location.latitude === latitude && location.longitude === longitude,
    );
  }

  persist() {
    saveLocations(this.widgets.map(({ location }) => location));
  }

  updateEmptyState() {
    this.emptyStateElement.hidden = this.widgets.length > 0;
  }
}
