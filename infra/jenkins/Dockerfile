# 1. JDK 17이 이미 포함된 베이스 이미지 사용
FROM jenkins/jenkins:lts-jdk17

USER root

# 2. 필수 패키지 설치
RUN apt-get update && apt-get install -y \
    wget \
    curl \
    ca-certificates \
    && apt-get clean

# 3. Node.js 24 LTS 설치
RUN wget https://nodejs.org/dist/v24.13.0/node-v24.13.0-linux-x64.tar.gz -O node.tar.gz && \
    mkdir -p /opt/node && \
    tar -xzf node.tar.gz -C /opt/node --strip-components=1 && \
    rm node.tar.gz

# 4. Docker CLI 설치
RUN wget https://download.docker.com/linux/static/stable/x86_64/docker-29.1.5.tgz -O docker.tgz && \
    tar -xzf docker.tgz && \
    mv docker/* /usr/bin/ && \
    rm -rf docker docker.tgz

# 5. 권한 해결: docker 그룹 생성 및 jenkins 사용자 추가
# GID는 docker-compose에서 환경변수로 넘겨받은 값을 사용할 수도 있지만, 
# 여기서는 그룹 생성만 해두고 실행 시점에 소켓 권한을 조정.
RUN groupadd -f -r docker && \
    usermod -aG docker jenkins

# 6. 환경 변수 설정
ENV NODE_HOME=/opt/node
ENV PATH=$NODE_HOME/bin:$PATH

# 다시 jenkins 사용자로 전환
USER jenkins