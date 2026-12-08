# Only needed for Render (or any Docker host). Ready-made PHP + Apache image.
FROM php:8.2-apache

# Render gives the app a port in the PORT variable. Make Apache listen on it.
ENV PORT=10000
RUN sed -i 's/Listen 80/Listen ${PORT}/' /etc/apache2/ports.conf \
 && sed -i 's/:80>/:${PORT}>/' /etc/apache2/sites-available/000-default.conf

# Copy our files into the web folder.
COPY . /var/www/html/
