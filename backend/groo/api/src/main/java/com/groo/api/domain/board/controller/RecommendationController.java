package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.RecommendationCreateResponse;
import com.groo.api.domain.board.dto.RecommendationStatusResponse;
import com.groo.api.domain.board.service.RecommendationApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/posts/{postId}/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationApiService recommendationApiService;

    /**
     * 추천 등록
     * [POST] /api/v1/posts/{postId}/recommendations
     */
    @PostMapping
    public ResponseEntity<ApiResult<RecommendationCreateResponse>> addRecommendation(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser) {
        RecommendationCreateResponse response = recommendationApiService.addRecommendation(postId, authUser.getMemberId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * 추천 취소
     * [DELETE] /api/v1/posts/{postId}/recommendations
     */
    @DeleteMapping
    public ResponseEntity<ApiResult<Map<String, Object>>> removeRecommendation(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser) {
        recommendationApiService.removeRecommendation(postId, authUser.getMemberId());
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResult.success(Map.of()));
    }

    /**
     * 추천 여부 조회
     * [GET] /api/v1/posts/{postId}/recommendations/me
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResult<RecommendationStatusResponse>> getRecommendationStatus(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser) {
        RecommendationStatusResponse response = recommendationApiService.getRecommendationStatus(postId, authUser.getMemberId());
        return ResponseEntity.ok(ApiResult.success(response));
    }
}
