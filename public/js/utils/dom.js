// Создаёт копию первого элемента из <template id="templateId">.
export function cloneTemplate(templateId) {
  const template = document.getElementById(templateId);
  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`Шаблон #${templateId} не найден в разметке`);
  }
  return template.content.firstElementChild.cloneNode(true);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
