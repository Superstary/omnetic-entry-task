#!/bin/sh
set -e

if [ "$1" = 'php-fpm' ]; then
    # Source code is bind-mounted, so dependencies are installed at start-up (no-op when up to date).
    composer install --prefer-dist --no-progress --no-interaction

    # The database is healthy at this point (see depends_on in docker-compose.yml).
    php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

    # The test database (app_test), so `bin/phpunit` runs without extra steps.
    php bin/console --env=test doctrine:database:create --if-not-exists --no-interaction
    php bin/console --env=test doctrine:migrations:migrate --no-interaction --allow-no-migration

    # Console commands above ran as root; PHP-FPM workers run as www-data.
    chown -R www-data:www-data var
fi

exec docker-php-entrypoint "$@"
