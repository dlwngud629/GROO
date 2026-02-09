package com.groo.api.domain.policy.controller;

import com.groo.common.response.ApiResult;
import com.groo.api.domain.policy.dto.PolicyAdminListResponse;
import com.groo.api.domain.policy.dto.PolicyVisibilityRequest;
import com.groo.api.domain.policy.dto.PolicySearchRequest;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import com.groo.domain.policy.service.PolicyAdminService;
import com.groo.domain.policy.service.PolicySyncService;
import com.groo.domain.policy.service.PolicySyncService.SyncResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.Parameters;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Policy Admin API", description = "정책 관리자 API (동기화 등)")
@RestController
@RequestMapping("/api/v1/admin/policies")
@RequiredArgsConstructor
public class PolicyAdminController {

    private final PolicySyncService policySyncService;
    private final PolicyAdminService policyAdminService;
    private final PolicyRepository policyRepository;

    @Operation(summary = "정책 데이터 동기화 (수동 트리거)", description = "Open API에서 데이터를 수집하여 DB를 동기화합니다. type=sample: 1페이지, page=N: N페이지, 기본: 전체")
    @PostMapping("/sync")
    public ApiResult<SyncResult> triggerSync(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer page) {
        // 1. 특정 페이지 동기화 (page 파라미터 우선)
        if (page != null && page > 0) {
            return ApiResult.success(policySyncService.syncSpecificPagePolicies(page));
        }

        // 2. 샘플 동기화 (1페이지만)
        if ("sample".equalsIgnoreCase(type)) {
            return ApiResult.success(policySyncService.syncSamplePolicies());
        }

        // 3. 전체 동기화
        return ApiResult.success(policySyncService.syncPolicies());
    }

    @Operation(summary = "정책 공개/숨김 처리", description = "관리자가 특정 정책을 숨기거나 다시 공개합니다.")
    @PatchMapping("/{policyId}/visibility")
    public ApiResult<String> updateVisibility(
            @PathVariable Long policyId,
            @RequestBody PolicyVisibilityRequest request) {
        policyAdminService.updatePolicyVisibility(policyId, request.getIsVisible());

        String action = request.getIsVisible() ? "공개" : "숨김";
        String prev = request.getIsVisible() ? "숨김" : "공개";
        return ApiResult.success(String.format("정책 %s 처리 되었습니다. (이전 상태: %s)", action, prev));
    }

    @Operation(summary = "관리자 정책 목록 조회", description = "숨겨진 정책을 포함하여 모든 정책을 조회합니다.")
    @Parameters({
            @Parameter(name = "page", description = "페이지 번호 (0..N)", in = ParameterIn.QUERY, schema = @Schema(type = "integer", defaultValue = "0")),
            @Parameter(name = "size", description = "페이지 크기", in = ParameterIn.QUERY, schema = @Schema(type = "integer", defaultValue = "20")),
            @Parameter(name = "sort", description = "정렬 (ex: createdAt,desc)", in = ParameterIn.QUERY, schema = @Schema(type = "string"))
    })
    @GetMapping
    public ApiResult<Page<PolicyAdminListResponse>> getPolicies(
            @ParameterObject PolicySearchRequest request,
            @Parameter(hidden = true) @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        Page<Policy> policies = policyRepository.findAllByFilters(
                request.getRegion(),
                request.getCategory(),
                request.getKeyword(),
                request.getAge(),
                request.getSortBy(),
                request.getIsVisible(), // 요청된 필터 적용 (null=전체, true=공개, false=숨김)
                pageable);

        return ApiResult.success(policies.map(PolicyAdminListResponse::from));
    }
}
