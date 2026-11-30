#!/bin/sh
set -e

echo "=== Arrancando Contenedor Laravel 12 en Render ==="

# 1. Asegurar directorios esenciales de almacenamiento y permisos
mkdir -p /var/www/html/storage/framework/sessions \
         /var/www/html/storage/framework/views \
         /var/www/html/storage/framework/cache \
         /var/www/html/storage/logs \
         /var/www/html/bootstrap/cache

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# 2. Limpiar cualquier caché previo para cargar las variables del entorno Render
php artisan config:clear || true
php artisan route:clear || true
php artisan view:clear || true

# 3. Iniciar Supervisor (ejecuta Nginx y PHP-FPM)
echo "=== Iniciando Supervisor (Nginx + PHP-FPM) ==="
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
