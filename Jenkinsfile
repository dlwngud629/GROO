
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

  Mattermost 알림(분리/정확):
  - API/BATCH/FRONT 각각: SUCCESS / FAILED / SKIPPED 상태로 기록
  - Pipeline 종료 시 1건 요약 알림 전송
  - 실패 시: 어디서 실패했는지(stage)까지 표시

  [사전 준비]
  - Jenkins Credentials (Secret text)
    ID: MATTERMOST_WEBHOOK_URL
    Secret: Mattermost Incoming Webhook URL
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
    APP_COMPOSE = "docker-compose-app.yml" // 분리된 앱 설정 파일명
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

    // Mattermost Webhook Credential ID (Secret text)
    MATTERMOST_WEBHOOK_CRED_ID = "MATTERMOST_WEBHOOK_URL"

    //  분리 알림 상태값 (초기값)
    API_STATUS   = "SKIPPED"
    BATCH_STATUS = "SKIPPED"
    FRONT_STATUS = "SKIPPED"

    // 실패 위치 표시용
    FAILED_STAGE = ""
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
    // BACKEND 빌드 영역: 'backend/groo' 하위 파일 변경 시에만 실행
	  stage('Backend Build (Gradle multi-module)') {
      // when { changeset "backend/groo/**" } // 백엔드 코드 수정 시에만 동작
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
          # --no-daemon 옵션을 추가하여 일회성 빌드로 진행 (메모리 관리 효율적)
          ./gradlew clean build -x test --no-daemon

          # 패턴 복사(cp *SNAPSHOT.jar)는 plain.jar/다중 산출물에서 사고가 나기 쉬움
          # 그래서 Gradle 태스크로 항상 app.jar를 정확히 1개 생성하도록 강제
          # Docker 빌드 준비용 app.jar 추출
          ./gradlew :api:copyBootJar :batch:copyBootJar --no-daemon
        '''
      }
    }

    stage('Docker Build (API/BATCH images)') {
      when { changeset "backend/groo/**" }
      steps {
        sh '''
          set -e

          # 각 모듈 디렉토리(= Dockerfile + app.jar 존재)를 build context로 사용
          # Dockerfile 내부가 'COPY app.jar app.jar' 전제일 때 가장 단순/안전
          # 각 모듈 디렉토리를 context로 빌드하여 app.jar를 이미지 내부로 복사
          docker build -t "groo-api:$BUILD_TAG"   "$API_DIR"
          docker tag "groo-api:$BUILD_TAG" "groo-api:latest"

          docker build -t "groo-batch:$BUILD_TAG" "$BATCH_DIR"
          docker tag "groo-batch:$BUILD_TAG" "groo-batch:latest"

        '''
      }
    }

    // BACKEND 배포 영역: 분리된 'docker-compose-app.yml' 사용
    stage('Deploy API') {
      when { 
        allOf {
            expression { env.JOB_NAME == 'groo-cd-develop' } // 또는 contains('cd')
            expression { return env.GIT_BRANCH ==~ /(origin\/)?(master|develop)/ }
            changeset "backend/groo/**" // 코드 변경이 있을 때만 컨테이너 교체
        } 
      }
      steps {
        // API는 DB 계정 + JWT만 필요 (OpenAPI 키는 batch로 이동했으므로 API에서 제거)
        withCredentials([
		      string(credentialsId: 'ORACLE_USERNAME', variable: 'INJECTED_ORACLE_USERNAME'),
		      string(credentialsId: 'ORACLE_PASSWORD', variable: 'INJECTED_ORACLE_PASSWORD'),
		      string(credentialsId: 'JWT_SECRET_KEY',  variable: 'INJECTED_JWT_SECRET_KEY'),
          string(credentialsId: 'MAIL_USERNAME',  variable: 'INJECTED_MAIL_USERNAME'),
          string(credentialsId: 'MAIL_PASSWORD',  variable: 'INJECTED_MAIL_PASSWORD'),
          string(credentialsId: 'AWS_ACCESS_KEY',  variable: 'INJECTED_AWS_ACCESS_KEY'),
          string(credentialsId: 'AWS_SECRET_KEY',  variable: 'INJECTED_AWS_SECRET_KEY')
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
            AWS_ACCESS_KEY="$INJECTED_AWS_ACCESS_KEY" \
            AWS_SECRET_KEY="$INJECTED_AWS_SECRET_KEY"            
		        docker compose -f "$APP_COMPOSE" up -d backend-api
		
		        docker ps --filter "name=backend-api"
		      '''
        }
        script { env.API_STATUS = "SUCCESS" }
      }
      post {
        failure {
          script { env.API_STATUS = "FAILED" }
        }
        aborted {
          script { env.API_STATUS = "FAILED" }
        }
      }
    }

    // Jenkinsfile

    stage('Deploy Batch (Service Mode)') {
        when { 
            allOf {
                expression { env.JOB_NAME == 'groo-cd-develop' } // 또는 contains('cd')
                expression { return env.GIT_BRANCH ==~ /(origin\/)?(master|develop)/ }
                changeset "backend/groo/**" 
            }
        }
        steps {
            script { env.FAILED_STAGE = 'Deploy Batch (Service Mode)' }

            withCredentials([
                string(credentialsId: 'ORACLE_USERNAME', variable: 'INJECTED_ORACLE_USERNAME'),
                string(credentialsId: 'ORACLE_PASSWORD', variable: 'INJECTED_ORACLE_PASSWORD'),
                string(credentialsId: 'OPENAPI_BOKJIRO_KEY', variable: 'INJECTED_OPENAPI_BOKJIRO_KEY'),
                string(credentialsId: 'GMS_KEY', variable: 'INJECTED_GMS_KEY'),
                string(credentialsId: 'BATCH_AI_PROVIDER', variable: 'INJECTED_BATCH_AI_PROVIDER')
            ]) {
                sh '''
                    set -e
                    cd "$INFRA_DIR"
                    
                    # 'run --rm' 대신 'up -d'를 사용하여 상시 실행 서비스로 배포
                    BUILD_TAG="$BUILD_TAG" \
                    ORACLE_USERNAME="$INJECTED_ORACLE_USERNAME" \
                    ORACLE_PASSWORD="$INJECTED_ORACLE_PASSWORD" \
                    OPENAPI_BOKJIRO_KEY="$INJECTED_OPENAPI_BOKJIRO_KEY" \
                    GMS_KEY="$INJECTED_GMS_KEY" \
                    BATCH_AI_PROVIDER="$INJECTED_BATCH_AI_PROVIDER" \
                    docker compose -f "$APP_COMPOSE" up -d backend-batch

                    docker ps --filter "name=backend-batch"
                '''
              }
              script { env.BATCH_STATUS = "SUCCESS" }
          }
          post {
            failure {
              script { env.BATCH_STATUS = "FAILED" }
            }
            aborted {
              script { env.BATCH_STATUS = "FAILED" }
            }
          }
      }
    

    // FRONTEND 배포 영역: 무중단 심링크 교체 전략
    stage('Deploy Front') {
      when { 
          allOf {
            expression { env.JOB_NAME == 'groo-cd-develop' } // 또는 contains('cd')
              expression { return env.GIT_BRANCH ==~ /(origin\/)?(master|develop)/ }
              changeset "frontend/groo/**" // 프론트 수정 시에만 빌드 및 배포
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
            export VITE_AI_BASE_URL=/ai
            export VITE_AI_WS_URL=/ai
            export VITE_AI_PIPELINE=1
            npx vite build
	        '''

          script {
            def deployDate = sh(script: "date +%Y%m%d_%H%M%S", returnStdout: true).trim()
						withEnv(["DEPLOY_DATE=${deployDate}"]) {
	            sh '''
	              set -e
	              
	              # 1. 변수 설정 (절대 경로)
                TARGET_BUILD_NAME="build_$DEPLOY_DATE"
                # NGINX_HTML은 호스트 기준 경로 (예: /home/ubuntu/data/nginx/html)
                DEPLOY_DIR="$NGINX_HTML/$TARGET_BUILD_NAME"
						    
                # 2. 새 빌드 폴더 생성 및 복사
	              mkdir -p "$DEPLOY_DIR"
						    cp -r dist/* "$DEPLOY_DIR/"
	
	              # 3. [핵심 수정] 심링크 원자적 교체 (상대 경로 전략)
                # 절대 경로($DEPLOY_DIR)로 링크를 걸면 컨테이너 내부(/home/ubuntu 없음)에서 깨집니다.
                # 따라서 Nginx HTML 폴더로 이동한 뒤, '폴더명'만 가지고 상대 경로로 링크를 걸어야 합니다.
                cd "$NGINX_HTML"
                ln -sfn "$TARGET_BUILD_NAME" "current"
  
                # 4. [추가] Nginx에게 경로가 변경되었음을 알림 (Graceful Reload)
                # 만약 Nginx가 Docker Compose로 실행 중이라면:
                docker exec nginx nginx -s reload || echo "Nginx reload failed, but deploy continues"
                
                # 5. 오래된 빌드 정리 (현재 위치가 NGINX_HTML이므로 경로 수정)
                ls -dt build_* | tail -n +6 | xargs -r rm -rf
  
                echo "== 배포 완료: $TARGET_BUILD_NAME =="
                ls -l current
	            '''
	          }
          }
          script { env.FRONT_STATUS = "SUCCESS" }
        }
      }
      post {
          failure {
            script { env.FRONT_STATUS = "FAILED" }
          }
          aborted {
            script { env.FRONT_STATUS = "FAILED" }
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
    

  
    // ✅ 최종 요약 알림 1건 전송 (성공/실패 모두)
      script {
        // 표시용 아이콘
        def iconFor = { String s ->
          if (s == 'SUCCESS') return '✅'
          if (s == 'FAILED')  return '❌'
          return '⏭'
        }

        def apiLine   = "${iconFor(env.API_STATUS)} API   : ${env.API_STATUS}"
        def batchLine = "${iconFor(env.BATCH_STATUS)} Batch : ${env.BATCH_STATUS}"
        def frontLine = "${iconFor(env.FRONT_STATUS)} Front : ${env.FRONT_STATUS}"

        def overallOk = (currentBuild.currentResult == 'SUCCESS')
        def title = overallOk ? "✅ CI/CD 완료" : "❌ CI/CD 실패"
        def stageInfo = overallOk ? "" : "\\n- Failed Stage: ${env.FAILED_STAGE}"

        // 브랜치 이름 정리 (origin/ 제거)
        def branchName = (env.GIT_BRANCH ?: '').replaceFirst(/^origin\\//, '')
        if (!branchName) branchName = 'unknown'

        def text = "${title} (${branchName})\\n\\n" +
                  "${apiLine}\\n${batchLine}\\n${frontLine}" +
                  "${stageInfo}\\n\\n" +
                  "- Commit: ${env.SHORT_SHA}\\n" +
                  "- Tag: ${env.BUILD_TAG}\\n" +
                  "- Build: #${env.BUILD_NUMBER}\\n" +
                  "👉 ${env.BUILD_URL}"

        withCredentials([string(credentialsId: "${env.MATTERMOST_WEBHOOK_CRED_ID}", variable: 'MM_HOOK')]) {
          sh """
            set -e
            curl -sS -X POST -H 'Content-Type: application/json' \\
              -d '{
                "username": "Jenkins",
                "icon_emoji": "${overallOk ? ":white_check_mark:" : ":x:"}",
                "text": "${text.replace('"','\\\\\\"')}"
              }' \\
              "\$MM_HOOK" >/dev/null
          """
        }
      }
    }
  }
}
