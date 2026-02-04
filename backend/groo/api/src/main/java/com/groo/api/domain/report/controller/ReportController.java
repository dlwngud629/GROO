package com.groo.api.domain.report.controller;

import com.groo.api.domain.report.dto.ReportListResponse;
import com.groo.api.domain.report.service.ReportApiService;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ReportController {

    private final ReportApiService reportApiService;

    /**
     * 리포트 목록 조회
     * [GET] /api/v1/reports/{memberId}
     */
    @GetMapping("/reports/{memberId}")
    public ResponseEntity<ApiResult<ReportListResponse>> getReports(@PathVariable Long memberId) {
        ReportListResponse response = reportApiService.getReports(memberId);
        return ResponseEntity.ok(ApiResult.success(response));
    }
}
