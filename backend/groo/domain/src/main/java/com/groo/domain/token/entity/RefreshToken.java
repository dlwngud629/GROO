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
 *
 * [역할]
 * - Redis에 저장되는 Refresh Token 정보를 정의.
 * - RDB(Oracle)가 아닌 In-Memory DB(Redis)를 사용하는 이유는
 *   토큰의 '만료'와 '잦은 조회/삭제' 특성상 Redis가 훨씬 빠르고 효율적이기 때문.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED) // JPA처럼 기본 생성자는 필수.
@RedisHash(value = "refreshToken") // Redis Key Prefix 설정 (예: refreshToken:uuid-값)
public class RefreshToken {

    /**
     * Redis Key (UUID 토큰값과 동일하게 사용)
     * - @Id: 이 필드가 Redis의 Key
     * - 토큰 값 자체를 ID로 쓰는 이유: 클라이언트가 보낸 토큰 값으로 바로 찾기 위해서.
     */
    @Id
    private String id;

    /**
     * 회원 ID (검색용 인덱스)
     * - @Indexed: Redis는 기본적으로 Key로만 조회가 가능하지만,
     *   이 어노테이션을 붙이면 'findByMemberId' 처럼 값으로도 조회가 가능해집니다.
     * - 용도: 한 회원의 모든 기기 로그아웃(모든 토큰 삭제) 기능을 위해 필요.
     */
    @Indexed
    private Long memberId;

    /**
     * UUID 형식의 Refresh Token 값
     * - 실제 클라이언트에게 전달되는 값
     * - JWT가 아닌 랜덤 UUID를 쓰는 이유: Refresh Token은 단순히 '저장소에 있냐 없냐'로
     *   유효성을 판단하므로, 정보를 담을 필요가 없어 보안상 더 안전한 랜덤값을 씀.
     */
    private String tokenValue;

    /**
     * 토큰 생성 시간
     * - 디버깅이나 감사(Audit) 목적으로 저장.
     */
    private LocalDateTime createdAt;

    /**
     * TTL (Time To Live) - 초 단위
     * - @TimeToLive: 이 시간이 지나면 Redis가 알아서 데이터를 삭제.
     * - 덕분에 만료된 토큰을 지우는 배치 작업을 따로 만들 필요가 없음. (Redis의 장점)
     */
    @TimeToLive
    private Long expiration;

    @Builder
    public RefreshToken(Long memberId, String tokenValue, Long expiration) {
        this.id = tokenValue;  // 검색 효율을 위해 토큰값을 Key로 사용
        this.memberId = memberId;
        this.tokenValue = tokenValue;
        this.createdAt = LocalDateTime.now();
        this.expiration = expiration;
    }

    /**
     * Refresh Token 회전 (Rotation)
     *
     * [구현 이유]
     * - 보안 강화 기법. Access Token을 재발급받을 때, 기존 Refresh Token도 버리고
     *   새로운 Refresh Token으로 교체.
     * - 만약 해커가 Refresh Token을 훔쳤더라도, 진짜 주인이 한 번이라도 재발급을 받으면
     *   해커가 가진 구형 토큰은 무효화되므로 피해를 줄일 수 있음.
     */
    public void rotate(String newTokenValue, Long expiration) {
        this.id = newTokenValue;
        this.tokenValue = newTokenValue;
        this.expiration = expiration;
        this.createdAt = LocalDateTime.now();
    }

    /**
     * 토큰 만료 여부 확인 (Java 레벨)
     * - Redis가 자동으로 지워주지만, 혹시 모를 딜레이나 로직 검증을 위해
     *   애플리케이션 레벨에서도 한 번 더 확인하는 방어 코드.
     */
    public boolean isExpired() {
        return LocalDateTime.now().isAfter(createdAt.plusSeconds(expiration));
    }
}
