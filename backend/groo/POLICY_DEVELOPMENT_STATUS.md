# Policy 도메인 개발 진행 상황

> 최종 업데이트: 2026-01-27

---

## 📊 전체 진행 현황

| 단계 | 모듈 | 상태 | 비고 |
|------|------|------|------|
| Step 1 | Domain Layer | ✅ 완료 | Entity, Repository |
| Step 2 | Batch Layer | ✅ 완료 | Crawler 구현 |
| Step 3 | API Layer | ⏳ 대기 | Controller, Service, DTO |

---

## ✅ Step 1: Domain Layer (완료)

### 생성된 파일

| 파일 | 경로 | 설명 |
|------|------|------|
| `Policy.java` | `domain/.../policy/entity/` | 정책 엔티티 |
| `PolicyScrap.java` | `domain/.../policy/entity/` | 스크랩 엔티티 |
| `PolicyRepository.java` | `domain/.../policy/repository/` | 기본 Repository |
| `PolicyRepositoryCustom.java` | `domain/.../policy/repository/` | 커스텀 쿼리 인터페이스 |
| `PolicyScrapRepository.java` | `domain/.../policy/repository/` | 스크랩 Repository |

### 주요 기능
- `Policy` 엔티티: 정책 정보 저장 (제목, 내용, 카테고리, 지역, 나이 제한, 기간, URL)
- `PolicyScrap` 엔티티: 회원별 정책 스크랩 관리
- `existsByCrawledUrl()`: 크롤링 중복 체크

---

## ✅ Step 2: Batch Layer (완료)

### 생성된 파일

| 파일 | 경로 | 설명 |
|------|------|------|
| `SeleniumConfig.java` | `batch/.../config/` | Chrome WebDriver 설정 (Headless) |
| `AsyncConfig.java` | `batch/.../config/` | 비동기 실행 ThreadPool 설정 |
| `PolicyCrawler.java` | `batch/.../policy/` | 크롤링 핵심 로직 |
| `PolicyCrawlService.java` | `batch/.../policy/` | 비동기 크롤링 서비스 |

### 수정된 파일

| 파일 | 변경 내용 |
|------|-----------|
| `libs.versions.toml` | Selenium 4.27.0, Jsoup 1.18.3, QueryDSL 5.1.0 추가 |
| `batch/build.gradle` | Selenium, Jsoup 의존성 추가 |
| `domain/build.gradle` | QueryDSL 의존성 추가 |
| `application.properties` | 크롤러 설정값 추가 |

### 크롤링 흐름
```
1. Admin API -> PolicyCrawlService.executeCrawlAsync()
2. Selenium으로 복지로 리스트 페이지 접근
3. 페이지네이션 처리하며 상세 URL 수집
4. Jsoup으로 상세 페이지 파싱
5. crawledUrl 중복 체크 후 DB 저장
6. 2~5초 랜덤 딜레이 (봇 탐지 우회)
```

### ⚠️ 주의사항
- ChromeDriver 설치 필요 (`brew install chromedriver`)
- 복지로 사이트 분석 후 CSS 셀렉터 수정 필요 (현재 예시 셀렉터)
- Docker 배포 시 Chrome 포함 이미지 필요

---

## ⏳ Step 3: API Layer (예정)

### User API

| Method | Endpoint | 설명 | 우선순위 |
|--------|----------|------|----------|
| GET | `/api/v1/policies` | 정책 목록 (필터링, 페이징) | 🔴 높음 |
| GET | `/api/v1/policies/deadlines` | 마감 임박 정책 (D-day 정렬) | 🔴 높음 |
| GET | `/api/v1/policies/{policyId}` | 정책 상세 조회 | 🔴 높음 |
| GET | `/api/v1/policies/recommend` | 자녀 기반 추천 정책 | 🟡 중간 |
| POST | `/api/v1/policies/{policyId}/scrap` | 정책 스크랩 | 🟡 중간 |
| DELETE | `/api/v1/policies/{policyId}/scrap` | 스크랩 취소 | 🟡 중간 |

### Admin API

| Method | Endpoint | 설명 | 우선순위 |
|--------|----------|------|----------|
| POST | `/api/v1/admin/policies` | 정책 수동 등록 | 🟡 중간 |
| PUT | `/api/v1/admin/policies/{policyId}` | 정책 수정 | 🟡 중간 |
| DELETE | `/api/v1/admin/policies/{policyId}` | 정책 삭제 | 🟡 중간 |
| POST | `/api/v1/admin/policies/crawl` | 크롤링 트리거 | 🔴 높음 |

### 생성 예정 파일

```
groo-api/
└── src/main/java/com/groo/api/domain/policy/
    ├── controller/
    │   ├── PolicyController.java
    │   └── AdminPolicyController.java
    ├── service/
    │   ├── PolicyService.java
    │   └── PolicyQueryService.java
    └── dto/
        ├── request/
        │   ├── PolicySearchRequest.java
        │   └── PolicyCreateRequest.java
        └── response/
            ├── PolicyListResponse.java
            ├── PolicyDetailResponse.java
            └── PolicyRecommendResponse.java
```

### Integration Points (외부 도메인 연동)

> **[Request for External Change]**
> - **Target**: Member 도메인
> - **Reason**: 추천 API에서 `getChildren(memberId)` 메서드 필요
> - **Stubbing 전략**: 구현 시 Mock ID/데이터로 대체

---

## 📁 프로젝트 구조

```
groo/
├── api/          # Controller, Service, DTO
├── batch/        # Crawling, Batch Jobs ✅
├── common/       # 공통 유틸리티
└── domain/       # Entity, Repository ✅
```

---

## 🔗 관련 커밋

| 커밋 | 설명 |
|------|------|
| `7fef28e` | feat: Policy 크롤러 구현 (Selenium/Jsoup) |
