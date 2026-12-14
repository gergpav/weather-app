import { parseCoordinatePair, validateCoordinates } from '../validation.js';

const FIELD_NAMES = ['latitude', 'longitude'];

// Форма ввода координат: валидация, сообщения об ошибках у полей и общий статус.
// Корректные координаты (числа) передаются в onSubmit.
export class CoordinatesForm {
  constructor(formElement, { statusElement, onSubmit }) {
    this.form = formElement;
    this.statusElement = statusElement;
    this.onSubmit = onSubmit;
    this.inputs = {
      latitude: formElement.elements.latitude,
      longitude: formElement.elements.longitude,
    };
    this.bindEvents();
  }

  bindEvents() {
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.submit();
    });
    FIELD_NAMES.forEach((fieldName) => {
      const input = this.inputs[fieldName];
      input.addEventListener('input', () => this.setFieldError(fieldName, null));
      input.addEventListener('paste', (event) => this.handlePaste(event));
    });
  }

  submit() {
    const result = validateCoordinates(this.readValues());
    FIELD_NAMES.forEach((fieldName) => this.setFieldError(fieldName, result.errors[fieldName]));
    if (!result.isValid) {
      this.setStatus('Исправьте координаты, отмеченные красным.', 'error');
      this.focusFirstInvalidField(result.errors);
      return;
    }
    this.setStatus('');
    this.onSubmit(result.values);
  }

  // Вставка «55.75, 37.61» в любое поле раскладывает пару по обоим полям.
  handlePaste(event) {
    const pair = parseCoordinatePair(event.clipboardData?.getData('text'));
    if (!pair) {
      return;
    }
    event.preventDefault();
    this.fill(pair);
  }

  fill({ latitude, longitude }) {
    this.inputs.latitude.value = String(latitude);
    this.inputs.longitude.value = String(longitude);
    FIELD_NAMES.forEach((fieldName) => this.setFieldError(fieldName, null));
  }

  readValues() {
    return {
      latitude: this.inputs.latitude.value,
      longitude: this.inputs.longitude.value,
    };
  }

  reset() {
    this.form.reset();
    FIELD_NAMES.forEach((fieldName) => this.setFieldError(fieldName, null));
  }

  setFieldError(fieldName, message) {
    const input = this.inputs[fieldName];
    const errorElement = document.getElementById(`${fieldName}-error`);
    errorElement.textContent = message ?? '';
    input.setAttribute('aria-invalid', String(Boolean(message)));
  }

  focusFirstInvalidField(errors) {
    const firstInvalidName = FIELD_NAMES.find((fieldName) => errors[fieldName]);
    this.inputs[firstInvalidName]?.focus();
  }

  setStatus(message, tone = 'info') {
    this.statusElement.textContent = message;
    this.statusElement.dataset.tone = tone;
  }
}
