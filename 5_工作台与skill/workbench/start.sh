#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -x ".venv/bin/python" ]; then
  echo "未检测到 .venv 虚拟环境，请先按照 README.md 安装依赖。"
  exit 1
fi

HOST="${WORKBENCH_HOST:-127.0.0.1}"
PORT="${WORKBENCH_PORT:-8765}"

echo "正在启动自媒体工作台 -> http://${HOST}:${PORT}"
exec .venv/bin/python app.py
