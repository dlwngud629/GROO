package com.groo.domain.policy.repository;

import com.groo.domain.policy.entity.Policy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PolicyRepositoryCustom {
    /**
     * QueryDSL 기반 동적 필터링 검색
     * 
     * @param region   지역 필터 (nullable)
     * @param category 카테고리 필터 (nullable)
     * @param keyword  제목 키워드 (nullable)
     * @param pageable 페이징 정보
     * @return 필터링된 정책 페이지
     */
    Page<Policy> findAllByFilters(String region, String category, String keyword, Integer age, String sortBy,
            Boolean isVisible, Pageable pageable);

    Page<Policy> findAllByRegionAndAges(String region, java.util.List<Integer> ages, Pageable pageable);
}
