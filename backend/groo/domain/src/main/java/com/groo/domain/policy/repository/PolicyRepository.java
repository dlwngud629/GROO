package com.groo.domain.policy.repository;

import com.groo.domain.policy.entity.Policy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;

import java.util.Optional;

public interface PolicyRepository extends JpaRepository<Policy, Long>,
        QuerydslPredicateExecutor<Policy>, PolicyRepositoryCustom {

    // 기본 CRUD는 JpaRepository에서 제공
    // QueryDSL을 이용한 동적 검색은 커스텀 메서드에서 구현

    /**
     * [Open API 동기화] external_id로 정책 조회
     * Upsert 로직에서 기존 데이터 확인용
     * 
     * @param externalId 외부 서비스 ID (사회보장정보원 서비스ID)
     * @return 해당 external_id의 정책 (Optional)
     */
    Optional<Policy> findByExternalId(String externalId);
}
