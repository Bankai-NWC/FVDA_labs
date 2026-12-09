export LAB_PREFIX="lab5-vakulenko"
export JOURNAL_NO=7

docker version
docker info

Get-NetTCPConnection -State Listen -LocalPort 8080,5432 -ErrorAction SilentlyContinue

## 1
cat << 'EOF' > mysql.env
MYSQL_ROOT_PASSWORD=Lab5RootPass
MYSQL_DATABASE=lab5
MYSQL_USER=lab5
MYSQL_PASSWORD=Lab5MysqlPass
EOF

cat << 'EOF' > app-private.env
DB_DRIVER=mysql
DB_HOST=mysql_db
DB_PORT=3306
DB_NAME=lab5
DB_USER=lab5
DB_PASSWORD=Lab5MysqlPass
EOF

cat << 'EOF' > postgres.env
POSTGRES_DB=lab5
POSTGRES_USER=lab5
POSTGRES_PASSWORD=Lab5PgPass
EOF

cat << 'EOF' > app-host.env
DB_DRIVER=postgres
DB_HOST=pg_db
DB_PORT=5432
DB_NAME=lab5
DB_USER=lab5
DB_PASSWORD=Lab5PgPass
EOF

docker build -t "lab5-app:${LAB_PREFIX}" .
docker images "lab5-app:${LAB_PREFIX}"

## 2
docker network inspect $(docker network ls -q) --format '{{.Name}} {{json .IPAM.Config}}'
ip -4 route

docker network create --driver bridge \
  --subnet "172.28.${JOURNAL_NO}.0/24" \
  --gateway "172.28.${JOURNAL_NO}.1" \
  "public-net-${LAB_PREFIX}"

docker network create --driver bridge --internal \
  --subnet "172.29.${JOURNAL_NO}.0/24" \
  --gateway "172.29.${JOURNAL_NO}.1" \
  "private-net-${LAB_PREFIX}"

docker network ls

docker volume create "${LAB_PREFIX}-mysql-data"

docker run -d --name "${LAB_PREFIX}-mysql" \
  --network "private-net-${LAB_PREFIX}" \
  --network-alias mysql_db \
  --env-file mysql.env \
  -v "${LAB_PREFIX}-mysql-data:/var/lib/mysql" \
  mysql:8.4

docker logs --tail 60 "${LAB_PREFIX}-mysql"

docker exec -i "${LAB_PREFIX}-mysql" sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" mysql -ulab5 --default-character-set=utf8mb4 lab5' < sql/mysql.sql

docker exec "${LAB_PREFIX}-mysql" sh -c \
  'MYSQL_PWD="$MYSQL_PASSWORD" mysql -ulab5 --default-character-set=utf8mb4 lab5 -e "SELECT * FROM student_record;"'

## 3
docker create --name "${LAB_PREFIX}-app-private" \
  --hostname "${LAB_PREFIX}-app-private" \
  --network "public-net-${LAB_PREFIX}" \
  --env-file app-private.env \
  -p 127.0.0.1:8080:8080 \
  "lab5-app:${LAB_PREFIX}"

docker network connect "private-net-${LAB_PREFIX}" "${LAB_PREFIX}-app-private"
docker start "${LAB_PREFIX}-app-private"

docker network inspect "public-net-${LAB_PREFIX}" "private-net-${LAB_PREFIX}"
docker inspect "${LAB_PREFIX}-app-private" --format '{{json .NetworkSettings.Networks}}'
docker inspect "${LAB_PREFIX}-mysql" --format '{{json .HostConfig.PortBindings}}'
docker exec "${LAB_PREFIX}-app-private" getent hosts mysql_db

## 4
docker network disconnect "private-net-${LAB_PREFIX}" "${LAB_PREFIX}-app-private"

docker network connect "private-net-${LAB_PREFIX}" "${LAB_PREFIX}-app-private"

docker stop "${LAB_PREFIX}-app-private" "${LAB_PREFIX}-mysql"

## 5
docker volume create "${LAB_PREFIX}-postgres-data"

docker run -d --name "${LAB_PREFIX}-postgres" \
  --network host \
  --env-file postgres.env \
  -v "${LAB_PREFIX}-postgres-data:/var/lib/postgresql/data" \
  postgres:17-alpine

docker logs --tail 60 "${LAB_PREFIX}-postgres"
docker exec "${LAB_PREFIX}-postgres" pg_isready -h 127.0.0.1 -p 5432 -U lab5 -d lab5

docker exec -i "${LAB_PREFIX}-postgres" psql -U lab5 -d lab5 -v ON_ERROR_STOP=1 < sql/postgres.sql
docker exec "${LAB_PREFIX}-postgres" psql -U lab5 -d lab5 -c 'SELECT * FROM student_record;'
Get-NetTCPConnection -State Listen -LocalPort 5432

docker create --name "${LAB_PREFIX}-app-host" \
  --hostname "${LAB_PREFIX}-app-host" \
  --network "public-net-${LAB_PREFIX}" \
  --env-file app-host.env \
  --add-host pg_db:host-gateway \
  -p 127.0.0.1:8080:8080 \
  "lab5-app:${LAB_PREFIX}"

docker start "${LAB_PREFIX}-app-host"

docker inspect "${LAB_PREFIX}-app-host" --format '{{json .NetworkSettings.Networks}}'
docker inspect "${LAB_PREFIX}-postgres" --format '{{.HostConfig.NetworkMode}}'
docker inspect "${LAB_PREFIX}-postgres" --format '{{json .HostConfig.PortBindings}}'
docker exec "${LAB_PREFIX}-app-host" cat //etc/hosts
docker network inspect bridge --format '{{json .IPAM.Config}}'

docker stop "${LAB_PREFIX}-postgres"

docker start "${LAB_PREFIX}-postgres"
docker exec "${LAB_PREFIX}-postgres" pg_isready -h 127.0.0.1 -p 5432 -U lab5 -d lab5

## 6
docker stop "${LAB_PREFIX}-app-host" "${LAB_PREFIX}-postgres"

docker rm "${LAB_PREFIX}-app-private" "${LAB_PREFIX}-mysql" \ "${LAB_PREFIX}-app-host" "${LAB_PREFIX}-postgres"

docker network rm "public-net-${LAB_PREFIX}" "private-net-${LAB_PREFIX}"

docker volume rm "${LAB_PREFIX}-mysql-data" "${LAB_PREFIX}-postgres-data"

docker ps -a
docker network ls
docker volume ls