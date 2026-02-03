package com.groo.domain.policy.repository;

import com.groo.domain.common.enums.Region;
import com.groo.domain.policy.entity.Policy;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import java.util.List;

import static com.groo.domain.policy.entity.QPolicy.policy;

@Repository
@RequiredArgsConstructor
public class PolicyRepositoryCustomImpl implements PolicyRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Policy> findAllByFilters(String region, String category, String keyword, Integer age, String sortBy,
            Boolean isVisible, Pageable pageable) {
        // Content query
        List<Policy> content = queryFactory
                .selectFrom(policy)
                .where(
                        regionEq(region),
                        categoryEq(category),
                        titleContains(keyword),
                        ageBetween(age),
                        notExpired(),
                        visibleEq(isVisible))
                .orderBy(getOrderSpecifier(sortBy))
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        // Count query (optimized with PageableExecutionUtils)
        JPAQuery<Long> countQuery = queryFactory
                .select(policy.count())
                .from(policy)
                .where(
                        regionEq(region),
                        categoryEq(category),
                        titleContains(keyword),
                        ageBetween(age),
                        notExpired(),
                        visibleEq(isVisible));

        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    @Override
    public Page<Policy> findAllByRegionAndAges(String region, java.util.List<Integer> ages, Pageable pageable) {
        // Content query
        List<Policy> content = queryFactory
                .selectFrom(policy)
                .where(
                        regionEq(region),
                        ageIn(ages),
                        notExpired())
                .orderBy(policy.createdAt.desc()) // 기본 최신순
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        // Count query
        JPAQuery<Long> countQuery = queryFactory
                .select(policy.count())
                .from(policy)
                .where(
                        regionEq(region),
                        ageIn(ages),
                        notExpired());

        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    /**
     * 지역 필터 (null이면 조건 무시)
     * 클라이언트는 코드("11") 또는 이름("서울") 모두 전송 가능
     * "전국" 정책은 항상 포함
     */

    // ... (existing imports)

    /**
     * 지역 필터 (null이면 조건 무시)
     * 클라이언트는 코드("11") 또는 이름("서울") 모두 전송 가능
     * "전국" 정책은 항상 포함
     */
    private BooleanExpression regionEq(String regionInput) {
        if (!StringUtils.hasText(regionInput)) {
            return null;
        }
        // 코드 또는 이름으로 Region Enum 찾기
        Region targetRegion = Region.fromCodeOrName(regionInput).orElse(null);
        if (targetRegion == null) {
            // 매칭되는 지역 없음 -> 전국(ALL) 정책만 노출 (Fallback)
            return policy.region.eq(Region.ALL);
        }
        // 해당 지역 + "전국(ALL)" 정책 포함
        return policy.region.eq(targetRegion).or(policy.region.eq(Region.ALL));
    }

    /**
     * 카테고리 필터 (null이면 조건 무시)
     */
    private BooleanExpression categoryEq(String category) {
        return StringUtils.hasText(category) ? policy.category.eq(category) : null;
    }

    /**
     * 제목 키워드 검색 (null이면 조건 무시)
     */
    private BooleanExpression titleContains(String keyword) {
        return StringUtils.hasText(keyword) ? policy.title.contains(keyword) : null;
    }

    /**
     * 다중 나이 필터 (OR 조건)
     * 가족 구성원들의 나이 중 하나라도 해당되면 포함
     */
    private com.querydsl.core.types.dsl.BooleanExpression ageIn(java.util.List<Integer> ages) {
        if (ages == null || ages.isEmpty()) {
            return null;
        }
        com.querydsl.core.types.dsl.BooleanExpression result = null;
        for (Integer age : ages) {
            if (result == null) {
                result = ageBetween(age);
            } else {
                result = result.or(ageBetween(age));
            }
        }
        return result;
    }

    /**
     * 나이 필터 (null이면 조건 무시)
     * 조건: minAge <= age <= maxAge
     * - minAge null -> 0세로 간주
     * - maxAge null -> 제한 없음으로 간주
     */
    private BooleanExpression ageBetween(Integer age) {
        if (age == null) {
            return null;
        }
        // minAge가 null이면 0으로 처리, 아니면 minAge <= age
        BooleanExpression goeMin = policy.minAge.isNull().or(policy.minAge.loe(age));

        // maxAge가 null이면 무제한, 아니면 maxAge >= age
        BooleanExpression loeMax = policy.maxAge.isNull().or(policy.maxAge.goe(age));

        return goeMin.and(loeMax);
    }

    /**
     * 마감된 정책 제외 (오늘 이후 종료되거나, 종료일이 없는 경우)
     */
    private BooleanExpression notExpired() {
        return policy.endDate.goe(java.time.LocalDate.now())
                .or(policy.endDate.isNull());
    }

    /**
     * 공개 여부 필터
     * - isVisible == null : 전체 조회 (관리자용)
     * - isVisible == true : 공개('Y')만 조회
     * - isVisible == false : 숨김('N')만 조회
     */
    private BooleanExpression visibleEq(Boolean isVisible) {
        if (isVisible == null) {
            return null; // 전체 조회
        }
        return isVisible ? policy.visibleYn.eq("Y") : policy.visibleYn.eq("N");
    }

    /**
     * 정렬 조건
     */
    private com.querydsl.core.types.OrderSpecifier<?> getOrderSpecifier(String sortBy) {
        if ("deadline".equals(sortBy)) {
            // 마감 임박 순 (종료일이 가까운 순서, null은 마지막)
            return policy.endDate.asc().nullsLast();
        }
        // 기본: 최신순
        return policy.createdAt.desc();
    }
}
