#!/bin/sh
set -eu

API_URL_VALUE="${API_URL:-http://localhost:3000}"

sed -i "s|__API_URL__|${API_URL_VALUE}|g" /usr/share/nginx/html/js/app.js
