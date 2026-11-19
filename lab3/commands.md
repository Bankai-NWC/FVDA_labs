mkdir -p lab3/page
cd lab3
docker --version
docker info

## Продолжить с этого места
docker build -t bankainwc/ubuntu-apache2:1.0 .
docker images
docker run -d -p 8080:80 --name heorhii-web bankainwc/ubuntu-apache2:1.0
docker ps
curl -i http://localhost:8080

docker history bankainwc/ubuntu-apache2:1.0

docker login
docker push bankainwc/ubuntu-apache2:1.0

docker stop heorhii-web
docker rm heorhii-web
docker rmi bankainwc/ubuntu-apache2:1.0
docker pull bankainwc/ubuntu-apache2:1.0

## Другий образ
docker build -t bankainwc/ubuntu-apache2:1.1 page/
docker run -d -p 8080:80 --name heorhii-page bankainwc/ubuntu-apache2:1.1
curl -i http://localhost:8080
docker images

export AWS_ACCESS_KEY_ID=ASI....

export AWS_SECRET_ACCESS_KEY=AnQx....

export AWS_SESSION_TOKEN=IQo....

AWS_REGION="us-east-1"
LAB_ECR_REPOSITORY="lab3-heorhii-ubuntu-apache2"
LAB_AWS_ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
LAB_ECR_REGISTRY="${LAB_AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
LAB_ECR_IMAGE="${LAB_ECR_REGISTRY}/${LAB_ECR_REPOSITORY}:1.1"

aws ecr create-repository --region "$AWS_REGION" --repository-name "$LAB_ECR_REPOSITORY"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$LAB_ECR_REGISTRY"

docker tag bankainwc/ubuntu-apache2:1.1 "$LAB_ECR_IMAGE"
docker push "$LAB_ECR_IMAGE"

aws ecr describe-images --region "$AWS_REGION" --repository-name "$LAB_ECR_REPOSITORY" --image-ids imageTag=1.1 --query 'imageDetails[0].{Tag:imageTags, Digest:imageDigest}'

docker rmi "$LAB_ECR_IMAGE"
docker pull "$LAB_ECR_IMAGE"
docker image inspect "$LAB_ECR_IMAGE" --format '{{json .RepoDigests}}'
docker run -d -p 8081:80 --name heorhii-ecr "$LAB_ECR_IMAGE"
docker ps --filter name=heorhii-ecr
curl -i http://localhost:8081

docker stop heorhii-page heorhii-ecr
docker rm heorhii-page heorhii-ecr
docker ps -a

docker rmi "$LAB_ECR_IMAGE"
docker rmi bankainwc/ubuntu-apache2:1.1 bankainwc/ubuntu-apache2:1.0
docker images

aws ecr batch-delete-image --region "$AWS_REGION" --repository-name "$LAB_ECR_REPOSITORY" --image-ids imageTag=1.1
aws ecr delete-repository --region "$AWS_REGION" --repository-name "$LAB_ECR_REPOSITORY"
docker logout "$LAB_ECR_REGISTRY"