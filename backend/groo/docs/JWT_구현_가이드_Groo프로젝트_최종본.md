# JWT 인증/인가 구현 가이드 (Groo 프로젝트)

> **Groo 멀티모듈 프로젝트 - JWT 기반 인증/인가 완벽 구현 가이드**  
> 본 문서는 Groo 프로젝트의 실제 구조(`common`, `domain`, `api`)에 맞춰 작성되었습니다.

---

## 📋 목차

1. [개발 환경 설정](#1-개발-환경-설정)
2. [모듈별 역할 및 구조](#2-모듈별-역할-및-구조)
3. [단계별 구현 가이드](#3-단계별-구현-가이드)
4. [API 개발 가이드](#4-api-개발-가이드)
5. [검증 및 테스트](#5-검증-및-테스트)
6. [트러블슈팅](#6-트러블슈팅)

---

## 🎯 개발 원칙 (반드시 준수)

### ⚠️ 필수 준수 사항

1. **단계적 구현**: 한 번에 하나의 STEP만 구현 (여러 클래스 동시 작성 금지)
2. **즉시 검증**: 각 STEP 완료 후 컴파일 및 기본 테스트 수행
3. **에러 처리 필수**: 모든 메서드에 적절한 예외 처리 구현 (BasicException 사용)
4. **로깅 필수**: 주요 로직에 로그 추가 (디버깅 용이성)
5. **테스트 코드 작성**: 다음 STEP 진행 전 단위 테스트 작성
6. **보안 우선**: Refresh Token은 UUID 사용, Access Token은 최소 정보만 포함
7. **모듈 분리 원칙**: `common` → `domain` → `api` 의존성 방향 준수

---

## 1. 개발 환경 설정

### 1.1 의존성 추가

#### 📄 `gradle/libs.versions.toml`

```toml
[versions]
springBoot = "3.5.10"
springDependencyManagement = "1.1.7"
lombok = "1.18.42"

# Database & Security
oracle = "23.26.0.0.0"
oraclePki = "21.18.0.0"
oracleOsdt = "21.18.0.0"

# QueryDSL
querydsl = "5.1.0"

# Jakarta
jakartaPersistence = "3.1.0"
jakartaAnnotation = "2.1.1"

# Crawling
selenium = "4.27.0"
jsoup = "1.18.3"

# JWT (추가)
jjwt = "0.12.5"

# Redis (추가)
lettuce = "6.3.2.RELEASE"

[libraries]
# Spring Boot (기존 유지)
spring-boot-starter = { group = "org.springframework.boot", name = "spring-boot-starter" }
spring-boot-starter-web = { group = "org.springframework.boot", name = "spring-boot-starter-web" }
spring-boot-starter-data-jpa = { group = "org.springframework.boot", name = "spring-boot-starter-data-jpa" }
spring-boot-starter-security = { group = "org.springframework.boot", name = "spring-boot-starter-security" }
spring-boot-starter-oauth2-client = { group = "org.springframework.boot", name = "spring-boot-starter-oauth2-client" }
spring-boot-starter-batch = { group = "org.springframework.boot", name = "spring-boot-starter-batch" }
spring-boot-starter-test = { group = "org.springframework.boot", name = "spring-boot-starter-test" }
spring-boot-starter-validation = { group = "org.springframework.boot", name = "spring-boot-starter-validation" }

# JWT (신규 추가)
jjwt-api = { group = "io.jsonwebtoken", name = "jjwt-api", version.ref = "jjwt" }
jjwt-impl = { group = "io.jsonwebtoken", name = "jjwt-impl", version.ref = "jjwt" }
jjwt-jackson = { group = "io.jsonwebtoken", name = "jjwt-jackson", version.ref = "jjwt" }

# Redis (신규 추가)
spring-boot-starter-data-redis = { group = "org.springframework.boot", name = "spring-boot-starter-data-redis" }

# Database (기존 유지)
oracle-database = { group = "com.oracle.database.jdbc", name = "ojdbc11", version.ref = "oracle" }
oracle-pki = { group = "com.oracle.database.security", name = "oraclepki", version.ref = "oraclePki" }
osdt-core = { group = "com.oracle.database.security", name = "osdt_core", version.ref = "oracleOsdt" }
osdt-cert = { group = "com.oracle.database.security", name = "osdt_cert", version.ref = "oracleOsdt" }

# Jakarta APIs
jakarta-persistence = { group = "jakarta.persistence", name = "jakarta.persistence-api", version.ref = "jakartaPersistence" }
jakarta-annotation = { group = "jakarta.annotation", name = "jakarta.annotation-api", version.ref = "jakartaAnnotation" }

# Utils
lombok = { group = "org.projectlombok", name = "lombok", version.ref = "lombok" }

# Crawling (기존 유지)
selenium-java = { group = "org.seleniumhq.selenium", name = "selenium-java", version.ref = "selenium" }
jsoup = { group = "org.jsoup", name = "jsoup", version.ref = "jsoup" }

# QueryDSL (기존 유지)
querydsl-jpa = { group = "com.querydsl", name = "querydsl-jpa", version.ref = "querydsl" }
querydsl-apt = { group = "com.querydsl", name = "querydsl-apt", version.ref = "querydsl" }

[plugins]
spring-boot = { id = "org.springframework.boot", version.ref = "springBoot" }
spring-dependency-management = { id = "io.spring.dependency-management", version.ref = "springDependencyManagement" }
```

---

### 1.2 모듈별 build.gradle 설정

#### 📄 `api/build.gradle`

```gradle
bootJar { enabled = true }
jar { enabled = false }

dependencies {
    // 도메인 모듈 의존
    implementation project(':domain')

    // Spring Boot
    implementation libs.spring.boot.starter.web
    implementation libs.spring.boot.starter.security
    implementation libs.spring.boot.starter.oauth2.client

    // JWT (3개 모두 필수)
    implementation libs.jjwt.api
    runtimeOnly libs.jjwt.impl
    runtimeOnly libs.jjwt.jackson

    // Redis
    implementation libs.spring.boot.starter.data.redis

    // Lombok
    compileOnly libs.lombok
    annotationProcessor libs.lombok

    // Test
    testImplementation libs.spring.boot.starter.test
}
```

#### 📄 `domain/build.gradle`

```gradle
dependencies {
    // Common 모듈 의존
    api project(':common')

    // JPA & Validation
    api libs.spring.boot.starter.data.jpa
    api libs.spring.boot.starter.validation

    // QueryDSL
    api(libs.querydsl.jpa) {
        artifact {
            classifier = 'jakarta'
        }
    }
    annotationProcessor(libs.querydsl.apt) {
        artifact {
            classifier = 'jakarta'
        }
    }

    // Jakarta 어노테이션
    annotationProcessor libs.jakarta.persistence
    annotationProcessor libs.jakarta.annotation

    // Redis (RefreshToken Entity용)
    api libs.spring.boot.starter.data.redis

    // DB 드라이버 (런타임)
    runtimeOnly libs.oracle.database
    runtimeOnly libs.oracle.pki
    runtimeOnly libs.osdt.core
    runtimeOnly libs.osdt.cert

    // Lombok
    compileOnly libs.lombok
    annotationProcessor libs.lombok
}
```

---

### 1.3 Redis & JWT 설정

#### 📄 `api/src/main/resources/application.yml`

```yaml
spring:
  application:
    name: groo-api

  data:
    redis:
      host: ${REDIS_HOST:localhost}
      port: ${REDIS_PORT:6379}
      password: ${REDIS_PASSWORD:}
      lettuce:
        pool:
          max-active: 10
          max-idle: 10
          min-idle: 2
          max-wait: 5000ms
      timeout: 3000ms

jwt:
  secret-key: ${JWT_SECRET_KEY:groo-secret-key-minimum-256-bits-required-for-hs256-algorithm-change-in-production}
  access-token-expiration: 900000      # 15분 (밀리초)
  refresh-token-expiration: 1209600    # 14일 (초 단위, Redis TTL용)
  issuer: groo-app

logging:
  level:
    com.groo.api.global.security: DEBUG
    org.springframework.security: INFO
```

**✅ 체크포인트**
- [ ] Redis 서버 실행 확인 (`docker run -d -p 6379:6379 redis`)
- [ ] Redis 연결 테스트 (`redis-cli ping` → `PONG`)
- [ ] JWT Secret Key 256bit 이상 확인 (최소 32자)

---

## 2. 모듈별 역할 및 구조

### 📦 Groo 프로젝트 멀티모듈 구조

```
groo/
├── common/                                 # Layer 1: 공통 유틸 및 인프라
│   └── src/main/java/com/groo/common/
│       ├── error/
│       │   └── ErrorCode.java              # ✅ 에러 코드 정의 (이미 존재)
│       ├── exception/
│       │   ├── BasicException.java         # ✅ 비즈니스 예외 (이미 존재)
│       │   ├── UnauthorizedException.java  # ⭐ 추가 필요 (인증 예외)
│       │   └── NotFoundException.java      # ⭐ 추가 필요 (조회 실패)
│       ├── response/
│       │   └── ApiResult.java              # ✅ 공통 응답 포맷 (이미 존재)
│       └── util/
│           └── DateUtil.java
│
├── domain/                                 # Layer 2: 비즈니스 로직 & Entity
│   └── src/main/java/com/groo/domain/
│       ├── member/
│       │   ├── entity/
│       │   │   ├── Member.java
│       │   │   └── MemberIdentity.java
│       │   ├── repository/
│       │   │   └── MemberRepository.java
│       │   └── service/
│       │       └── MemberDomainService.java
│       └── token/                          # ⭐ 신규 추가 (JWT 토큰 관리)
│           ├── entity/
│           │   └── RefreshToken.java       # Redis Entity
│           ├── repository/
│           │   └── RefreshTokenRepository.java
│           └── service/
│               └── RefreshTokenService.java
│
└── api/                                    # Layer 3: HTTP 요청 처리
    └── src/main/java/com/groo/api/
        ├── domain/
        │   ├── member/
        │   │   ├── controller/
        │   │   │   └── MemberController.java
        │   │   ├── service/
        │   │   │   └── MemberApiService.java
        │   │   └── dto/
        │   │       ├── MemberRequest.java
        │   │       └── MemberResponse.java
        │   └── auth/                       # ⭐ 신규 추가 (인증 API)
        │       ├── controller/
        │       │   └── AuthController.java
        │       ├── service/
        │       │   └── AuthService.java
        │       └── dto/
        │           ├── LoginRequest.java
        │           ├── LoginResponse.java
        │           └── TokenResponse.java
        ├── global/                         # 전역 설정
        │   ├── config/
        │   │   ├── SecurityConfig.java     # ⭐ 신규 추가
        │   │   └── RedisConfig.java        # ⭐ 신규 추가
        │   ├── exception/
        │   │   └── GlobalExceptionHandler.java  # ✅ 이미 존재
        │   └── security/                   # ⭐ 신규 추가 (JWT 인증)
        │       ├── jwt/
        │       │   ├── JwtTokenProvider.java
        │       │   ├── JwtAuthenticationFilter.java
        │       │   └── JwtProperties.java
        │       ├── handler/
        │       │   ├── JwtAuthenticationEntryPoint.java
        │       │   └── JwtAccessDeniedHandler.java
        │       └── context/
        │           └── AuthUser.java
        └── ApiApplication.java
```

---

## 3. 단계별 구현 가이드

> **⚠️ 주의**: 각 STEP은 순서대로 진행하며, 다음 단계로 넘어가기 전 반드시 컴파일 및 기본 동작을 확인하세요.

---

### STEP 0: Common 모듈 보완 (선행 작업)

#### 📄 `common/error/ErrorCode.java` (기존 파일 수정)

```java
package com.groo.common.error;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 프로젝트 전역에서 사용하는 에러 코드 관리 Enum
 * 3주 단기 프로젝트의 효율성을 위해 도메인별로 그룹화하여 관리합니다.
 */
@Getter
@AllArgsConstructor
public enum ErrorCode {

    // 1. 공통 (GLOBAL)
    INVALID_INPUT_VALUE(400, "잘못된 입력값입니다."),
    UNAUTHORIZED_ACCESS(401, "로그인이 필요한 서비스입니다."),
    FORBIDDEN_ACCESS(403, "접근 권한이 없습니다."),
    NOT_FOUND(404, "존재하지 않는 리소스입니다."),
    SERVER_ERROR(500, "서버 내부 오류입니다."),

    // 2. 인증 및 회원 (MEMBER / AUTH)
    MEMBER_NOT_FOUND(404, "존재하지 않는 회원입니다."),
    MEMBER_ID_DUPLICATE(400, "이미 사용 중인 이메일/아이디입니다."),
    MEMBER_PASSWORD_MISMATCH(400, "비밀번호가 일치하지 않습니다."),
    PARENT_PIN_INVALID(400, "부모 핀번호 검증에 실패했습니다."),
    
    // JWT 토큰 관련 (신규 추가)
    TOKEN_EXPIRED(401, "토큰이 만료되었습니다. 다시 로그인해주세요."),
    TOKEN_INVALID(401, "유효하지 않은 토큰입니다."),
    REFRESH_TOKEN_NOT_FOUND(401, "Refresh Token을 찾을 수 없습니다."),
    REFRESH_TOKEN_EXPIRED(401, "Refresh Token이 만료되었습니다."),

    // 3. 정책 (POLICY)
    POLICY_NOT_FOUND(404, "해당 정책을 찾을 수 없습니다."),
    ALREADY_SCRAPPED(400, "이미 스크랩한 정책입니다."),
    NOT_SCRAPPED(400, "스크랩하지 않은 정책입니다."),

    // 4. AI 대화 및 리포트 (CHAT / REPORT)
    CHAT_SESSION_NOT_FOUND(404, "진행 중인 대화 세션이 없습니다."),
    AI_CONNECTION_FAILED(500, "AI 음성 서비스 연결에 실패했습니다."),
    REPORT_NOT_FOUND(404, "리포트 상세 내역을 찾을 수 없습니다."),

    // 5. 커뮤니티 및 일정 (COMMUNITY / EVENT)
    BOARD_NOT_FOUND(404, "존재하지 않는 게시판입니다."),
    POST_NOT_FOUND(404, "존재하지 않는 게시글입니다."),
    COMMENT_NOT_FOUND(404, "존재하지 않는 댓글입니다."),
    UNAUTHORIZED_POST_ACCESS(403, "해당 게시글의 수정/삭제 권한이 없습니다."),
    EVENT_NOT_FOUND(404, "등록된 일정을 찾을 수 없습니다."),

    // 6. 파일 (FILE)
    FILE_SIZE_EXCEEDED(400, "파일 용량이 10MB를 초과했습니다."),
    FILE_UPLOAD_FAIL(500, "파일 업로드에 실패했습니다."),
    INVALID_FILE_TYPE(400, "지원하지 않는 파일 형식입니다.");

    private final int status;
    private final String message;
}
```

#### 📄 `common/exception/BasicException.java` (이미 존재 - 확인용)

```java
package com.groo.common.exception;

import com.groo.common.error.ErrorCode;
import lombok.Getter;

@Getter
public class BasicException extends RuntimeException {

    private final ErrorCode errorCode;

    public BasicException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }
}
```

#### 📄 `common/exception/UnauthorizedException.java` (신규 추가)

```java
package com.groo.common.exception;

import com.groo.common.error.ErrorCode;

/**
 * 인증 실패 예외 (401)
 * - JWT 토큰이 유효하지 않거나 만료된 경우
 */
public class UnauthorizedException extends BasicException {
    
    public UnauthorizedException(ErrorCode errorCode) {
        super(errorCode);
    }
}
```

#### 📄 `common/exception/NotFoundException.java` (신규 추가)

```java
package com.groo.common.exception;

import com.groo.common.error.ErrorCode;

/**
 * 리소스 조회 실패 예외 (404)
 * - 회원, 게시글 등이 존재하지 않는 경우
 */
public class NotFoundException extends BasicException {
    
    public NotFoundException(ErrorCode errorCode) {
        super(errorCode);
    }
}
```

#### 📄 `common/response/ApiResult.java` (이미 존재 - 확인용)

```java
package com.groo.common.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ApiResult<T> {
    
    private String code;    
    private String message;
    private T data;

    // success
    // 1. 기본 메세지만 반환
    public static <T> ApiResult<T> success() {
        return new ApiResult<>("SUCCESS", "요청이 성공했습니다.", null);
    }
   
    // 2. 메세지만 반환
    public static <T> ApiResult<T> success(String message) {
        return new ApiResult<>("SUCCESS", message, null);
    }

    // 3. 기본 메세지 + 데이터 반환
    public static <T> ApiResult<T> success(T data) {
        return new ApiResult<>("SUCCESS", "요청이 성공했습니다.", data);
    }

    // 4. 데이터와 메시지 둘 다 반환
    public static <T> ApiResult<T> success(String message, T data) {
        return new ApiResult<>("SUCCESS", message, data);
    }

    // error
    // 에러코드 + 메세지 반환
    public static <T> ApiResult<T> error(String errorCode, String message) {
        return new ApiResult<>(errorCode, message, null);
    }
}
```

**✅ 체크포인트**
- [ ] ErrorCode에 JWT 관련 에러 코드 추가 완료
- [ ] UnauthorizedException 생성 확인
- [ ] NotFoundException 생성 확인
- [ ] BasicException 계층 구조 확인
- [ ] ApiResult 메서드 동작 확인

---

### STEP 1: JWT 설정 클래스 (api 모듈)

#### 📄 `api/global/security/jwt/JwtProperties.java`

```java
package com.groo.api.global.security.jwt;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT 설정값 바인딩 클래스
 * application.yml의 jwt.* 설정을 자동으로 매핑
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {
    
    /**
     * JWT 서명에 사용할 Secret Key (최소 256bit = 32자 이상)
     */
    private String secretKey;
    
    /**
     * Access Token 만료 시간 (밀리초 단위)
     * 기본값: 900000ms = 15분
     */
    private Long accessTokenExpiration;
    
    /**
     * Refresh Token 만료 시간 (초 단위, Redis TTL용)
     * 기본값: 1209600초 = 14일
     */
    private Long refreshTokenExpiration;
    
    /**
     * JWT Issuer (발급자)
     */
    private String issuer;
}
```

**✅ 체크포인트**
- [ ] application.yml에 jwt 설정 추가 확인
- [ ] JwtProperties Bean 생성 확인
- [ ] 애플리케이션 시작 시 바인딩 정상 작동 확인

---

### STEP 2: RefreshToken Redis Entity (domain 모듈)

#### 📄 `domain/token/entity/RefreshToken.java`

```java
package com.groo.domain.token.entity;

import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;
import org.springframework.data.redis.core.index.Indexed;

import java.time.LocalDateTime;

/**
 * Refresh Token Redis Entity
 * - Redis에 저장되는 Refresh Token 정보
 * - UUID 형식의 토큰값을 사용 (JWT 아님)
 * - TTL 자동 만료 기능 사용
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@RedisHash(value = "refreshToken")
public class RefreshToken {
    
    /**
     * Redis Key (UUID 토큰값과 동일)
     */
    @Id
    private String id;
    
    /**
     * 회원 ID (검색용 인덱스)
     * - 다중 로그인 지원을 위해 memberId로 검색 가능
     */
    @Indexed
    private Long memberId;
    
    /**
     * UUID 형식의 Refresh Token 값
     */
    private String tokenValue;
    
    /**
     * 토큰 생성 시간
     */
    private LocalDateTime createdAt;
    
    /**
     * TTL (Time To Live) - 초 단위
     * - Redis에서 자동으로 만료 처리
     */
    @TimeToLive
    private Long expiration;
    
    @Builder
    public RefreshToken(Long memberId, String tokenValue, Long expiration) {
        this.id = tokenValue;  // tokenValue를 Redis Key로 사용
        this.memberId = memberId;
        this.tokenValue = tokenValue;
        this.createdAt = LocalDateTime.now();
        this.expiration = expiration;
    }
    
    /**
     * Refresh Token 회전 (Rotation)
     * - 보안을 위해 재발급 시 새로운 토큰으로 교체
     */
    public void rotate(String newTokenValue, Long expiration) {
        this.id = newTokenValue;
        this.tokenValue = newTokenValue;
        this.expiration = expiration;
        this.createdAt = LocalDateTime.now();
    }
    
    /**
     * 토큰 만료 여부 확인
     */
    public boolean isExpired() {
        return LocalDateTime.now().isAfter(createdAt.plusSeconds(expiration));
    }
}
```

#### 📄 `domain/token/repository/RefreshTokenRepository.java`

```java
package com.groo.domain.token.repository;

import com.groo.domain.token.entity.RefreshToken;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * RefreshToken Redis Repository
 * - CrudRepository를 상속하여 기본 CRUD 기능 제공
 */
@Repository
public interface RefreshTokenRepository extends CrudRepository<RefreshToken, String> {
    
    /**
     * memberId로 Refresh Token 조회
     * - 다중 로그인 지원 시 사용
     */
    Optional<RefreshToken> findByMemberId(Long memberId);
    
    /**
     * memberId로 모든 Refresh Token 삭제
     * - 전체 로그아웃 시 사용
     */
    void deleteByMemberId(Long memberId);
    
    /**
     * tokenValue로 존재 여부 확인
     */
    boolean existsByTokenValue(String tokenValue);
}
```

#### 📄 `domain/token/service/RefreshTokenService.java`

```java
package com.groo.domain.token.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.token.entity.RefreshToken;
import com.groo.domain.token.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Refresh Token 도메인 서비스
 * - 비즈니스 규칙: 토큰 생성, 검증, 회전, 삭제
 * - api 모듈과 batch 모듈에서 공통으로 사용
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RefreshTokenService {
    
    private final RefreshTokenRepository refreshTokenRepository;
    
    /**
     * Refresh Token 생성 및 저장
     * 
     * @param memberId 회원 ID
     * @param expiration 만료 시간 (초 단위)
     * @return 생성된 UUID 토큰값
     */
    @Transactional
    public String createRefreshToken(Long memberId, Long expiration) {
        String tokenValue = UUID.randomUUID().toString();
        
        RefreshToken refreshToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(tokenValue)
                .expiration(expiration)
                .build();
        
        refreshTokenRepository.save(refreshToken);
        log.info("Refresh Token 생성 완료: memberId={}, tokenValue={}", memberId, tokenValue);
        
        return tokenValue;
    }
    
    /**
     * Refresh Token 검증
     * 
     * @param tokenValue UUID 토큰값
     * @return 검증된 RefreshToken Entity
     * @throws UnauthorizedException 토큰이 존재하지 않거나 만료된 경우
     */
    public RefreshToken validateRefreshToken(String tokenValue) {
        RefreshToken refreshToken = refreshTokenRepository.findById(tokenValue)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 Refresh Token: {}", tokenValue);
                    return new UnauthorizedException(ErrorCode.REFRESH_TOKEN_NOT_FOUND);
                });
        
        if (refreshToken.isExpired()) {
            log.warn("만료된 Refresh Token: memberId={}, tokenValue={}", 
                    refreshToken.getMemberId(), tokenValue);
            refreshTokenRepository.deleteById(tokenValue);
            throw new UnauthorizedException(ErrorCode.REFRESH_TOKEN_EXPIRED);
        }
        
        return refreshToken;
    }
    
    /**
     * Refresh Token 회전 (Rotation)
     * - 보안을 위해 재발급 시 새로운 토큰으로 교체
     * 
     * @param oldTokenValue 기존 토큰값
     * @param expiration 새로운 만료 시간
     * @return 새로운 UUID 토큰값
     */
    @Transactional
    public String rotateRefreshToken(String oldTokenValue, Long expiration) {
        RefreshToken oldToken = validateRefreshToken(oldTokenValue);
        
        // 기존 토큰 삭제
        refreshTokenRepository.deleteById(oldTokenValue);
        
        // 새 토큰 생성
        String newTokenValue = createRefreshToken(oldToken.getMemberId(), expiration);
        
        log.info("Refresh Token 회전 완료: memberId={}, old={}, new={}", 
                oldToken.getMemberId(), oldTokenValue, newTokenValue);
        
        return newTokenValue;
    }
    
    /**
     * Refresh Token 삭제 (로그아웃)
     * 
     * @param tokenValue UUID 토큰값
     */
    @Transactional
    public void deleteRefreshToken(String tokenValue) {
        if (refreshTokenRepository.existsById(tokenValue)) {
            refreshTokenRepository.deleteById(tokenValue);
            log.info("Refresh Token 삭제 완료: tokenValue={}", tokenValue);
        }
    }
    
    /**
     * 회원의 모든 Refresh Token 삭제 (전체 로그아웃)
     * 
     * @param memberId 회원 ID
     */
    @Transactional
    public void deleteAllRefreshTokensByMemberId(Long memberId) {
        refreshTokenRepository.deleteByMemberId(memberId);
        log.info("회원의 모든 Refresh Token 삭제 완료: memberId={}", memberId);
    }
}
```

**✅ 체크포인트**
- [ ] RefreshToken Entity @RedisHash 적용 확인
- [ ] @TimeToLive 자동 만료 동작 확인
- [ ] RefreshTokenRepository 기본 메서드 동작 확인
- [ ] RefreshTokenService 도메인 서비스 생성 확인
- [ ] Redis 연결 및 데이터 저장 테스트

---

### STEP 3: JWT Token Provider (api 모듈)

#### 📄 `api/global/security/jwt/JwtTokenProvider.java`

```java
package com.groo.api.global.security.jwt;

import com.groo.api.global.security.context.AuthUser;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.member.entity.Member;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SecurityException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Date;

/**
 * JWT 토큰 생성, 검증, 파싱을 담당하는 Provider
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final JwtProperties jwtProperties;

    /**
     * HS256 알고리즘용 SecretKey 생성
     * - HMAC-SHA256 알고리즘은 최소 256bit (32 bytes) 필요
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtProperties.getSecretKey().getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Access Token 생성
     * 
     * Claims 구성:
     * - memberId: 회원 고유 ID
     * - adminYn: 관리자 여부
     * - socialLoginYn: 소셜 로그인 여부
     * 
     * @param member Member Entity
     * @return JWT Access Token 문자열
     */
    public String createAccessToken(Member member) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + jwtProperties.getAccessTokenExpiration());

        String token = Jwts.builder()
                .issuer(jwtProperties.getIssuer())
                .issuedAt(now)
                .expiration(expiration)
                .claim("memberId", member.getMemberId())
                .claim("adminYn", member.getAdminYn())
                .claim("socialLoginYn", member.getMemberIdentity() != null 
                        && member.getMemberIdentity().getSocialLoginYn())
                .signWith(getSigningKey())
                .compact();

        log.debug("Access Token 생성 완료: memberId={}, exp={}", member.getMemberId(), expiration);
        return token;
    }

    /**
     * JWT 토큰 검증
     * 
     * @param token JWT 토큰
     * @return 유효한 경우 true
     * @throws UnauthorizedException 토큰이 유효하지 않은 경우
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
            
        } catch (ExpiredJwtException e) {
            log.warn("만료된 JWT 토큰: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_EXPIRED);
            
        } catch (UnsupportedJwtException e) {
            log.warn("지원하지 않는 JWT 토큰: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);
            
        } catch (MalformedJwtException e) {
            log.warn("잘못된 형식의 JWT 토큰: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);
            
        } catch (SecurityException | IllegalArgumentException e) {
            log.warn("유효하지 않은 JWT 토큰: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);
        }
    }

    /**
     * JWT 토큰에서 Authentication 객체 생성
     * 
     * @param token JWT 토큰
     * @return Spring Security Authentication 객체
     */
    public Authentication getAuthentication(String token) {
        Claims claims = parseClaims(token);
        
        Long memberId = claims.get("memberId", Long.class);
        Boolean adminYn = claims.get("adminYn", Boolean.class);
        Boolean socialLoginYn = claims.get("socialLoginYn", Boolean.class);

        // AuthUser 생성 (Principal)
        AuthUser authUser = AuthUser.builder()
                .memberId(memberId)
                .adminYn(adminYn != null && adminYn)
                .socialLoginYn(socialLoginYn != null && socialLoginYn)
                .build();

        // 권한 설정
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                authUser.isAdminYn() ? "ROLE_ADMIN" : "ROLE_USER"
        );

        return new UsernamePasswordAuthenticationToken(
                authUser,
                null,
                Collections.singletonList(authority)
        );
    }

    /**
     * JWT 토큰에서 Claims 파싱
     */
    private Claims parseClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException e) {
            return e.getClaims();
        }
    }

    /**
     * JWT 토큰에서 memberId 추출
     */
    public Long getMemberIdFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims.get("memberId", Long.class);
    }
}
```

**✅ 체크포인트**
- [ ] JwtTokenProvider Bean 생성 확인
- [ ] createAccessToken() 정상 동작 확인
- [ ] validateToken() 예외 처리 확인
- [ ] getAuthentication() Principal 생성 확인

---

### STEP 4: 인증 컨텍스트 (AuthUser)

#### 📄 `api/global/security/context/AuthUser.java`

```java
package com.groo.api.global.security.context;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

import java.io.Serializable;

/**
 * 인증된 사용자 정보를 담는 DTO
 * - Spring Security의 Principal로 사용
 * - Controller에서 @AuthenticationPrincipal로 주입 가능
 */
@Getter
@Builder
@ToString
public class AuthUser implements Serializable {
    
    private final Long memberId;
    private final boolean adminYn;
    private final boolean socialLoginYn;
    
    public static AuthUser of(Long memberId, boolean adminYn, boolean socialLoginYn) {
        return AuthUser.builder()
                .memberId(memberId)
                .adminYn(adminYn)
                .socialLoginYn(socialLoginYn)
                .build();
    }
    
    public boolean hasAdminRole() {
        return this.adminYn;
    }
}
```

---

### STEP 5: JWT 인증 필터

#### 📄 `api/global/security/jwt/JwtAuthenticationFilter.java`

```java
package com.groo.api.global.security.jwt;

import com.groo.api.global.security.context.AuthUser;
import com.groo.common.exception.UnauthorizedException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT 인증 필터
 * - 모든 HTTP 요청에 대해 JWT 토큰 검증
 * - 유효한 토큰이면 SecurityContext에 인증 정보 저장
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    
    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        try {
            String token = resolveToken(request);

            if (StringUtils.hasText(token)) {
                jwtTokenProvider.validateToken(token);
                Authentication authentication = jwtTokenProvider.getAuthentication(token);
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
                AuthUser authUser = (AuthUser) authentication.getPrincipal();
                log.debug("JWT 인증 성공: memberId={}, uri={}", 
                        authUser.getMemberId(), request.getRequestURI());
            }
            
        } catch (UnauthorizedException e) {
            log.warn("JWT 인증 실패: code={}, message={}, uri={}", 
                    e.getErrorCode().getStatus(), e.getMessage(), request.getRequestURI());
            SecurityContextHolder.clearContext();
            
        } catch (Exception e) {
            log.error("JWT 인증 처리 중 예외 발생: ", e);
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }

    private String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader(AUTHORIZATION_HEADER);
        
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith(BEARER_PREFIX)) {
            return bearerToken.substring(BEARER_PREFIX.length());
        }
        
        return null;
    }
}
```

---

### STEP 6: 예외 처리 핸들러

#### 📄 `api/global/security/handler/JwtAuthenticationEntryPoint.java`

```java
package com.groo.api.global.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.common.error.ErrorCode;
import com.groo.common.response.ApiResult;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 인증 실패 시 401 Unauthorized 응답 처리
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException) throws IOException {

        log.warn("인증 실패 - 401 Unauthorized: uri={}, message={}", 
                request.getRequestURI(), authException.getMessage());

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        // ApiResult 형식으로 에러 응답
        ApiResult<Void> errorResponse = ApiResult.error(
                String.valueOf(ErrorCode.UNAUTHORIZED_ACCESS.getStatus()),
                ErrorCode.UNAUTHORIZED_ACCESS.getMessage()
        );

        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}
```

#### 📄 `api/global/security/handler/JwtAccessDeniedHandler.java`

```java
package com.groo.api.global.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.common.error.ErrorCode;
import com.groo.common.response.ApiResult;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 권한 부족 시 403 Forbidden 응답 처리
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException) throws IOException {

        log.warn("권한 부족 - 403 Forbidden: uri={}, message={}", 
                request.getRequestURI(), accessDeniedException.getMessage());

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        ApiResult<Void> errorResponse = ApiResult.error(
                String.valueOf(ErrorCode.FORBIDDEN_ACCESS.getStatus()),
                ErrorCode.FORBIDDEN_ACCESS.getMessage()
        );

        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}
```

---

### STEP 7: Security 설정

#### 📄 `api/global/config/SecurityConfig.java`

```java
package com.groo.api.global.config;

import com.groo.api.global.security.handler.JwtAccessDeniedHandler;
import com.groo.api.global.security.handler.JwtAuthenticationEntryPoint;
import com.groo.api.global.security.jwt.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Spring Security 설정
 * - JWT 기반 Stateless 인증
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtAccessDeniedHandler jwtAccessDeniedHandler;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint(jwtAuthenticationEntryPoint)
                .accessDeniedHandler(jwtAccessDeniedHandler))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/v1/auth/login",
                    "/api/v1/auth/login/kakao",
                    "/api/v1/auth/signup/kakao",
                    "/api/v1/auth/refresh",
                    "/api/v1/members"
                ).permitAll()
                .requestMatchers("/actuator/**").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        configuration.setExposedHeaders(List.of("Authorization", "Set-Cookie"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

#### 📄 `api/global/config/RedisConfig.java`

```java
package com.groo.api.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.repository.configuration.EnableRedisRepositories;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis 설정
 * - RefreshToken 저장소로 사용
 */
@Configuration
@EnableRedisRepositories(basePackages = "com.groo.domain.token.repository")
public class RedisConfig {

    @Value("${spring.data.redis.host}")
    private String host;

    @Value("${spring.data.redis.port}")
    private int port;

    @Bean
    public RedisConnectionFactory redisConnectionFactory() {
        return new LettuceConnectionFactory(host, port);
    }

    @Bean
    public RedisTemplate<String, Object> redisTemplate() {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(redisConnectionFactory());
        template.setKeySerializer(new StringRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
        return template;
    }
}
```

**✅ 체크포인트**
- [ ] SecurityConfig 생성 완료
- [ ] JWT 필터 등록 순서 확인
- [ ] RedisConfig 생성 완료
- [ ] @EnableRedisRepositories 확인

---

### STEP 8: GlobalExceptionHandler 보완 (api 모듈)

#### 📄 `api/global/exception/GlobalExceptionHandler.java`

```java
package com.groo.api.global.exception;

import com.groo.common.exception.BasicException;
import com.groo.common.response.ApiResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 전역 예외 처리 핸들러
 * - BasicException 및 하위 예외 처리
 * - Validation 예외 처리
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    /**
     * BasicException 처리
     * - UnauthorizedException, NotFoundException 등 모두 포함
     */
    @ExceptionHandler(BasicException.class)
    public ResponseEntity<ApiResult<Void>> handleBasicException(BasicException e) {
        log.warn("BasicException: status={}, message={}", 
                e.getErrorCode().getStatus(), e.getMessage());
        
        return ResponseEntity
                .status(e.getErrorCode().getStatus())
                .body(ApiResult.error(
                        String.valueOf(e.getErrorCode().getStatus()),
                        e.getErrorCode().getMessage()
                ));
    }
    
    /**
     * Validation 예외 처리
     */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<ApiResult<Void>> handleBindException(BindException e) {
        String errorMessage = e.getBindingResult().getAllErrors().get(0).getDefaultMessage();
        log.warn("BindException: {}", errorMessage);
        
        return ResponseEntity
                .badRequest()
                .body(ApiResult.error("400", errorMessage));
    }
    
    /**
     * HTTP Method 오류 처리
     */
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiResult<Void>> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException e) {
        log.warn("HttpRequestMethodNotSupportedException: {}", e.getMessage());
        
        return ResponseEntity
                .status(405)
                .body(ApiResult.error("405", "지원하지 않는 HTTP 메서드입니다."));
    }
    
    /**
     * 예상치 못한 예외 처리
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResult<Void>> handleException(Exception e) {
        log.error("Unexpected Exception: ", e);
        
        return ResponseEntity
                .internalServerError()
                .body(ApiResult.error("500", "서버 내부 오류입니다."));
    }
}
```

---

## 4. API 개발 가이드

### 4.1 로그인 API

#### 📄 `api/domain/auth/dto/LoginRequest.java`

```java
package com.groo.api.domain.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class LoginRequest {
    
    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "올바른 이메일 형식이 아닙니다.")
    private String email;
    
    @NotBlank(message = "비밀번호는 필수입니다.")
    private String password;
}
```

#### 📄 `api/domain/auth/dto/LoginResponse.java`

```java
package com.groo.api.domain.auth.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class LoginResponse {
    private final String accessToken;
    private final String grantType;
    
    public static LoginResponse of(String accessToken) {
        return LoginResponse.builder()
                .accessToken(accessToken)
                .grantType("Bearer")
                .build();
    }
}
```

#### 📄 `api/domain/auth/service/AuthService.java`

```java
package com.groo.api.domain.auth.service;

import com.groo.api.domain.auth.dto.LoginRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.NotFoundException;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.token.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 인증 API 서비스
 * - 로그인, 로그아웃, 토큰 재발급 처리
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {
    
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;
    
    @Value("${jwt.refresh-token-expiration}")
    private Long refreshTokenExpiration;
    
    /**
     * 일반 로그인
     */
    @Transactional
    public LoginResponse login(LoginRequest request) {
        Member member = memberRepository.findByMemberIdentity_Email(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 이메일: {}", request.getEmail());
                    return new NotFoundException(ErrorCode.MEMBER_NOT_FOUND);
                });
        
        if (!passwordEncoder.matches(request.getPassword(), 
                member.getMemberIdentity().getPasswordHash())) {
            log.warn("비밀번호 불일치: memberId={}", member.getMemberId());
            throw new UnauthorizedException(ErrorCode.MEMBER_PASSWORD_MISMATCH);
        }
        
        String accessToken = jwtTokenProvider.createAccessToken(member);
        String refreshToken = refreshTokenService.createRefreshToken(
                member.getMemberId(), 
                refreshTokenExpiration
        );
        
        log.info("로그인 성공: memberId={}, email={}", member.getMemberId(), request.getEmail());
        
        return LoginResponse.of(accessToken);
    }
    
    /**
     * 로그아웃
     */
    @Transactional
    public void logout(String refreshToken) {
        refreshTokenService.deleteRefreshToken(refreshToken);
        log.info("로그아웃 완료: refreshToken={}", refreshToken);
    }
    
    /**
     * Access Token 재발급
     */
    @Transactional
    public LoginResponse refreshAccessToken(String refreshToken) {
        var validatedToken = refreshTokenService.validateRefreshToken(refreshToken);
        
        Member member = memberRepository.findById(validatedToken.getMemberId())
                .orElseThrow(() -> new NotFoundException(ErrorCode.MEMBER_NOT_FOUND));
        
        String newAccessToken = jwtTokenProvider.createAccessToken(member);
        String newRefreshToken = refreshTokenService.rotateRefreshToken(
                refreshToken, 
                refreshTokenExpiration
        );
        
        log.info("토큰 재발급 완료: memberId={}", member.getMemberId());
        
        return LoginResponse.of(newAccessToken);
    }
}
```

#### 📄 `api/domain/auth/controller/AuthController.java`

```java
package com.groo.api.domain.auth.controller;

import com.groo.api.domain.auth.dto.LoginRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.domain.auth.service.AuthService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * 인증 관련 API 컨트롤러
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    
    private static final String REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
    private static final int REFRESH_TOKEN_COOKIE_MAX_AGE = 14 * 24 * 60 * 60;
    
    /**
     * 일반 로그인
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResult<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        
        LoginResponse loginResponse = authService.login(request);
        
        // Refresh Token을 HttpOnly Cookie로 설정
        setRefreshTokenCookie(response, loginResponse.getRefreshToken());
        
        return ResponseEntity.ok(ApiResult.success(loginResponse));
    }
    
    /**
     * 로그아웃
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResult<Void>> logout(
            @CookieValue(name = REFRESH_TOKEN_COOKIE_NAME, required = false) String refreshToken,
            HttpServletResponse response) {
        
        if (refreshToken != null) {
            authService.logout(refreshToken);
        }
        
        clearRefreshTokenCookie(response);
        
        return ResponseEntity.ok(ApiResult.success("로그아웃되었습니다."));
    }
    
    /**
     * Access Token 재발급
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResult<LoginResponse>> refreshToken(
            @CookieValue(name = REFRESH_TOKEN_COOKIE_NAME) String refreshToken,
            HttpServletResponse response) {
        
        LoginResponse loginResponse = authService.refreshAccessToken(refreshToken);
        setRefreshTokenCookie(response, loginResponse.getRefreshToken());
        
        return ResponseEntity.ok(ApiResult.success(loginResponse));
    }
    
    /**
     * 내 정보 조회 (인증 테스트용)
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResult<AuthUser>> getMyInfo(
            @AuthenticationPrincipal AuthUser authUser) {
        
        return ResponseEntity.ok(ApiResult.success(authUser));
    }
    
    private void setRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(REFRESH_TOKEN_COOKIE_MAX_AGE);
        response.addCookie(cookie);
    }
    
    private void clearRefreshTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}
```

---

## 5. 검증 및 테스트

### 5.1 통합 테스트 시나리오

1. **회원가입 → 로그인 → 인증 API 호출**
2. **토큰 재발급 테스트**
3. **로그아웃 후 재요청 차단**

---

## 6. 트러블슈팅

### 6.1 자주 발생하는 오류

| 증상 | 원인 | 해결 방법 |
|-----|-----|---------|
| 401 Unauthorized 계속 발생 | SecurityContext 미저장 | JwtAuthenticationFilter 로그 확인 |
| Redis 연결 실패 | Redis 서버 미실행 | `docker ps` 확인 |
| Secret Key 오류 | 256bit 미만 | 최소 32자 이상 설정 |
| CORS 에러 | allowCredentials 누락 | SecurityConfig 확인 |

---

## 7. 중요 규칙

1. **모듈 의존성 준수**: `api` → `domain` → `common`
2. **도메인 서비스**: 비즈니스 로직은 `domain` 모듈에 작성
3. **BasicException 사용**: 모든 비즈니스 예외는 BasicException 상속
4. **ApiResult 응답**: 모든 API는 ApiResult 형식으로 응답
5. **UUID 사용**: Refresh Token은 UUID (JWT 아님)

---

**본 문서는 Groo 프로젝트의 실제 구조에 맞춘 JWT 인증/인가 구현 가이드입니다.**
