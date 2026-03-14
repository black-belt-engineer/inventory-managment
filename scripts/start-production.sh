#!/usr/bin/env bash
# Run from project root on the VM to start the app in production.
# Usage: ./scripts/start-production.sh

set -e
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "Missing .env. Copy .env.production.example to .env and set POSTGRES_PASSWORD and JWT_SECRET."
  exit 1
fi

docker compose --env-file .env -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d --build
echo "App is starting. Frontend: http://$(hostname -I | awk '{print $1}'):80"
