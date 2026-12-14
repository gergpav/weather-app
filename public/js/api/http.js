import { REQUEST_TIMEOUT_MS } from '../config.js';

// Ошибка запроса с текстом, который можно показать пользователю.
export class ApiError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'ApiError';
    this.cause = cause;
  }
}

// Загружает JSON по адресу. Прерывает запрос, если сервер молчит дольше timeoutMs.
export async function fetchJson(url, { timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new ApiError(`Сервис ответил ошибкой ${response.status}. Попробуйте позже.`);
    }
    return await response.json();
  } catch (error) {
    throw toApiError(error);
  } finally {
    clearTimeout(timerId);
  }
}

function toApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }
  if (error.name === 'AbortError') {
    return new ApiError('Сервис не ответил вовремя. Попробуйте ещё раз.', error);
  }
  if (!navigator.onLine) {
    return new ApiError('Нет подключения к интернету.', error);
  }
  return new ApiError('Не удалось загрузить данные. Проверьте соединение и повторите.', error);
}
