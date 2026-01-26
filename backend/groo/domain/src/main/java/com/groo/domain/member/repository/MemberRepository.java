package com.groo.domain.member.repository;

import com.groo.domain.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

// JpaRepository<Entity, ID Type>:
// 기본적인 CRUD 메서드(save, findById, delete 등)를 스프링이 자동으로 만들어줌.
public interface MemberRepository extends JpaRepository<Member, Long> {

    // 닉네임 중복 검사를 위해 필요한 쿼리 메서드.
    // SQL: SELECT count(*) > 0 FROM member WHERE nickname = ?
    boolean existsByNickname(String nickname);
}