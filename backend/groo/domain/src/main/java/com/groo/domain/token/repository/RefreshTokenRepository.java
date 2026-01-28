package com.groo.domain.token.repository;

import com.groo.domain.token.entity.RefreshToken;
import org.springframework.context.annotation.Profile;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * RefreshToken Redis Repository
 *
 * [역할]
 * - Redis와의 통신을 담당하는 Data Access Layer.
 * - Spring Data Redis의 CrudRepository를 상속받아 기본적인 저장, 조회, 삭제 기능을
 *   구현체 없이 인터페이스만으로 사용할 수 있음.
 */
@Repository
public interface RefreshTokenRepository extends CrudRepository<RefreshToken, String> {

    /**
     * memberId로 Refresh Token 조회
     *
     * [작동 원리]
     * - RefreshToken 엔티티의 memberId 필드에 @Indexed가 붙어있어서 가능.
     * - 다중 기기 로그인(폰, PC 동시 접속)을 허용한다면 List<RefreshToken>으로 받아야 하고,
     *   단일 기기 접속만 허용한다면 Optional<RefreshToken>으로 받아서 기존 것을 덮어씀.
     * - 현재 정책은 다중 로그인을 고려하여 만들되, 조회는 단건으로 예시를 잡았음.
     *   (필요시 List로 변경 가능)
     */
    Optional<RefreshToken> findByMemberId(Long memberId);

    /**
     * memberId로 회원의 모든 Refresh Token 삭제
     *
     * [용도]
     * - '모든 기기에서 로그아웃' 기능을 구현할 때 사용.
     * - 예: 비밀번호 변경 시 보안을 위해 모든 기기에서 강제 로그아웃 시킬 때.
     */
    void deleteByMemberId(Long memberId);

    /**
     * tokenValue로 존재 여부 확인
     *
     * [용도]
     * - 토큰이 유효한지(DB에 있는지) 빠르게 체크할 때 사용.
     * - 데이터를 다 가져오는 것보다 존재 여부만 확인하는 것이 성능상 이득.
     */
    boolean existsByTokenValue(String tokenValue);
}
