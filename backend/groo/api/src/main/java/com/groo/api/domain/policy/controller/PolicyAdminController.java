package com.groo.api.domain.policy.controller;

import com.groo.common.response.ApiResult;
import com.groo.domain.policy.service.PolicySyncService;
import com.groo.domain.policy.service.PolicySyncService.SyncResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Policy Admin API", description = "정책 관리자 API (동기화 등)")
@RestController
@RequestMapping("/api/v1/admin/policies")
@RequiredArgsConstructor
public class PolicyAdminController {

    private final PolicySyncService policySyncService;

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
}
