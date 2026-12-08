#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
VENV_DIR="${PROJECT_ROOT}/.venv"
ESPHOME_BIN="${VENV_DIR}/bin/esphome"
REQUIREMENTS_FILE="${PROJECT_ROOT}/requirements-esphome.txt"
ESPHOME_VERSION="$(sed -n 's/^esphome==//p' "${REQUIREMENTS_FILE}")"

if [[ -z "${ESPHOME_VERSION}" ]]; then
  echo "Konnte die ESPHome-Version in ${REQUIREMENTS_FILE} nicht lesen." >&2
  exit 1
fi

if [[ ! -x "${ESPHOME_BIN}" ]]; then
  echo "Erstelle Python-Umgebung und installiere ESPHome ${ESPHOME_VERSION}..."
  python3 -m venv "${VENV_DIR}"
  "${VENV_DIR}/bin/python" -m pip install --timeout 120 --retries 3 -r "${REQUIREMENTS_FILE}"
fi

INSTALLED_VERSION="$("${ESPHOME_BIN}" version | sed -n 's/^Version: //p')"
if [[ "${INSTALLED_VERSION}" != "${ESPHOME_VERSION}" ]]; then
  echo "Wechsle ESPHome von ${INSTALLED_VERSION:-unbekannt} auf die Projektversion ${ESPHOME_VERSION}..."
  "${VENV_DIR}/bin/python" -m pip install --upgrade --timeout 120 --retries 3 -r "${REQUIREMENTS_FILE}"
fi

exec "${ESPHOME_BIN}" "$@"
