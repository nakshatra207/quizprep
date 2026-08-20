#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_PORT="${API_PORT:-5000}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"

find_free_port() {
  local port="$1"
  while (:</dev/tcp/127.0.0.1/"$port") >/dev/null 2>&1; do
    port=$((port + 1))
  done
  echo "$port"
}

API_PORT="$(find_free_port "$API_PORT")"
FRONTEND_PORT="$(find_free_port "$FRONTEND_PORT")"
API_PROXY_TARGET="http://localhost:${API_PORT}"

cd "$ROOT_DIR"

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is required to run QuizPrep."
  exit 1
fi

if [[ ! -d "$ROOT_DIR/server/node_modules" || ! -d "$ROOT_DIR/client/node_modules" ]]; then
  echo "Installing project dependencies..."
  npm run install:all
fi

echo "Starting QuizPrep API on http://localhost:${API_PORT}"
PORT="$API_PORT" npm run start --prefix server &
SERVER_PID=$!

echo "Starting QuizPrep frontend on http://localhost:${FRONTEND_PORT}"
API_PROXY_TARGET="$API_PROXY_TARGET" npm run dev --prefix client -- --port "$FRONTEND_PORT" &
CLIENT_PID=$!

cleanup() {
  echo
  echo "Stopping QuizPrep..."
  kill "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
  wait "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
}

trap cleanup INT TERM EXIT

wait -n "$SERVER_PID" "$CLIENT_PID"
