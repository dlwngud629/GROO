package com.groo.api.domain.child.controller;

import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.api.domain.child.dto.ChildUpdateRequest;
import com.groo.api.domain.child.dto.ChildResponse;
import com.groo.api.domain.child.dto.ChildDetailResponse;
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

    /**
     * 아이 상세 조회
     * [GET] /api/v1/children/{childId}
     */
    @GetMapping("/{childId}")
    public ResponseEntity<ApiResult<ChildDetailResponse>> getChildDetail(
            @AuthenticationPrincipal AuthUser authUser,
            @PathVariable Long childId) {
        ChildDetailResponse response = childApiService.getChildDetail(authUser.getMemberId(), childId);
        return ResponseEntity.ok(ApiResult.success("아이 정보 조회 성공", response));
    }

    /**
     * 아이 정보 수정
     * [PATCH] /api/v1/children/{childId}
     */
    @PatchMapping("/{childId}")
    public ResponseEntity<ApiResult<Void>> updateChild(
            @AuthenticationPrincipal AuthUser authUser,
            @PathVariable Long childId,
            @RequestBody ChildUpdateRequest request) {
        childApiService.updateChild(authUser.getMemberId(), childId, request);
        return ResponseEntity.ok(ApiResult.success("아이 정보가 수정되었습니다.", null));
    }

    /**
     * 아이 삭제
     * [DELETE] /api/v1/children/{childId}
     */
    @DeleteMapping("/{childId}")
    public ResponseEntity<ApiResult<Void>> deleteChild(
            @AuthenticationPrincipal AuthUser authUser,
            @PathVariable Long childId) {
        childApiService.deleteChild(authUser.getMemberId(), childId);
        return ResponseEntity.ok(ApiResult.success("아이 정보가 삭제되었습니다.", null));
    }
}
