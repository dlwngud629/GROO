package com.groo.api.domain.policy.controller;

import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.dto.PolicySearchRequest;
import com.groo.api.domain.policy.service.PolicyApiService;
import com.groo.api.domain.policy.service.PolicyRecommendationService;
import com.groo.api.domain.policy.service.PolicyScrapService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Policy API", description = "정책 정보 조회 및 스크랩 API")
@RestController
@RequestMapping("/api/v1/policies")
@RequiredArgsConstructor
public class PolicyController {

    private final PolicyApiService policyApiService;
    private final PolicyScrapService policyScrapService;

    private final PolicyRecommendationService policyRecommendationService;

    @Operation(summary = "정책 목록 조회", description = "지역, 카테고리, 검색어 기반으로 정책 목록을 페이징 조회합니다.")
    @GetMapping
    public ApiResult<Page<PolicyListResponse>> getPolicies(
            @ParameterObject PolicySearchRequest request,
            @ParameterObject @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal AuthUser authUser) {
        Long memberId = (authUser != null) ? authUser.getMemberId() : null;
        Page<PolicyListResponse> response = policyApiService.getPolicies(request, pageable, memberId);
        return ApiResult.success(response);
    }

    @Operation(summary = "맞춤 정책 추천", description = "로그인한 회원의 가족 정보(본인+부모+자녀)와 지역을 기반으로 맞춤 정책을 추천합니다.")
    @GetMapping("/recommend")
    public ApiResult<Page<PolicyListResponse>> getRecommendedPolicies(
            @ParameterObject @PageableDefault(size = 10) Pageable pageable,
            @AuthenticationPrincipal AuthUser authUser) {
        if (authUser == null) {
            throw new com.groo.common.exception.BasicException(com.groo.common.error.ErrorCode.UNAUTHORIZED_ACCESS);
        }
        Page<PolicyListResponse> response = policyRecommendationService.recommendPolicies(authUser.getMemberId(),
                pageable);
        return ApiResult.success(response);
    }

    @Operation(summary = "정책 상세 조회", description = "정책 ID로 상세 정보를 조회합니다.")
    @GetMapping("/{policyId}")
    public ApiResult<PolicyDetailResponse> getPolicyDetail(
            @PathVariable Long policyId,
            @AuthenticationPrincipal AuthUser authUser) {
        Long memberId = (authUser != null) ? authUser.getMemberId() : null;
        PolicyDetailResponse response = policyApiService.getPolicyDetail(policyId, memberId);
        return ApiResult.success(response);
    }

    @Operation(summary = "정책 스크랩", description = "관심 있는 정책을 스크랩(저장)합니다.")
    @PostMapping("/{policyId}/scrap")
    public ApiResult<Void> createScrap(
            @PathVariable Long policyId,
            @AuthenticationPrincipal AuthUser authUser) {
        if (authUser == null) {
            // SecurityConfig에서 막겠지만 이중 체크
            throw new com.groo.common.exception.BasicException(com.groo.common.error.ErrorCode.UNAUTHORIZED_ACCESS);
        }
        policyScrapService.createScrap(authUser.getMemberId(), policyId);
        return ApiResult.success("정책이 스크랩되었습니다.");
    }

    @Operation(summary = "정책 스크랩 취소", description = "스크랩한 정책을 삭제합니다.")
    @DeleteMapping("/{policyId}/scrap")
    public ApiResult<Void> deleteScrap(
            @PathVariable Long policyId,
            @AuthenticationPrincipal AuthUser authUser) {
        if (authUser == null) {
            throw new com.groo.common.exception.BasicException(com.groo.common.error.ErrorCode.UNAUTHORIZED_ACCESS);
        }
        policyScrapService.deleteScrap(authUser.getMemberId(), policyId);
        return ApiResult.success("스크랩이 취소되었습니다.");
    }
}
