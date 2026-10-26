#!/bin/sh
set -eu
TASK_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
mkdir -p "$TASK_ROOT/server/storage"
docker run --rm -v "$TASK_ROOT:/app" -e KNCCI_ENV=development -e KNCCI_DSN=sqlite:/app/server/storage/dev.sqlite php:8.3-cli php /app/server/dev-init.php
docker run --rm --name kncci-php-dev -p 127.0.0.1:8788:8788 -v "$TASK_ROOT:/app" -e KNCCI_ENV=development -e KNCCI_SERVER_DIR=/app/server -e KNCCI_DSN=sqlite:/app/server/storage/dev.sqlite -e KNCCI_APP_URL=http://localhost:4321 -e KNCCI_RATE_SECRET=kncci-local-development-rate-limit-secret-only php:8.3-cli php -S 0.0.0.0:8788 -t /app/public
