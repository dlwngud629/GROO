package com.groo.api.domain.mileage.controller;

import com.groo.api.domain.mileage.dto.MileageRequest;
import com.groo.api.domain.mileage.dto.MileageResponse;
import com.groo.api.domain.mileage.service.MileageApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/mileage")
@RequiredArgsConstructor
public class MileageController {

    private final MileageApiService mileageApiService;

    /**
     * 마일리지 추가
     * [POST] /api/v1/mileage/add
     */
    @PostMapping("/add")
    public ResponseEntity<ApiResult<MileageResponse>> addMileage(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody MileageRequest request) {
        MileageResponse response = mileageApiService.addMileage(authUser.getMemberId(), request.getAmount());
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 마일리지 차감
     * [POST] /api/v1/mileage/deduct
     */
    @PostMapping("/deduct")
    public ResponseEntity<ApiResult<MileageResponse>> deductMileage(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody MileageRequest request) {
        MileageResponse response = mileageApiService.deductMileage(authUser.getMemberId(), request.getAmount());
        return ResponseEntity.ok(ApiResult.success(response));
    }
}
