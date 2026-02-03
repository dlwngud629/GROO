# jenkins Dockerfile(gitlab infra/jenkins내와 ec2 내에도 위치)

# JDK 21이 포함된 최신 LTS 이미지로 변경 (경고 해결의 핵심)
# "2026년 3월 31일" 이후로 젠킨스 실행 환경에서 Java 17 지원을 종료
FROM jenkins/jenkins:lts-jdk21

USER root

# 필수 패키지 설치
# - wget/curl: 파일 다운로드용
# - ca-certificates: HTTPS 보안 연결용
# - gnupg/lsb-release: 외부 저장소 추가 및 보안 검증용 (권장)
RUN apt-get update && apt-get install -y \
    wget \
    curl \
    ca-certificates \
    gnupg \
    lsb-release \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*
    
# 프로젝트 빌드 전용 JDK 17 설정
# 특정 버전의 JDK를 다운로드하여 /opt/jdk17에 압축 해제
RUN wget https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.18+8/OpenJDK17U-jdk_x64_linux_hotspot_17.0.18_8.tar.gz -O jdk17.tar.gz && \
    mkdir -p /opt/jdk17 && \
    tar -xzf jdk17.tar.gz -C /opt/jdk17 --strip-components=1 && \
    rm jdk17.tar.gz

# Node.js 24 LTS 설치
RUN wget https://nodejs.org/dist/v24.13.0/node-v24.13.0-linux-x64.tar.gz -O node.tar.gz && \
    mkdir -p /opt/node && \
    tar -xzf node.tar.gz -C /opt/node --strip-components=1 && \
    rm node.tar.gz

# Docker CLI 및 Compose v5.0.2 설치 (최적화 버전)
RUN \
    # 1. Docker CLI 바이너리 설치 \
    # 정적 바이너리를 다운로드 \
    wget https://download.docker.com/linux/static/stable/x86_64/docker-29.1.5.tgz -O docker.tgz && \
    # 압축 해제 \
    tar -xzf docker.tgz && \
    # 모든 도커 실행 파일을 /usr/bin 경로로 이동 \
    mv docker/* /usr/bin/ && \
    # 설치에 사용된 임시 폴더와 압축 파일을 삭제 (용량 최적화) \
    rm -rf docker docker.tgz && \
    \
    # 2. Docker Compose V5 플러그인 설치 \
    # 플러그인이 위치할 표준 디렉토리를 생성 \
    mkdir -p /usr/local/lib/docker/cli-plugins && \
    # GitHub에서 v5.0.2 리눅스용 바이너리를 다운로드 \
    curl -SL https://github.com/docker/compose/releases/download/v5.0.2/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose && \
    # 다운로드한 파일에 실행 권한을 부여 \
    chmod +x /usr/local/lib/docker/cli-plugins/docker-compose && \
    \
    # 3. 하위 호환성 설정 \
    # 'docker-compose' (하이픈 포함) 명령어도 작동하도록 심볼릭 링크를 생성 \
    ln -s /usr/local/lib/docker/cli-plugins/docker-compose /usr/bin/docker-compose

# 권한 해결: docker 그룹 생성 및 jenkins 사용자 추가
# GID는 docker-compose에서 환경변수로 넘겨받은 값을 사용할 수도 있지만, 
# 여기서는 그룹 생성만 해두고 실행 시점에 소켓 권한을 조정.
RUN groupadd -f -r docker && \
    usermod -aG docker jenkins

# 환경 변수 설정
ENV NODE_HOME=/opt/node
# PATH에는 추가하지 않음 
# -> PATH에 추가하면 젠킨스 시스템 자바(21)와 꼬일 수 있으므로, 변수만 선언.
ENV PROJECT_JDK17_HOME=/opt/jdk17
ENV PATH=$NODE_HOME/bin:$PATH

# 다시 jenkins 사용자로 전환
USER jenkins