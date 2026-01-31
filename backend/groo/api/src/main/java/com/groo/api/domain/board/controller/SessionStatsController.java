package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.SessionStatsResponse;
import com.groo.api.domain.board.service.SessionStatsApiService;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/chat-sessions/stats")
@RequiredArgsConstructor
public class SessionStatsController {

    private final SessionStatsApiService sessionStatsApiService;

    /**
     * 세션 통계 조회
     * [GET] /api/v1/admin/chat-sessions/stats?date=YYYY-MM-DD
     */
    @GetMapping
    public ResponseEntity<ApiResult<SessionStatsResponse>> getSessionStats(@RequestParam String date) {
        SessionStatsResponse response = sessionStatsApiService.getSessionStats(date);
        return ResponseEntity.ok(ApiResult.success(response));
    }
}
