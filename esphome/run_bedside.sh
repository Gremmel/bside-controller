#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG="${SCRIPT_DIR}/bedside_controller.yaml"

exec "${SCRIPT_DIR}/esphome.sh" run "${CONFIG}" "$@"
