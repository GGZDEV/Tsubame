# index.html est reconstruit depuis src/ et images/ puis précompressé.
FROM python:3.13-alpine AS build
WORKDIR /app
COPY construire.py ./
COPY images ./images
COPY src ./src
RUN python construire.py && gzip -9 -k index.html

FROM nginx:1.28-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/index.html /app/index.html.gz /usr/share/nginx/html/
