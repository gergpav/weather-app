#!/usr/bin/env bash
# Деплой на сервер с Docker: копирует проект по SSH и пересобирает контейнер.
#
# Использование:
#   ./deploy/deploy.sh user@server.example.com [папка-на-сервере]
#
# На сервере нужны Docker и плагин docker compose.

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Использование: $0 user@host [remote_dir]" >&2
  exit 1
fi

REMOTE_HOST="$1"
REMOTE_DIR="${2:-~/weather-app}"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "→ Копирую файлы на ${REMOTE_HOST}:${REMOTE_DIR}"
rsync -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  "${PROJECT_ROOT}/" "${REMOTE_HOST}:${REMOTE_DIR}/"

echo "→ Пересобираю и перезапускаю контейнер"
ssh "${REMOTE_HOST}" "cd ${REMOTE_DIR} && docker compose up -d --build && docker compose ps"

echo "Готово."
