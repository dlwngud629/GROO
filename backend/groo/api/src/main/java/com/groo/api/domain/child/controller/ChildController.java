package com.groo.api.domain.child.controller;

import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.api.domain.child.dto.ChildResponse;
import com.groo.api.domain.child.service.ChildApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/children")
@RequiredArgsConstructor
public class ChildController {

    private final ChildApiService childApiService;

    /**
     * 아이 추가 (등록)
     * [POST] /api/v1/children
     */
    @PostMapping
    public ResponseEntity<ApiResult<Map<String, Long>>> createChild(
            @AuthenticationPrincipal AuthUser authUser,
            @Valid @RequestBody ChildCreateRequest request) {

        Long childId = childApiService.createChild(authUser.getMemberId(), request);

        return ResponseEntity.ok(ApiResult.success(
                "아이 등록이 완료되었습니다.",
                Map.of("childId", childId)
        ));
    }

    /**
     * 아이 목록 조회
     * [GET] /api/v1/children
     */
    @GetMapping
    public ResponseEntity<ApiResult<List<ChildResponse>>> getChildren(@AuthenticationPrincipal AuthUser authUser) {
        List<ChildResponse> response = childApiService.getChildren(authUser.getMemberId());
        return ResponseEntity.ok(ApiResult.success("아이 목록 조회 성공", response));
    }
}
