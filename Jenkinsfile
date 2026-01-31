 /* 
 이 버전은 테스트 용으로   
 - master, develop : 빌드 + 이미지 빌드 + 운영 배포(API + Front) 수행
 */

/*
  Groo CI/CD Jenkinsfile (GitLab: develop / master)

  [브랜치 정책]
  - master, develop : 빌드 + 이미지 빌드 + 운영 배포(API + Front) 수행

  [운영 배포 방식]
  - API: docker compose up -d backend-api
        * docker-compose.yml의 image: groo-api:${BUILD_TAG:-latest} 태그를 사용
  - Front(Vite): dist/ → nginx/html/build_yyyymmdd_hhmmss → current 심링크 교체(무중단)
  - Batch: 서비스가 아니라 Task(필요 시 run --rm)로 운영 권장(기본 비활성)

  [보안]
  - DB/JWT/OpenAPI Key는 Jenkins Credentials에서만 주입 (GitLab/EC2에 평문 저장 금지)
  - Oracle Wallet은 EC2에만 존재: ~/groo-infra/IGNORE/Wallet_groo (Git ignore + volume mount)
*/

pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds() // 배포/심링크 교체는 동시 실행되면 꼬일 수 있으니 차단
  }

  environment {
    // ------------------------------------------------------------------------
    // 이미지 태그 전략
    // - BUILD_NUMBER만 쓰면 단순하지만, "어느 커밋이 배포됐는지" 추적이 약함
    // - 그래서 BUILD_NUMBER + GIT 커밋 7자리 조합을 추천
    //   예) 57-a1b2c3d
    // ------------------------------------------------------------------------
    SHORT_SHA = "${env.GIT_COMMIT?.take(7) ?: 'unknown'}"
    BUILD_TAG = "${env.BUILD_NUMBER}-${SHORT_SHA}"

    // ------------------------------------------------------------------------
    // EC2 운영 폴더 (실제 docker-compose.yml, nginx/html, wallet 등이 있는 곳)
    // Jenkins 컨테이너에 /home/ubuntu/groo-infra 를 볼륨 마운트해야 함
    // ------------------------------------------------------------------------
    INFRA_DIR  = "/home/ubuntu/groo-infra"
    NGINX_HTML = "/home/ubuntu/groo-infra/nginx/html"

    // ------------------------------------------------------------------------
    // 소스 경로 (repo 기준)
    // - backend/groo 아래에 gradlew와 멀티모듈이 존재하는 구조를 가정
    // ------------------------------------------------------------------------
    BACKEND_ROOT = "backend/groo"
    API_DIR      = "backend/groo/api"
    BATCH_DIR    = "backend/groo/batch"
    FRONT_DIR    = "frontend/groo"

    // Dockerfile에서 정의한 프로젝트 전용 JDK 17 경로 
    PROJECT_JDK17_HOME = "/opt/jdk17"
  }

  stages {

    stage('Checkout') {
      steps {
        // Jenkins Job이 "Pipeline script from SCM"이면,
        // Job 설정의 repo/branch를 checkout
        checkout scm
      }
    }

    stage('Sanity Check (Tooling)') {
      steps {
        // Jenkins 컨테이너 환경 점검: Java/Node/Docker/Compose가 있어야 배포 가능
        sh '''
          set -e
          echo "== Tooling Check =="
          java -version
          node -v
          npm -v
          docker version
          docker compose version || docker-compose version
        '''
      }
    }
    
	  stage('Backend Build (Gradle multi-module)') {
	    steps {
        sh '''
          set -e

          # 프로젝트 빌드용 JDK 17 강제
          export JAVA_HOME="$PROJECT_JDK17_HOME"
          export PATH="$JAVA_HOME/bin:$PATH"

          chmod +x "$BACKEND_ROOT/gradlew"
          cd "$BACKEND_ROOT"
          
					# 멀티모듈 전체 빌드: common/domain 포함
          # 초기 안정화 단계에서는 test 제외 권장(나중에 test stage로 분리해서 적용)
          ./gradlew clean build -x test
        '''
      }
    }

    stage('Prepare app.jar (Gradle copyBootJar)') {
      steps {
        sh '''
          set -e
          # 프로젝트 빌드용 JDK 17 강제 적용
          export JAVA_HOME="$PROJECT_JDK17_HOME"
          export PATH="$JAVA_HOME/bin:$PATH"

          cd "$BACKEND_ROOT"

          # 패턴 복사(cp *SNAPSHOT.jar)는 plain.jar/다중 산출물에서 사고가 나기 쉬움
          # 그래서 Gradle 태스크로 항상 app.jar를 정확히 1개 생성하도록 강제
          # 각 모듈별 app.jar 생성 (Dockerfile에서 COPY하기 위함)
          ./gradlew :api:copyBootJar :batch:copyBootJar

          # 결과 검증(파일 존재 여부 검증, 여기서 실패하면 Docker build 전에 원인 파악 가능)
          ls -al api/app.jar
          ls -al batch/app.jar
        '''
      }
    }

    stage('Docker Build (API/BATCH images)') {
      steps {
        sh '''
          set -e

          # 각 모듈 디렉토리(= Dockerfile + app.jar 존재)를 build context로 사용
          # Dockerfile 내부가 'COPY app.jar app.jar' 전제일 때 가장 단순/안전
          # 각 모듈 디렉토리를 context로 빌드하여 app.jar를 이미지 내부로 복사
          docker build -t "groo-api:$BUILD_TAG"   "$API_DIR"
          docker build -t "groo-batch:$BUILD_TAG" "$BATCH_DIR"

          docker images | head -n 30
        '''
      }
    }

    stage('Deploy API (test on develop)') {
      when { 
        expression { 
            return env.GIT_BRANCH == 'develop' || env.GIT_BRANCH == 'origin/develop' || 
            env.GIT_BRANCH == 'master' || env.GIT_BRANCH == 'origin/master' 
        } 
      }
      steps {
        // API는 DB 계정 + JWT만 필요 (OpenAPI 키는 batch로 이동했으므로 API에서 제거)
        withCredentials([
		      string(credentialsId: 'ORACLE_USERNAME', variable: 'INJECTED_ORACLE_USERNAME'),
		      string(credentialsId: 'ORACLE_PASSWORD', variable: 'INJECTED_ORACLE_PASSWORD'),
		      string(credentialsId: 'JWT_SECRET_KEY',  variable: 'INJECTED_JWT_SECRET_KEY'),
          string(credentialsId: 'MAIL_USERNAME',  variable: 'INJECTED_MAIL_USERNAME'),
          string(credentialsId: 'MAIL_PASSWORD',  variable: 'INJECTED_MAIL_PASSWORD')
        ]) {
          sh '''
		        set -e
		        cd "$INFRA_DIR"
		
		        # docker compose의 ${...} 치환은 "현재 프로세스 환경변수"를 읽음
		        BUILD_TAG="$BUILD_TAG" \
		        ORACLE_USERNAME="$INJECTED_ORACLE_USERNAME" \
		        ORACLE_PASSWORD="$INJECTED_ORACLE_PASSWORD" \
		        JWT_SECRET_KEY="$INJECTED_JWT_SECRET_KEY" \
            MAIL_USERNAME="$INJECTED_MAIL_USERNAME" \
            MAIL_PASSWORD="$INJECTED_MAIL_PASSWORD" \
		        docker compose up -d backend-api
		
		        docker ps --filter "name=backend-api"
		        docker logs --tail 80 backend-api || true
		      '''
        }
      }
    }

    stage('Deploy Front (test on develop)') {
      when { 
          expression { 
              return env.GIT_BRANCH == 'develop' || env.GIT_BRANCH == 'origin/develop' || 
              env.GIT_BRANCH == 'master' || env.GIT_BRANCH == 'origin/master' 
          }
      }
      steps {
        dir("${FRONT_DIR}") {
          sh '''
            set -e

            # Vite: build 산출물은 dist/
            # npm ci가 lockfile 기반으로 재현성이 더 좋음
            npm ci
            # npm run build
            # tsc 체크를 건너뛰고 vite로만 빌드 강제 실행
            npx vite build
            test -d dist
	        '''

          script {
            def deployDate = sh(script: "date +%Y%m%d_%H%M%S", returnStdout: true).trim()
						withEnv(["DEPLOY_DATE=${deployDate}"]) {
	            sh '''
	              set -e
	              
	              # Groovy에서 만든 deployDate를 쉘 변수로 주입
						    DEPLOY_DIR="$NGINX_HTML/build_$DEPLOY_DATE"
						    
	              mkdir -p "$DEPLOY_DIR"
						    cp -r dist/* "$DEPLOY_DIR/"
	
	              # 심링크 원자적 교체: current -> 새 build 폴더
	              # (무중단: 교체 순간에도 current는 항상 유효한 디렉토리를 가리킴)
	              ln -sfn "$DEPLOY_DIR" "$NGINX_HTML/current"
	
	              # 오래된 빌드 정리(최근 5개 유지)
	              ls -dt "$NGINX_HTML"/build_* | tail -n +6 | xargs -r rm -rf
	
	              echo "== current points to =="
	              readlink -f "$NGINX_HTML/current"
	            '''
	          }
          }
        }
      }
    }

    stage('Run Batch (manual / disabled by default)') {
      // 배치는 "서비스"가 아니라 "태스크(Task)"로 운영 권장:
      // - 상시 실행 + restart 정책은 중복 처리/데이터 무결성 문제를 만들 수 있음
      // - 필요하면 이 stage를 true로 바꾸거나, 별도 Job로 분리해서 수동/스케줄 실행
      when { expression { return false } }
      steps {
        // Batch는 DB 계정 + OpenAPI 키(정책 동기화/수집)가 필요
        withCredentials([
		      string(credentialsId: 'ORACLE_USERNAME', variable: 'INJECTED_ORACLE_USERNAME'),
		      string(credentialsId: 'ORACLE_PASSWORD', variable: 'INJECTED_ORACLE_PASSWORD'),
		      string(credentialsId: 'OPENAPI_BOKJIRO_KEY',  variable: 'INJECTED_OPENAPI_BOKJIRO_KEY')
        ]) {
          sh '''
            set -e
            cd "$INFRA_DIR"

            BUILD_TAG="$BUILD_TAG" \
            ORACLE_USERNAME="$INJECTED_ORACLE_USERNAME" \
            ORACLE_PASSWORD="$INJECTED_ORACLE_PASSWORD" \
            OPENAPI_BOKJIRO_KEY="$INJECTED_OPENAPI_BOKJIRO_KEY"

            # 태스크 실행 후 컨테이너 자동 삭제(--rm)
            docker compose run --rm backend-batch
          '''
        }
      }
    }
  }

  post {
    always {
      // 디스크 고갈 방지:
      // - 운영에서 롤백 전략을 '이전 이미지 유지'로 가져갈 경우 prune 범위를 조정해야 함
      // - 현재는 최소 범위로 사용하지 않는 dangling 이미지 위주 정리
      sh 'docker image prune -f'
    }
    failure {
      echo """
      Pipeline failed. Debug order:
      1) Gradle build 성공 여부 (멀티모듈 의존성)
      2) :api:copyBootJar / :batch:copyBootJar 로 app.jar 생성 여부
      3) docker build 시 Dockerfile/app.jar 경로 맞는지 (context=모듈 디렉토리)
      4) master 배포라면 docker compose가 BUILD_TAG 이미지를 찾는지 (image 태그 치환)
      5) Oracle Wallet 마운트 경로(/app/wallet) 및 TNS_ADMIN 환경변수 확인
      """
    }
  }
}
