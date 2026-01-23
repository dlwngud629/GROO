# 🏗 Backend Guide - Multi-Module Architecture

본 프로젝트는 확장성과 유지보수성을 위해 **멀티 모듈(Multi-Module)** 구조로 설계되었습니다. 백엔드 팀원분들은 아래 규칙을 숙지하여 개발을 진행해 주세요.

## 📦 모듈별 역할 및 규칙

### 1. `common` (순수 유틸리티)
- **역할:** 프로젝트 전반에서 사용되는 순수 자바 유틸리티.
- **포함:** 공통 예외 처리, 날짜/문자열 유틸, 공통 상수.
- **⚠️ 주의:** Spring Boot 의존성을 가지지 않으며, 비즈니스 로직이나 DB 접근 코드를 넣지 않습니다.

### 2. `domain` (핵심 비즈니스 로직)
- **역할:** 서비스의 핵심 도메인 모델과 비즈니스 규칙 관리.
- **포함:** JPA Entity, Repository 인터페이스, **Domain Service**.
- **⚠️ 주의:** 
    - **QueryDSL 사용 금지** (조회는 API/Batch 모듈에서 담당).
    - 웹 기술(Controller, DTO)이나 외부 시스템(AI API)에 의존하지 않습니다.
    - Repository는 Entity 객체만 반환해야 합니다 (DTO 반환 금지).

### 3. `api` (웹 서비스 레이어)
- **역할:** 사용자 요청 처리 및 외부 시스템 연동.
- **포함:** Controller, **Application Service**, DTO, OAuth, AI 연동, QueryDSL 조회 로직.
- **규칙:** 도메인 로직을 직접 구현하기보다 `domain` 모듈의 기능을 조합하여 서비스를 제공합니다.

### 4. `batch` (배치 처리 레이어)
- **역할:** 일 단위 통계 및 리포트 생성 등 대량 데이터 처리.
- **포함:** Spring Batch Job/Step, 통계 전용 QueryDSL.

---

## 🛠 서비스 계층(Service) 구분 기준 (중요)

우리 프로젝트는 서비스 계층을 두 가지로 나눕니다.

| 구분 | 위치 | 역할 |
| :--- | :--- | :--- |
| **Domain Service** | `domain` | 여러 엔티티가 협력해야 하는 **순수 비즈니스 규칙** (기술적 로직 없음) |
| **Application Service** | `api` / `batch` | **진행 흐름 제어**, 트랜잭션 관리, 외부 API(AI 등) 호출, DTO 변환 |



---

## 🚀 로컬 실행 방법

### 애플리케이션 실행
- **API 서버:** `./gradlew :api:bootRun`
- **배치 서버:** `./gradlew :batch:bootRun`

### 모듈 간 의존성 추가 시
새로운 라이브러리를 추가할 때는 해당 기능이 어느 계층에 속하는지 고민해 주세요.
- 모든 곳에서 필요하다: `root build.gradle`
- DB/엔티티 관련이다: `domain/build.gradle`
- 웹/연동 관련이다: `api/build.gradle`

