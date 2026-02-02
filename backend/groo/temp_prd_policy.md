# [PRD] Groo Backend Policy Domain (v3.0 - Open API Automation)

## 0. Configuration
> Instructions for AI: 아래 설정을 엄격히 준수할 것.
- TARGET_DOMAIN: Policy (정책)
- DATA_SOURCE: Open API (사회보장정보원 & 지자체복지서비스)
- STRATEGY: Automated Sync (Scheduler + WebClient)
- LANGUAGE_RULE: 한국어(Korean)로 사고하고 답변할 것.

---

## 1. Project Context
- Project Name: Groo (육아 지원 서비스)
- Architecture: Multi-module Monorepo (groo-api, groo-domain, groo-common).
    * Note: 외부 통신을 위한 WebClient 설정이 groo-common 또는 groo-api에 추가됨.
- Tech Stack: Java 17, Spring Boot 3.x, JPA, QueryDSL, Oracle 23ai, Spring WebFlux (WebClient).
- Target Audience: 0~13세 자녀를 둔 초보 부모 (임신/출산 포함).

## 2. Target Database Schema (Oracle)
> AI Instruction: API 데이터와의 동기화를 위해 external_id(외부 식별자) 컬럼을 활용할 것.

-- [1. Policy Table (정책 정보)] --
CREATE TABLE policy (
policy_id    NUMBER(19)       GENERATED ALWAYS AS IDENTITY NOT NULL,
external_id  VARCHAR2(50)     NOT NULL, -- API의 서비스ID (예: WLF0000...) / 중복 체크용
title        VARCHAR2(200)    NOT NULL, -- API: servNm
content      CLOB             NOT NULL, -- API: servDgst (요약)
category     VARCHAR2(100)    NULL,     -- API: 소관부처 or 관심주제 코드 매핑
region       VARCHAR2(50)     DEFAULT '전국' NULL, -- 지자체 API일 경우 해당 시도명
start_date   DATE             NULL,     -- API: 서비스 기간 파싱
end_date     DATE             NULL,     -- API: 서비스 기간 파싱
detail_url   VARCHAR2(2000)   NOT NULL, -- API: servDtlLink (상세 URL)
created_at   DATE             DEFAULT SYSDATE NOT NULL,
updated_at   DATE             DEFAULT SYSDATE NOT NULL, -- 동기화 시점 확인용
CONSTRAINT pk_policy PRIMARY KEY (policy_id),
CONSTRAINT uk_policy_external_id UNIQUE (external_id) -- 중복 적재 방지
);

-- [2. Scrap Table (스크랩/북마크)] --
CREATE TABLE policy_scrap (
scrap_id     NUMBER(19)       GENERATED ALWAYS AS IDENTITY NOT NULL,
policy_id    NUMBER(19)       NOT NULL,
member_id    NUMBER(19)       NOT NULL,
created_at   DATE             DEFAULT SYSDATE NOT NULL,
CONSTRAINT pk_policy_scrap PRIMARY KEY (scrap_id),
CONSTRAINT uk_policy_scrap UNIQUE (member_id, policy_id)
);

## 3. Feature Requirements for [Policy]

### Step 1: Data Collection Strategy (Open API) 🌟
- Objective: 외부 Open API를 호출하여 타겟(영유아~아동) 정책 데이터를 자동으로 수집 및 적재.
- Tech: Spring WebClient (Non-blocking I/O).
- Target APIs:
    1. 사회보장정보원_복지서비스정보 (JSON/XML)
    2. 지자체복지서비스 (XML)
- Filtering Logic (API Parameter):
    * 요청 시 lifeArray (생애주기) 파라미터에 아래 코드를 전송하여 원천적으로 타겟 데이터만 수신.
    * Code: 001(영유아), 002(아동), 007(임신·출산)
    * Note: trgterIndvdlArray(가구상황)는 필요 시 010(다문화), 020(다자녀) 추가 고려.
- Synchronization Logic (Upsert):
    * external_id(서비스ID)를 기준으로 DB 조회.
    * 존재함 -> 기존 데이터 Update (최신 정보 갱신).
    * 존재 안 함 -> 신규 데이터 Insert.

### Step 2: Domain Layer (groo-domain)
- Entities: Policy (external_id 포함), PolicyScrap.
- Repositories:
    * PolicyRepository:
        - findByExternalId: 데이터 동기화 시 중복 확인용.
        - findAllByFilters: 사용자 검색 (QueryDSL).
- Scheduler:
    * PolicySyncScheduler: 매주 월요일 새벽 4시 (@Scheduled) 동기화 로직 실행.

### Step 3: API Layer (groo-api)

#### [User API Endpoints]
1. GET /api/v1/policies
    - Query: region, category, keyword, page
    - Logic: 필터링된 정책 목록 페이징 조회.
2. GET /api/v1/policies/deadlines
    - Logic: 마감 임박 정책 조회.
3. GET /api/v1/policies/{policyId}
    - Logic: 정책 상세 조회.
4. POST /api/v1/policies/{policyId}/scrap
    - Logic: 정책 스크랩.
5. DELETE /api/v1/policies/{policyId}/scrap
    - Logic: 스크랩 취소.

#### [Admin API Endpoints] (Changed)
1. POST /api/v1/admin/policies/sync
    - Logic: 스케줄러를 기다리지 않고 즉시 Open API 호출하여 데이터 동기화 (수동 트리거).
    - Response: { "status": "success", "synced_count": 150, "new_count": 5 }
2. POST /api/v1/admin/policies (수동 등록 - 필요한 경우)
3. PUT /api/v1/admin/policies/{policyId} (수동 수정)
4. DELETE /api/v1/admin/policies/{policyId} (삭제)

---

## 4. Coding & Collaboration Rules

### Rule 1: External Communication
- WebClient Configuration: Base URL, Timeout, Error Handling(4xx, 5xx) 설정을 Config 클래스로 분리할 것.
- API Key Security: API Key는 절대 코드에 하드코딩하지 말고 application-API.properties 또는 환경변수로 관리.

### Rule 2: Code Documentation (New) 📝
- **주석 필수 작성**:
    - Open API 연동 로직이나 복잡한 필터링 코드에는 반드시 **한국어 주석**을 작성하여 팀원이 이해하기 쉽게 할 것.
    - 예시:
      // [API 연동] 지자체 복지서비스 API 호출
      // lifeArray=001,002 (영유아, 아동) 파라미터를 사용하여 타겟 데이터만 요청함.
      // XML 응답 파싱 후 DB에 Upsert 수행.

### Rule 3: Isolation
- Member Integration: member_id 관련 로직은 Stubbing 처리.
