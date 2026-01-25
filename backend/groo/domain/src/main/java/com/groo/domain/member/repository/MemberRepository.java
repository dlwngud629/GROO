package com.groo.domain.member.repository;

import com.groo.domain.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {
    // TODO: Add custom query methods
}
