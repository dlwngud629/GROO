package com.groo.api.global.security.context;

import lombok.Builder;
import lombok.Getter;
import lombok.ToString;

import java.io.Serializable;

/**
 * 인증된 사용자 정보를 담는 DTO (Authentication Principal)
 *
 * [역할]
 * - Spring Security의 SecurityContext에 저장되는 '로그인한 사용자' 객체.
 * - Controller에서 @AuthenticationPrincipal AuthUser authUser 형태로 쉽게 꺼내 쓸 수 있음.
 *
 * [확장성]
 * - UserDetails를 직접 구현하지 않고 별도 DTO로 만든 이유는,
 *   Entity(Member)와 인증 객체를 분리하여 결합도를 낮추고,
 *   필요한 정보만 가볍게 담기 위해서입니다(Serialization 효율).
 */
@Getter
@Builder
@ToString
public class AuthUser implements Serializable {

    // 직렬화 버전 UID (분산 환경 세션 공유 시 필요할 수 있으나, Stateless JWT에선 필수 아님. 관례상 추가)
    private static final long serialVersionUID = 1L;

    /**
     * 회원 PK
     * - DB 조회를 위한 가장 중요한 식별자.
     */
    private final Long memberId;

    /**
     * 관리자 여부
     * - Role을 문자열("ROLE_ADMIN")로 관리하는 것보다 boolean이 직관적일 때가 있어 포함.
     * - 권한 체크 시 사용.
     */
    private final boolean adminYn;

    /**
     * 소셜 로그인 여부
     * - 비밀번호 변경 불가 등의 로직 처리에 사용.
     */
    private final boolean socialLoginYn;

    /**
     * 정적 팩토리 메서드
     * - 객체 생성 로직을 캡슐화하여 가독성을 높임.
     */
    public static AuthUser of(Long memberId, boolean adminYn, boolean socialLoginYn) {
        return AuthUser.builder()
                .memberId(memberId)
                .adminYn(adminYn)
                .socialLoginYn(socialLoginYn)
                .build();
    }

    /**
     * 관리자 권한 확인 편의 메서드
     */
    public boolean hasAdminRole() {
        return this.adminYn;
    }
}
