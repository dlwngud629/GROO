package com.groo.api.domain.child.controller;

import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.api.domain.child.dto.ChildUpdateRequest;
import com.groo.api.domain.child.dto.ChildResponse;
import com.groo.api.domain.child.dto.ChildDetailResponse;
import com.groo.api.domain.child.service.ChildApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Child", description = "자녀 관련 API (등록, 목록/상세 조회, 정보 수정, 삭제)")
@RestController
@RequestMapping("/api/v1/children")
@RequiredArgsConstructor
public class ChildController {

    private final ChildApiService childApiService;

    /**
     * 아이 추가 (등록)
     * [POST] /api/v1/children
     */
    @Operation(summary = "자녀 등록", description = "로그인한 부모 회원 하위에 새로운 자녀를 등록합니다.")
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
    @Operation(summary = "자녀 목록 조회", description = "로그인한 부모 회원의 모든 자녀 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResult<List<ChildResponse>>> getChildren(@AuthenticationPrincipal AuthUser authUser) {
        List<ChildResponse> response = childApiService.getChildren(authUser.getMemberId());
        return ResponseEntity.ok(ApiResult.success("아이 목록 조회 성공", response));
    }

    /**
     * 아이 상세 조회
     * [GET] /api/v1/children/{childId}
     */
    @Operation(summary = "자녀 상세 조회", description = "특정 자녀의 상세 정보를 조회합니다. (본인 자녀만 가능)")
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
    @Operation(summary = "자녀 정보 수정", description = "자녀의 닉네임, 생년월일, 성별, 프로필 이미지를 수정합니다.")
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
    @Operation(summary = "자녀 삭제", description = "특정 자녀 데이터를 영구 삭제합니다.")
    @DeleteMapping("/{childId}")
    public ResponseEntity<ApiResult<Void>> deleteChild(
            @AuthenticationPrincipal AuthUser authUser,
            @PathVariable Long childId) {
        childApiService.deleteChild(authUser.getMemberId(), childId);
        return ResponseEntity.ok(ApiResult.success("아이 정보가 삭제되었습니다.", null));
    }
}
