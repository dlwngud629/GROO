package com.groo.domain.policy.repository;

import com.groo.domain.policy.entity.Policy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.querydsl.QuerydslPredicateExecutor;

public interface PolicyRepository extends JpaRepository<Policy, Long>,
        QuerydslPredicateExecutor<Policy>, PolicyRepositoryCustom {

    // 기본 CRUD는 JpaRepository에서 제공
    // QueryDSL을 이용한 동적 검색은 커스텀 메서드에서 구현

    // 크롤링 시 중복 URL 체크용
    boolean existsByCrawledUrl(String crawledUrl);
}
