import { CoordinatesForm } from './components/coordinatesForm.js';
import { ADD_RESULT, WidgetBoard } from './components/widgetBoard.js';
import { MAX_WIDGETS } from './config.js';
import { getCurrentPosition } from './utils/geolocation.js';

const STATUS_MESSAGES = {
  [ADD_RESULT.ADDED]: ['Виджет добавлен.', 'success'],
  [ADD_RESULT.DUPLICATE]: ['Виджет для этих координат уже есть — он подсвечен.', 'info'],
  [ADD_RESULT.LIMIT_REACHED]: [`Можно добавить не больше ${MAX_WIDGETS} виджетов. Удалите один из них.`, 'error'],
};

// Точка входа: связывает форму, кнопки и доску виджетов.
function initApp() {
  const board = new WidgetBoard({
    listElement: document.getElementById('widgets-list'),
    emptyStateElement: document.getElementById('empty-state'),
  });
  const form = new CoordinatesForm(document.getElementById('coords-form'), {
    statusElement: document.getElementById('form-status'),
    onSubmit: (location) => addLocation(board, form, location),
  });

  bindPresetButtons(form);
  bindGeolocationButton(form);
  board.restore();
}

function addLocation(board, form, location) {
  const result = board.add(location);
  const [message, tone] = STATUS_MESSAGES[result];
  form.setStatus(message, tone);
  if (result === ADD_RESULT.ADDED) {
    form.reset();
  }
}

function bindPresetButtons(form) {
  document.querySelectorAll('.preset').forEach((button) => {
    button.addEventListener('click', () => {
      form.fill({ latitude: button.dataset.latitude, longitude: button.dataset.longitude });
      form.submit();
    });
  });
}

function bindGeolocationButton(form) {
  const button = document.getElementById('geolocation-button');
  button.addEventListener('click', async () => {
    button.disabled = true;
    form.setStatus('Определяем ваше местоположение…');
    try {
      const position = await getCurrentPosition();
      form.fill(position);
      form.submit();
    } catch (error) {
      form.setStatus(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });
}

initApp();
