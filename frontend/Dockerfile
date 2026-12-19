FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY *.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY docker-entrypoint.sh /docker-entrypoint.d/40-nexastore-config.sh

RUN chmod +x /docker-entrypoint.d/40-nexastore-config.sh

EXPOSE 10000
