# 🌳 groo Backend

실시간 API와 배치 작업을 분리하고, 비즈니스 로직을 공통 Domain으로 통합하는 **멀티 모듈 구조**를 채택

---

## 1. 프로젝트 목적
- **역할 분리 명확화**: 팀원 간 작업 영역을 분리하여 충돌 방지
- **비즈니스 규칙 일원화**: 중복 로직 방지 및 데이터 무결성 확보
- **독립적 배포**: API 서버와 배치 서버의 독립적인 스케일링 및 배포
- **유지보수성**: 시스템 복잡도를 낮추고 확장성 확보

## 2. 전체 모듈 구조
```text
groo
├─ common   (라이브러리: 공통 유틸 및 기술적 인프라)
├─ domain   (라이브러리: 비즈니스 핵심 로직 및 DB 엔티티)
├─ api      (Spring Boot: 실시간 HTTP/WS 서비스)
└─ batch    (Spring Boot: 정기 작업 및 대량 데이터 처리)

groo/
├── gradle/
│   └── libs.versions.toml            # [중앙 관리] 라이브러리 버전 및 의존성 정의
├── build.gradle                      # [Root] 공통 설정 및 서브 프로젝트 관리
├── settings.gradle                   # [Root] 모듈(common, domain, api, batch) 등록
│
├── common/                           # [Layer 1] 순수 자바/공통 유틸 (Web 의존성 금지)
│   └── src/main/java/com/groo/common/
│       ├── error/
│       │   └── ErrorCode.java        # HTTP 상태코드를 int로 관리하는 에러 정의
│       ├── exception/
│       │   └── BasicException.java   # 전역 비즈니스 예외 (RuntimeException 상속)
│       ├── response/
│       │   └── ApiResult.java        # 공통 응답 포맷 (Success/Error)
│       └── util/
│           └── DateUtil.java         # 날짜 계산 등 순수 자바 유틸리티
│
├── domain/                           # [Layer 2] 데이터베이스 엔티티 및 핵심 로직
│   └── src/main/java/com/groo/domain/
│       ├── common/                   # 도메인 공통 (BaseEntity 등)
│       ├── member/                   # [회원 도메인]
│       │   ├── entity/               # Member, MemberIdentity
│       │   ├── repository/           # MemberRepository
│       │   └── service/              # MemberDomainService (중복 체크 등)
│       ├── policy/                   # [정책 도메인]
│       ├── chat/                     # [AI 대화 도메인]
│       ├── report/                   # [리포트 도메인]
│       ├── community/                # [게시판 도메인]
│       └── event/                    # [일정 도메인]
│
├── api/                              # [Layer 3] 웹 서비스 (Controller & DTO)
│   └── src/main/java/com/groo/api/
│       ├── domain/                   # 도메인별 기능 격리
│       │   ├── member/               # [회원 API]
│       │   │   ├── controller/       # MemberController
│       │   │   ├── service/          # MemberApiService (복합 로직 및 DTO 변환)
│       │   │   └── dto/              # MemberRequest, MemberResponse (도메인 전용)
│       │   ├── policy/               # [정책 API]
│       │   ├── chat/                 # [AI 대화 API]
│       │   └── ... (기타 도메인 동일)
│       ├── global/                   # 전역 설정
│       │   ├── config/               # SecurityConfig, SwaggerConfig, CorsConfig
│       │   ├── exception/            # GlobalExceptionHandler (Common에서 이동됨)
│       │   └── security/             # JwtTokenProvider, CustomUserDetailsService
│       └── ApiApplication.java
│
└── batch/                            # [Layer 4] 백그라운드 작업 (Crawling, Statistics)
    └── src/main/java/com/groo/batch/
        ├── domain/                   # 배치 전용 서비스 로직
        ├── job/                      # Spring Batch Job 설정
        │   ├── policy/
        │   │   └── PolicyCrawlingJobConfig.java # 정책 크롤링 배치
        │   └── report/
        │       └── ReportSummaryJobConfig.java   # 리포트 요약 배치
        ├── scheduler/                # 주기적 실행을 위한 스케줄러 (Quartz/Scheduling)
        └── BatchApplication.java
```

### 🚀 핵심 배포 원칙
- **Docker 배포 대상**: `api`, `batch` (독립 실행형 애플리케이션)
- **라이브러리 모듈**: `common`, `domain` (단독 실행 불가)
- **비즈니스 중심**: 모든 비즈니스 규칙은 반드시 `domain` 모듈에 위치

