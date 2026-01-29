package com.groo.api.domain.policy.controller;

import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.dto.PolicySearchRequest;
import com.groo.api.domain.policy.service.PolicyApiService;
import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Policy API", description = "정책 정보 조회 API")
@RestController
@RequestMapping("/api/v1/policies")
@RequiredArgsConstructor
public class PolicyController {

    private final PolicyApiService policyApiService;

    @Operation(summary = "정책 목록 조회", description = "지역, 카테고리, 검색어 기반으로 정책 목록을 페이징 조회합니다.")
    @GetMapping
    public ApiResult<Page<PolicyListResponse>> getPolicies(
            @ParameterObject PolicySearchRequest request,
            @ParameterObject @PageableDefault(size = 10) Pageable pageable
    ) {
        Page<PolicyListResponse> response = policyApiService.getPolicies(request, pageable);
        return ApiResult.success(response);
    }

    @Operation(summary = "정책 상세 조회", description = "정책 ID로 상세 정보를 조회합니다.")
    @GetMapping("/{policyId}")
    public ApiResult<PolicyDetailResponse> getPolicyDetail(@PathVariable Long policyId) {
        PolicyDetailResponse response = policyApiService.getPolicyDetail(policyId);
        return ApiResult.success(response);
    }
}
