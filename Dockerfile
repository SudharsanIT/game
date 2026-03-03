# Nginx web server ah base image ah edukurom
FROM nginx:alpine

# Unga local files ellam Nginx oda default web folder-ku copy pandrom
COPY . /usr/share/nginx/html

# Port 80 ah open pandrom
EXPOSE 80