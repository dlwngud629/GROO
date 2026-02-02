# 🏗️ Policy Domain Implementation Guide (v4.0)

## 1. System Architecture
`api` 모듈이 Open API로부터 데이터를 수집(Sync)하고, `domain` 모듈을 거쳐 DB에 저장하며, 클라이언트 요청 시 `domain`을 조회하여 반환하는 구조입니다.

```mermaid
graph LR
    OpenAPI[복지로 Open API] -- XML --> PolicyApiClient[PolicyApiClient (api)]
    PolicyApiClient -- List<Policy> --> PolicySyncService[PolicySyncService (api)]
    PolicySyncService -- Upsert --> PolicyRepository[PolicyRepository (domain)]
    PolicyRepository -- Entity --> OracleDB[(Oracle Database)]
    
    Client[Frontend] -- HTTP GET --> PolicyController[PolicyController (api)]
    PolicyController -- DTO --> PolicyApiService[PolicyApiService (api)]
    PolicyApiService -- Entity --> PolicyRepository
```

---

## 2. Data Mapping Strategy (XML -> Entity)

실제 API 응답(`servList` 태그)과 `Policy` 엔티티의 매핑 상세입니다.

| XML Tag | Entity Field | Type | Description |
| :--- | :--- | :--- | :--- |
| `servId` | **`externalId`** | String | 고유 식별자 (Upsert Key). `UNIQUE` 제약조건. |
| `servNm` | `title` | String | 정책 서비스명. |
| `servDgst` | `content` | String (CLOB) | 서비스 요약 내용. |
| `jurMnofNm` | `category` | String | 소관부처명 (예: 보건복지부, 서울특별시). |
| `ctpvNm` | `region` | String | 시도명 (예: 서울, 경기). 없으면 '전국' 취급 고려. |
| `servDtlLink` | `detailUrl` | String | 상세 페이지 URL. |
| `tgtrMinAge` | `minAge` | Integer | 대상 최소 연령 (숫자만 파싱). |
| `tgtrMaxAge` | `maxAge` | Integer | 대상 최대 연령 (숫자만 파싱). |
| `servSeDate` | `startDate` | LocalDate | 신청 시작일 (yyyyMMdd or yyyy-MM-dd). |
| `servEdDate` | `endDate` | LocalDate | 신청 마감일. |

---

## 3. Phase 3: API Layer Spec (Implementation Target)

IntelliJ에서 작업 시 아래 스펙에 맞춰 구현합니다.

### 3-1. DTO Structure (`api/.../policy/dto/`)
API 응답은 Entity를 직접 반환하지 않고 반드시 DTO로 변환합니다.

```java
// 목록 조회 응답 (List Item)
public record PolicyListResponse(
    Long policyId,
    String title,
    String category, // 소관부처
    String region,   // 지역
    String content,  // 요약 (화면 표시용으로 길이 제한 고려)
    Integer minAge,
    Integer maxAge,
    boolean isScrapped // 로그인 유저의 스크랩 여부 (심화 과제)
) {}

// 상세 조회 응답 (Detail)
public record PolicyDetailResponse(
    Long policyId,
    String title,
    String content,
    String detailUrl,
    LocalDate startDate,
    LocalDate endDate,
    // ... 기타 상세 필드
) {}
```

### 3-2. Controller Endpoints (`PolicyController`)

| Method | URI | Description | Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/policies` | 정책 목록 조회 (페이징) | `page`, `size`, `region`(옵션), `category`(옵션) |
| `GET` | `/api/v1/policies/{policyId}` | 정책 상세 조회 | - |
| `POST` | `/api/v1/policies/{policyId}/scrap` | 정책 스크랩 | (Auth Token) |

---

## 4. Error Handling & Validation
- **Open API 장애 시**: `PolicyApiClient`는 빈 리스트를 반환하거나 에러 로그를 남기고, 기존 서비스는 중단되지 않아야 함 (`try-catch` 적용 완료).
- **데이터 파싱 오류**: 필수 필드(`servId`, `servNm`) 누락 시 해당 아이템만 스킵하고 전체 프로세스는 지속 (`mapToPolicy` 내부 처리 완료).
