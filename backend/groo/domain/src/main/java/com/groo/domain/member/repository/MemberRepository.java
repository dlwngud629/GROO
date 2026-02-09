package com.groo.domain.member.repository;

import com.groo.domain.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// JpaRepository<Entity, ID Type>:
// 기본적인 CRUD 메서드(save, findById, delete 등)를 스프링이 자동으로 만들어줌.
public interface MemberRepository extends JpaRepository<Member, Long> {

    // 닉네임 중복 검사를 위해 필요한 쿼리 메서드.
    // SQL: SELECT count(*) > 0 FROM member WHERE nickname = ?
    boolean existsByNickname(String nickname);

    // 부모 회원끼리만 닉네임 중복 검사 (parentMember가 null인 경우만 대상)
    boolean existsByNicknameAndParentMemberIsNull(String nickname);

    // 이메일로 회원 조회 (로그인용)
    // Member 엔티티 내부의 memberIdentity 필드를 통해 email 조건으로 검색
    Optional<Member> findByMemberIdentity_Email(String email);

    // 특정 부모 하위에 동일한 닉네임의 자녀가 있는지 확인
    boolean existsByParentMemberAndNickname(Member parentMember, String nickname);

    // 부모 계정으로 자녀 목록 조회
    List<Member> findByParentMember(Member parentMember);

    List<Member> findByParentMemberMemberIdIn(List<Long> parentMemberIds);

    // 소셜 로그인 정보(Provider Type + ID)로 회원 조회
    Optional<Member> findByMemberIdentity_ProviderTypeAndMemberIdentity_ProviderId(String providerType, String providerId);
}