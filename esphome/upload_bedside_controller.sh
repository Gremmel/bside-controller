#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
CONFIG="${SCRIPT_DIR}/bedside_controller.yaml"

usage() {
  cat <<'EOF'
Verwendung:
  ./esphome/upload_bedside_controller.sh
  ./esphome/upload_bedside_controller.sh OTA_HOST
  ./esphome/upload_bedside_controller.sh --serial [/dev/ttyUSB0]

Ohne Argument wird OTA auf bedside-controller.local übertragen.
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

cd "${PROJECT_ROOT}"

if [[ "${1:-}" == "--serial" ]]; then
  shift
  if [[ -n "${1:-}" ]]; then
    echo "Übertrage per serieller Schnittstelle auf ${1}..."
    exec "${SCRIPT_DIR}/esphome.sh" upload --device "${1}" "${CONFIG}"
  else
    echo "Übertrage per serieller Schnittstelle..."
    exec "${SCRIPT_DIR}/esphome.sh" upload "${CONFIG}"
  fi
fi

OTA_HOST="${1:-bedside-controller.local}"

if [[ -n "${1:-}" && "${1}" == -* ]]; then
  echo "Unbekannte Option: ${1}" >&2
  usage >&2
  exit 2
fi

echo "Übertrage per OTA an ${OTA_HOST}..."
exec "${SCRIPT_DIR}/esphome.sh" upload --device "${OTA_HOST}" "${CONFIG}"
