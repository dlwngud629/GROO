package com.groo.api.domain.member.controller;

import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.api.domain.member.dto.MemberResponse;
import com.groo.api.domain.member.service.MemberApiService;
import com.groo.common.response.ApiResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController // @Controller + @ResponseBody (JSON 반환)
@RequestMapping("/api/v1/members") // 공통 URL 프리픽스
@RequiredArgsConstructor
public class MemberController {

    private final MemberApiService memberApiService;

    /**
     * 회원 가입 API
     * [POST] /api/v1/members
     */
    @PostMapping
    // @Valid: DTO에 붙은 @NotBlank 등의 제약 조건을 검사.
    public ApiResult<Long> join(@Valid @RequestBody MemberCreateRequest request) {
        Long memberId = memberApiService.register(request);
        return ApiResult.success("회원가입이 완료되었습니다.", memberId);
    }

    /**
     * 회원 단건 조회 API
     * [GET] /api/v1/members/{memberId}
     */
    @GetMapping("/{memberId}")
    public ApiResult<MemberResponse> getMember(@PathVariable Long memberId) {
        MemberResponse response = memberApiService.getMember(memberId);
        return ApiResult.success(response);
    }
}