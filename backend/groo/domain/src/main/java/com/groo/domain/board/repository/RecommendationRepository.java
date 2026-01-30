package com.groo.domain.board.repository;

import com.groo.domain.board.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    Optional<Recommendation> findByPostPostIdAndMemberMemberId(Long postId, Long memberId);

    boolean existsByPostPostIdAndMemberMemberId(Long postId, Long memberId);
}
