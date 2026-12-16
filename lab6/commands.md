## 1
Get-NetTCPConnection -State Listen -LocalPort 80,443 -ErrorAction SilentlyContinue

Add-Content -Path "$env:SystemRoot\System32\drivers\etc\hosts" -Value "`n127.0.0.1 docker-compose.loc"

docker version
docker compose version
git clone --depth 1 https://github.com/lisnayk/znu-lab-starters.git /tmp/znu-lab-starters
cp -R /tmp/znu-lab-starters/conteinerization/labs/06-compose/starter lab6
cd lab6

## 2
docker build -t lab6-python-check ./python_app
docker run -d --rm --name lab6-python-check -p 127.0.0.1:5050:5000 lab6-python-check
curl http://127.0.0.1:5050/articles
### output
[{"description":"This is a short description of the first article.","image":"https://picsum.photos/id/1/300/200","title":"First Article"},{"description":"This is a short description of the second article.","image":"https://picsum.photos/id/11/300/200","title":"Second Article"},{"description":"This is a short description of the third article.","image":"https://picsum.photos/id/20/300/200","title":"Third Article"}]
(.venv)

docker stop lab6-python-check
docker image rm lab6-python-check

## 4
docker compose config
docker compose up certboot frontend-build
docker compose ps --all
MSYS_NO_PATHCONV=1 docker run --rm -v lab6_certs:/data alpine:3.22 ls -l /data
MSYS_NO_PATHCONV=1 docker run --rm -v lab6_frontend-dist:/data alpine:3.22 ls -l /data

## 5
docker compose up -d --build python-app php-app mysql
docker compose ps
docker compose logs mysql

## 6
docker compose down
docker compose up -d --build
docker compose ps --all

## 7
curl -k https://docker-compose.loc/api/articles
curl -k https://docker-compose.loc/api/users
curl -I http://docker-compose.loc

## 8
docker compose exec web getent hosts mysql; echo "код завершення: $?"
docker compose exec php-app getent hosts mysql
docker compose ps

## 9
### 1
docker compose exec mysql mysql -u app -p mydb

INSERT INTO users (username, email) VALUES ('lab6-test', 'test@example.com');
exit

### 2
docker compose down
docker compose up -d --wait
curl -k https://docker-compose.loc/api/users

### 3
docker compose down --volumes
docker compose up -d --wait
curl -k https://docker-compose.loc/api/users

## 10
### 1
docker compose down --volumes
docker image rm lab6-python-app
docker compose ps --all
docker volume ls --filter label=com.docker.compose.project=lab6

### 2
git status
git add compose.yaml python_app/Dockerfile frontend/src/App.vue php_app/init/db.sql .env.example commands.md
git commit -m "Complete lab 6: Docker Compose"
git push
