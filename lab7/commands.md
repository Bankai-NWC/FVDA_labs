## 1
git clone --depth 1 https://github.com/lisnayk/znu-lab-starters.  
git /tmp/znu-lab-starters  
cp -R /tmp/znu-lab-starters/conteinerization/labs/07-swarm/  starter lab7  
cd lab7  

## 2
1.
chmod 600 ~/Downloads/labsuser.pem  
ssh -i ~/Downloads/labsuser.pem ubuntu@34.224.222.18

2.
chmod 600 ~/Downloads/labsuser.pem  
ssh -i ~/Downloads/labsuser.pem ubuntu@98.88.19.34

3.
chmod 600 ~/Downloads/labsuser.pem  
ssh -i ~/Downloads/labsuser.pem ubuntu@54.83.110.189

## 3
cloud-init status --wait  
id -nG | grep -w docker  
docker --version  
docker ps  

## 4
PRIVATE_IP=$(hostname -I | awk '{print $1}')  
echo "$PRIVATE_IP"  
docker swarm init --advertise-addr "$PRIVATE_IP"

docker swarm join --token SWMTKN-1-6di7bk5boduo324h1urqgucx3fexvahqtos9nxc0xoxphtgp10-dmyo15h1b5lgg7ohtr4d4es89 172.31.20.249:2377

## 5
ssh -i /c/Users/zhora/Downloads/labsuser.pem ubuntu@34.224.222.18 "mkdir -p ~/lab7"  
scp -i /c/Users/zhora/Downloads/labsuser.pem compose.yaml nginx.conf app.py ubuntu@34.224.222.18:~/lab7/

cd ~/lab7
docker stack deploy -c compose.yaml lab7

docker stack services lab7
docker service ps --no-trunc lab7_proxy
docker service ps --no-trunc lab7_web
docker service ps --no-trunc lab7_redis

## 6
curl -I http://34.224.222.18/
for i in 1 2 3 4 5 6; do curl -s http://34.224.222.18/; echo ""; done

## 7
docker node update --availability drain ip-172-31-23-80
docker node ls
docker service ps lab7_web

docker node update --availability active ip-172-31-23-80
docker node ls

docker service scale lab7_web=4
docker service ps lab7_web

docker service update --env-add APP_VERSION=2.0 lab7_web
docker service ps lab7_web

docker service rollback lab7_web
docker service ps lab7_web
for i in 1 2 3 4; do curl -s http://<MANAGER_PUBLIC_IP>/; echo ""; done

docker stack rm lab7
docker stack ls
docker service ls

-На lab7-worker-1 та lab7-worker-2:
docker swarm leave

-На lab7-manager-1:
docker swarm leave --force
