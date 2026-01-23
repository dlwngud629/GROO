1. Project Overview

Project Name: groo
Description:
groo는 음성 대화를 통해 아이와 부모의 감정 상태를 기록·요약하고,
하루 단위 리포트를 제공하여 아이의 속마음 이해와 부모의 정서적 위로를 돕는 서비스입니다.

아이: 3D 아바타와 음성 대화

부모: 아이 리포트 + 부모 본인 감정 리포트 제공

AI: STT → LLM → 요약/감정 분석 → TTS

리포트 생성은 일 단위 배치 처리로 수행

2. Repository Structure (Monorepo)

본 저장소는 단일 GitLab 저장소(Monorepo) 구조를 사용합니다.

groo/
├─ backend/
│  └─ groo/
│     ├─common/
│     ├─domain/
│     ├─api/
│     └─batch/
├─ frontend/        (React)
├─ ai/              (FastAPI, AI 연동)
└─ infra/           (Docker, Jenkins, Nginx, EC2)

3. Backend Architecture (Spring Boot Multi-Module)
   전체 원칙

MSA 아님

멀티 모듈 모놀리식 구조

모듈 단위로 책임 분리

필요 시 모듈별 Docker 이미지 분리 가능

4. Backend Modules & Responsibilities
   4.1 groo-common

성격:
순수 공통 유틸리티 모듈

포함 가능

공통 예외 / 에러 코드

날짜, 문자열, 컬렉션 유틸

공통 상수

공통 응답 포맷

제한

❌ Spring Boot 의존 X

❌ JPA / Entity X

❌ 비즈니스 로직 X

groo-common
└─ util
└─ exception
└─ constant

4.2 groo-domain

성격:
프로젝트의 핵심 비즈니스 도메인

포함

JPA Entity

Repository (Command 중심)

Domain Service (순수 비즈니스 규칙)

원칙

조회 최적화(QueryDSL)는 두지 않음

DTO 반환 Repository 금지

외부 시스템 의존 금지

groo-domain
├─ entity
├─ repository
└─ service        # Domain Service

4.3 groo-api

성격:
HTTP API 제공 (Application Layer)

포함

Controller

Application Service

QueryDSL 기반 조회

OAuth (Kakao Login)

AI API 호출 (GMS → FastAPI)

원칙

트랜잭션 경계 설정

DTO 변환 책임

Domain Service 조합

groo-api
├─ controller
├─ service        # Application Service
├─ query          # QueryDSL
└─ external       # AI, OAuth

4.4 groo-batch

성격:
일 단위 리포트 생성 및 대량 처리

포함

Spring Batch Job / Step

배치 전용 Application Service

통계·집계 QueryDSL

groo-batch
├─ job
├─ step
├─ service
└─ query

5. Service Layer Rules (중요)
   Service 종류 구분
   구분	위치	책임
   Domain Service	domain	순수 비즈니스 규칙
   Application Service	api / batch	흐름, 트랜잭션, 외부 연동
   판단 기준

유스케이스에 종속 → api / batch

여러 엔티티 간 규칙 → domain

조회 전용 로직 → api / batch

6. Query & CQRS Rules

QueryDSL은 api / batch에만 존재

domain repository는 Entity 반환만 허용

DTO 반환 repository 금지

통계/집계는 전부 서비스 모듈로 분리

7. AI Integration

AI 호출은 Spring Boot → GMS API

AI 서버는 FastAPI 기반

AI는 외부 시스템으로 취급

Domain에 AI 의존 절대 금지

groo-api → GMS API → FastAPI(AI)

8. Packaging Convention

Group ID: com.ssafy.groo

Base Package Example:

com.ssafy.groo.api
com.ssafy.groo.domain
com.ssafy.groo.common
com.ssafy.groo.batch

9. Build & Runtime

Java 17

Spring Boot 3.x

Gradle (Wrapper 사용)

Docker 기반 배포

Jenkins CI

10. Design Philosophy (AI 참고용)

단기 EC2 환경 (1개월)

학습 목적 + 면접 설명 가능 구조

MSA 경험을 흉내 내되 운영 복잡도는 최소화

“변경 이유를 설명할 수 있는 구조”를 최우선

11. Important Notes for AI (Must Follow)

domain에 QueryDSL 생성 금지

domain에 Controller / DTO 생성 금지

공통 로직을 무조건 common에 넣지 말 것

비즈니스 규칙과 기술 로직을 혼합하지 말 것

git flow
- FE, BE, AI의 develop branch를 나누지 않고 하나로 통합하겠습니다.
- 브랜치 네이밍 규칙
    - feat/{파트}-{이슈 번호}-{설명}
    - 이슈 번호는 Jira의 이슈 번호로 작성 ex) 125

  ![image.png](attachment:17e2a4b5-9843-4aa0-bf52-60751dad5d24:6779a50a-384a-43b5-b394-6c090240da40.png)

    - 소문자로, 파트- be /fe /ai
    - 예: feat/be-15-voice-chat
    - 예: fix/ai-22-emotion-score
    - 예: chore/fe-5-3d-char
- 커밋 메시지 규칙
    - 커밋 유형은 영어 대문자로 시작하기

  | 커밋 유형 | 의미 |
      | --- | --- |
  | `Feat` | 새로운 기능 추가 |
  | `Fix` | 버그 수정 |
  | `Docs` | 문서 수정 |
  | `Style` | 코드 formatting, 세미콜론 누락, 코드 자체의 변경이 없는 경우 |
  | `Refactor` | 코드 리팩토링 |
  | `Test` | 테스트 코드, 리팩토링 테스트 코드 추가 |
  | `Chore` | 패키지 매니저 수정, 그 외 기타 수정 ex) .gitignore |
  | `Design` | CSS 등 사용자 UI 디자인 변경 |
  | `Comment` | 필요한 주석 추가 및 변경 |
  | `Rename` | 파일 또는 폴더 명을 수정하거나 옮기는 작업만인 경우 |
  | `Remove` | 파일을 삭제하는 작업만 수행한 경우 |
  | `!BREAKING CHANGE` | 커다란 API 변경의 경우 |
  | `!HOTFIX` | 급하게 치명적인 버그를 고쳐야 하는 경우 |
    - 예: `Feat(be): #15 음성 채팅 연동`
    - 예: `Fix(be): #20 포인트 계산 로직 수정`
    - 예: `Feat(ai): #42 음성 인식 엔진 교체`
    - 최대한 한글로 작성
    - 끝에 `.` 금지

