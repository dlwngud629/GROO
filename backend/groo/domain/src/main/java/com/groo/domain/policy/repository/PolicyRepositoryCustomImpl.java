package com.groo.domain.policy.repository;

import com.groo.domain.policy.entity.Policy;
import com.querydsl.core.types.dsl.BooleanExpression;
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
    public Page<Policy> findAllByFilters(String region, String category, String keyword, String sortBy,
            Pageable pageable) {
        // Content query
        List<Policy> content = queryFactory
                .selectFrom(policy)
                .where(
                        regionEq(region),
                        categoryEq(category),
                        titleContains(keyword),
                        notExpired())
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
                        notExpired());

        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    /**
     * 지역 필터 (null이면 조건 무시)
     * "전국" 정책은 항상 포함
     */
    private BooleanExpression regionEq(String region) {
        if (!StringUtils.hasText(region)) {
            return null;
        }
        return policy.region.eq(region).or(policy.region.eq("전국"));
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
     * 마감된 정책 제외 (오늘 이후 종료되거나, 종료일이 없는 경우)
     */
    private BooleanExpression notExpired() {
        return policy.endDate.goe(java.time.LocalDate.now())
                .or(policy.endDate.isNull());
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
