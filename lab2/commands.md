### Comands

 1. docker run -d -p 8080:80 --name heorhii-webserver caddy:2.11
 2. docker ps
 3. curl -i http://localhost:8080
 4. docker run -d --name heorhii-database redis:8.2
 5. docker logs heorhii-database
 6. docker run -it --name heorhii-os debian:13 //bin/bash
    ls /
    cat /etc/os-release
    exit
 7. docker run -d --name heorhii-os-d debian:13 sleep infinity
 8. docker exec -it heorhii-os-d //bin/bash
    ls /
    exit
 10. docker ps
 11. docker ps -a
 12. docker stop heorhii-webserver
 13. docker rm heorhii-webserver
 14. docker stop heorhii-database heorhii-os-d
 15. docker rm heorhii-database heorhii-os heorhii-os-d
 16. docker rmi caddy:2.11 redis:8.2 debian:13
 17. docker ps -a
 18. docker images