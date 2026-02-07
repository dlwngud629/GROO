package com.groo.domain.board.repository;

import com.groo.domain.board.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    Optional<Recommendation> findByPostPostIdAndMemberMemberId(Long postId, Long memberId);

    boolean existsByPostPostIdAndMemberMemberId(Long postId, Long memberId);

    @Query("""
            select r.post.postId
            from Recommendation r
            where r.member.memberId = :memberId
              and r.post.postId in :postIds
            """)
    List<Long> findRecommendedPostIdsByMemberIdAndPostIds(
            @Param("memberId") Long memberId,
            @Param("postIds") List<Long> postIds
    );
}
