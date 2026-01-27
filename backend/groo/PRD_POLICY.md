# [Prompt] Groo Backend Development Request

## 🛠️ 0. Configuration
> **Instructions for AI**: Apply these configurations strictly.
- **TARGET_DOMAIN**: Policy
- **TARGET_DOMAIN_LOWER**: policy
- **TABLE_NAME**: POLICY
- **PACKAGE_PATH**: com.groo.api.domain.policy
- **LANGUAGE_RULE**: **MUST THINK AND RESPOND IN KOREAN (한국어).**
  - All explanations, reasoning, and guides must be in Korean.
  - Code comments for complex logic should also be in Korean.

---

## 1. Project Context
- **Project Name**: Groo
- **Architecture**: Multi-module Monorepo (`groo-api`, `groo-domain`, `groo-batch`, `groo-common`).
- **Tech Stack**: Java 17, Spring Boot 3.x, JPA, Oracle 23ai (`GENERATED ALWAYS AS IDENTITY`).
- **Module Rules**:
  - `groo-domain`: Entity & Repository ONLY.
  - `groo-api`: Controller, Service, DTO.
  - `groo-batch`: Crawling & Batch jobs.

## 2. Target Database Schema (Oracle)
> **AI Instruction**: Create entities based on the SQL below. Note that we need `Policy` and `PolicyScrap`.

-- [1. Main Policy Table] --
CREATE TABLE policy (
    policy_id    NUMBER(19)       GENERATED ALWAYS AS IDENTITY NOT NULL,
    title        VARCHAR2(200)    NOT NULL,
    content      CLOB             NOT NULL,
    category     VARCHAR2(100)    NULL,
    region       VARCHAR2(50)     NULL,
    min_age      NUMBER(3)        NULL,
    max_age      NUMBER(3)        NULL,
    start_date   DATE             NULL,
    end_date     DATE             NULL,
    crawled_url  VARCHAR2(2000)   NOT NULL,
    created_at   DATE             DEFAULT SYSDATE NOT NULL,
    CONSTRAINT pk_policy PRIMARY KEY (policy_id)
);

-- [2. Scrap/Bookmark Table] --
CREATE TABLE policy_scrap (
    scrap_id     NUMBER(19)       GENERATED ALWAYS AS IDENTITY NOT NULL,
    policy_id    NUMBER(19)       NOT NULL,
    member_id    NUMBER(19)       NOT NULL, -- Linked to Member Domain
    created_at   DATE             DEFAULT SYSDATE NOT NULL,
    CONSTRAINT pk_policy_scrap PRIMARY KEY (scrap_id)
);
-- Note: There should be a unique constraint on (member_id, policy_id).

## 3. Feature Requirements for [Policy]

### Step 1: Domain Layer (`groo-domain`)
- **Entities**: Create `Policy` and `PolicyScrap` entities using JPA.
  - Use `@Lob` for `content`.
  - Use `GenerationType.IDENTITY` for IDs.
- **Repositories**:
  - `PolicyRepository`:
    - `findAllByFilters`: Support dynamic filtering (Region, Category, Keyword).
    - `findAllByEndDateBetween`: For 'Deadlines' feature (Sort by D-day ascending).
  - `PolicyScrapRepository`:
    - `existsByMemberIdAndPolicyId`: To check duplication.
    - `deleteByMemberIdAndPolicyId`: For unscraping.

### Step 2: Batch Layer (`groo-batch`)
- **Objective**: Implement Crawling Logic (Selenium/Jsoup).
- **Role**: This logic will be triggered manually by the Admin API.
- **Idempotency**: Use `crawled_url` to prevent saving duplicate policies.

### Step 3: API Layer (`groo-api`)
- **Objective**: Implement Controllers matching the **Updated API Spec**.

#### [User API Endpoints]
1. **GET /api/v1/policies**
   - **Query**: `region`, `category`, `keyword`, `page`
   - **Logic**: Search policies with pagination and filters.
2. **GET /api/v1/policies/deadlines**
   - **Query**: `days` (e.g., 7)
   - **Logic**: Return policies ending within {days}, sorted by closest deadline first (D-day).
3. **GET /api/v1/policies/{policyId}**
   - **Logic**: Show policy details.
4. **GET /api/v1/policies/recommend**
   - **Logic**: Find logged-in Parent -> Get Children -> Recommend policies based on Children's Age & Region.
5. **POST /api/v1/policies/{policyId}/scrap**
   - **Logic**: Save to `policy_scrap`. (Check if already scrapped).
6. **DELETE /api/v1/policies/{policyId}/scrap**
   - **Logic**: Remove from `policy_scrap`.

#### [Admin API Endpoints]
1. **POST /api/v1/admin/policies**
   - **Logic**: Manual registration of a policy.
2. **PUT /api/v1/admin/policies/{policyId}**
   - **Logic**: Update policy details.
3. **DELETE /api/v1/admin/policies/{policyId}**
   - **Logic**: Delete policy.
4. **POST /api/v1/admin/policies/crawl**
   - **Header**: `Admin-Key` (Simple string validation).
   - **Logic**: Trigger the Batch Job asynchronously.

## 4. Coding & Collaboration Rules (Strict)

### Rule 1: Isolation & Stubbing
- **Member Integration**: When handling `member_id` (for Scrap or Recommend), **DO NOT implement MemberService logic**.
- Use Stubbing via Comments:
  // [Integration: Member Domain]
  // Long currentMemberId = 1L; // Mock ID
  // List<MemberChildDto> children = List.of(); // Mock Data

### Rule 2: External Change Request
- If `Member` domain needs updates, define them here:
  > **[Request for External Change]**
  > - **Target**: Member
  > - **Reason**: Need `getChildren(memberId)` for recommendations.