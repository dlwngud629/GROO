package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.RecommendationCreateResponse;
import com.groo.api.domain.board.dto.RecommendationStatusResponse;
import com.groo.domain.board.entity.Recommendation;
import com.groo.domain.board.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RecommendationApiService {

    private final RecommendationService recommendationService;

    @Transactional
    public RecommendationCreateResponse addRecommendation(Long postId, Long memberId) {
        Recommendation recommendation = recommendationService.addRecommendation(postId, memberId);
        return new RecommendationCreateResponse(recommendation.getRecommendationId());
    }

    @Transactional
    public void removeRecommendation(Long postId, Long memberId) {
        recommendationService.removeRecommendation(postId, memberId);
    }

    @Transactional(readOnly = true)
    public RecommendationStatusResponse getRecommendationStatus(Long postId, Long memberId) {
        boolean recommended = recommendationService.isRecommended(postId, memberId);
        return new RecommendationStatusResponse(recommended);
    }
}
