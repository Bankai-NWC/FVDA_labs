FROM ubuntu:24.04

LABEL org.opencontainers.image.authors="Heorhii Vakulenko" \
      org.opencontainers.image.title="Ubuntu Apache2 Webserver" \
      org.opencontainers.image.version="1.0" \
      student.name="Вакуленко Георгій Олексійович" \
      student.group="<6.1214-пі-2>"

RUN sed -i -e 's|http://archive.ubuntu.com/ubuntu/|https://mirror.mirohost.net/ubuntu/|g' \
           -e 's|http://security.ubuntu.com/ubuntu/|https://mirror.mirohost.net/ubuntu/|g' /etc/apt/sources.list.d/ubuntu.sources && \
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::https::Verify-Peer=false -o Acquire::Retries=5 update && \
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::https::Verify-Peer=false -o Acquire::Retries=5 install -y --no-install-recommends ca-certificates apache2 && \
    update-ca-certificates && \
    rm -rf /var/lib/apt/lists/*

COPY index.html /var/www/html/index.html

EXPOSE 80

CMD ["apache2ctl", "-D", "FOREGROUND"]