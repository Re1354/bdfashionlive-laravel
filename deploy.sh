#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

log() {
    printf '\n[%s] %s\n' "deploy" "$1"
}

require_command() {
    if ! command -v "$1" >/dev/null 2>&1; then
        printf '[deploy] Missing required command: %s\n' "$1" >&2
        exit 1
    fi
}

require_command php
require_command composer
require_command npm

export COMPOSER_ALLOW_SUPERUSER=1

if [[ ! -f .env ]]; then
    log "Creating .env from .env.example"
    cp .env.example .env
fi

if ! grep -q '^APP_KEY=' .env || grep -q '^APP_KEY=$' .env; then
    log "Generating APP_KEY"
    php artisan key:generate --force --no-interaction
fi

log "Installing Composer dependencies"
composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev --ignore-platform-req=php

log "Ensuring storage link exists"
php artisan storage:link || true

log "Installing Node dependencies"
if [[ -f package-lock.json ]]; then
    npm ci
else
    npm install
fi

log "Building frontend assets"
npm run build

log "Running database migrations"
php artisan migrate --force

log "Clearing and rebuilding Laravel caches"
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

log "Deployment finished"