FROM node:24.24.0-alpine AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM dunglas/frankenphp:1.14.3-php8.4.29-alpine AS php
RUN install-php-extensions opcache
WORKDIR /app

FROM php AS backend
ENV APP_ENV=prod COMPOSER_ALLOW_SUPERUSER=1
COPY --from=composer:2.11.4 /usr/bin/composer /usr/local/bin/composer
COPY backend/composer.json backend/composer.lock backend/symfony.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-progress
COPY backend/ ./
RUN composer install --no-dev --classmap-authoritative --no-progress

FROM php
ENV APP_ENV=prod
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && echo 'expose_php = Off' > "$PHP_INI_DIR/conf.d/app.ini" \
    && setcap -r /usr/local/bin/frankenphp \
    && chown -R www-data:www-data /config/caddy /data/caddy
COPY Caddyfile /etc/frankenphp/Caddyfile
COPY --from=backend /app/composer.json /app/.env ./
COPY --from=backend /app/config ./config
COPY --from=backend /app/public ./public
COPY --from=backend /app/src ./src
COPY --from=backend /app/vendor ./vendor
COPY --from=backend --chown=www-data:www-data /app/var ./var
COPY --from=frontend /frontend/dist ./frontend
USER www-data
EXPOSE 8080
HEALTHCHECK CMD wget -q --spider http://127.0.0.1:8080/api/services || exit 1
