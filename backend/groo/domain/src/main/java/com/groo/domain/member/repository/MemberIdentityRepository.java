package com.groo.domain.member.repository;

import com.groo.domain.member.entity.MemberIdentity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberIdentityRepository extends JpaRepository<MemberIdentity, Long> {

    // 이메일 중복 검사를 위한 메서드
    boolean existsByEmail(String email);
}