---

## 3. 각 모듈의 역할

### 🛠️ common 모듈
**"기술적인 공통 기능"**
- **포함**: API 응답 포맷(ApiResult), 비즈니스 예외 기본 클래스(BasicException), 에러 코드(ErrorCode), 유틸리티 클래스
- **🚫 금지**: Entity, Repository, 비즈니스 서비스 구현, Web 의존성(ControllerAdvice 등)

### 🏛️ domain 모듈
**"시스템의 심장부 및 비즈니스 중심"**
- **포함**: JPA Entity, Repository 인터페이스, 비즈니스 Service(상태 변경 및 제약 조건)
- **특징**: `api`와 `batch`가 공통으로 의존. Controller를 포함하지 않음.
- **Service 작성 기준** (하나라도 해당하면 domain에 작성):
  - `api`와 `batch`에서 공통으로 사용되는가?
  - 해당 로직이 없으면 데이터 정합성이 깨지는가?
  - 비즈니스 정책상 "왜 이렇게 해야 하는가"에 대한 설명이 필요한가?

### 🌐 api 모듈
**"실시간 요청 처리 관문"**
- **역할**: HTTP/WebSocket 요청 수신, 입력 값 검증, `domain` 서비스 호출, 응답(DTO) 변환
- **포함**: Controller, API 전용 DTO, Security 설정, **전역 예외 처리(GlobalExceptionHandler)**
- **🚫 금지**: 핵심 비즈니스 로직 구현, Entity 직접 조작 및 노출

### ⚙️ batch 모듈
**"정기 및 대용량 작업 처리"**
- **역할**: 스케줄링 작업, 통계 계산, 대량 리포트 생성
- **특징**: `api` 모듈과 물리적/논리적으로 분리되어 있으며 `domain` 서비스를 재사용함.

---

## 4. 의존성 구조
모듈 간 의존성은 **단방향**으로만 흐릅니다.

**`api` → `domain` → `common`**  
**`batch` → `domain` → `common`**

> **⚠️ 주의**: `domain` 모듈이 상위 모듈(`api`, `batch`)을 알게 되는 역방향 의존성은 절대 금지합니다.

---

## 5. QueryDSL / DB 조회 규칙
- **기본 원칙**: 
  - 비즈니스 의미가 있는 조회 → `domain` Repository에 작성 (예: `findActiveChildrenByParent`)
  - 화면 전용 복잡한 조회 → `api` 전용 Query 패키지 작성 (예: `findPolicyList`)

---

## 6. 도메인 추가 가이드 (팀원 필수 확인)
새로운 도메인(예: `chat`)을 추가할 경우 아래 순서를 따릅니다.

### 1️⃣ domain 모듈
`domain/chat` 패키지 구성:
- `entity`
- `repository`
- `service`

### 2️⃣ api 모듈
`api/chat` 패키지 구성:
- `ChatController.java` (domain 서비스 호출)

### 3️⃣ batch 모듈 (필요 시)
`batch/chat` 패키지 구성:
- `ChatJobConfig.java` (domain 서비스 재사용)

---


## 7. 로컬 DB 설정 (Oracle ADB, mTLS)
Autonomous DB는 mTLS가 필수라 Wallet을 사용합니다.

### 1) Wallet 위치
- 기본 위치: `IGNORE/Wallet_groo`
- 전자지갑을 각 팀원 PC에 동일한 구조로 두고 `TNS_ADMIN`을 해당 경로로 지정합니다.

### 2) `.env` 사용 (Git에 올리지 않음)
루트에 `.env`를 두면 `api`/`batch` 실행 시 자동으로 읽힙니다.

```bash
cp .env.example .env
```

### 3) 실행
- `./gradlew :api:bootRun`
- `./gradlew :batch:bootRun`

### 4) batch 모듈 실행 (1회 Job 실행)
`batch`는 기본 설정에서 자동 실행이 꺼져 있습니다. (application.properties: `spring.batch.job.enabled=false`)

```bash
./gradlew :batch:bootRun --args="--spring.profiles.active=dev --spring.batch.job.enabled=true --spring.batch.job.name=dailyReportJob reportDate=2026-02-02 runId=1 --spring.main.web-application-type=none --spring.scheduling.enabled=false"
```

- `reportDate`, `runId`는 Job 파라미터로 필요합니다.
- 스케줄러를 끄고 1회 실행만 하려면 `--spring.scheduling.enabled=false`를 사용하세요.

#
