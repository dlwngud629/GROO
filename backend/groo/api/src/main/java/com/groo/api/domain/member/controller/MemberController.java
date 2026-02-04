package com.groo.api.domain.member.controller;

import com.groo.api.domain.auth.dto.EmailSendRequest;
import com.groo.api.domain.auth.dto.EmailVerifyRequest;
import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.api.domain.member.dto.MemberUpdateRequest;
import com.groo.api.domain.member.dto.PasswordChangeRequest;
import com.groo.api.domain.member.dto.PasswordResetConfirmRequest;
import com.groo.api.domain.member.dto.MemberDeleteRequest;
import com.groo.api.domain.member.dto.MemberResponse;
import com.groo.api.domain.member.service.MemberApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

import com.groo.api.domain.member.dto.KakaoSignupRequest;

@Tag(name = "Member", description = "회원 관련 API (회원가입, 프로필 관리, 비밀번호 변경/재설정, 탈퇴 등)")
@RestController
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberApiService memberApiService;

    /**
     * 카카오 회원가입
     * [POST] /api/v1/members/kakao
     */
    @Operation(summary = "카카오 회원가입", description = "카카오 로그인 시 409 응답을 받은 경우, 추가 정보를 입력하여 가입합니다.")
    @PostMapping("/kakao")
    public ResponseEntity<ApiResult<Map<String, Long>>> registerKakao(
            @Valid @RequestBody KakaoSignupRequest request) {

        Long memberId = memberApiService.registerKakao(request);

        return ResponseEntity.ok(ApiResult.success(
                "카카오 회원가입이 완료되었습니다.",
                Map.of("memberId", memberId)
        ));
    }

    /**
     * 일반 회원가입
     * [POST] /api/v1/members
     */
    @Operation(summary = "일반 회원가입", description = """
            이메일 인증 완료 후, 부모 회원 정보를 입력하여 가입합니다.
            
            **[필수 진행 순서]**
            1. `POST /api/v1/auth/email/send` (인증 코드 발송)
            2. `POST /api/v1/auth/email/verify` (인증 코드 검증)
            3. **본 API 호출**
            """)
    @PostMapping
    public ResponseEntity<ApiResult<Map<String, Long>>> register(
            @Valid @RequestBody MemberCreateRequest request) {
        
        Long memberId = memberApiService.register(request);
        
        return ResponseEntity.ok(ApiResult.success(
                "회원가입이 완료되었습니다.",
                Map.of("memberId", memberId)
        ));
    }

    /**
     * 비밀번호 재설정 요청
     * [POST] /api/v1/members/password/reset/request
     */
    @Operation(summary = "비밀번호 재설정 요청 (비로그인)", description = "비밀번호 분실 시, 이메일 인증 코드를 발송합니다. (소셜 회원은 불가)")
    @PostMapping("/password/reset/request")
    public ResponseEntity<ApiResult<Void>> requestPasswordReset(@Valid @RequestBody EmailSendRequest request) {
        memberApiService.requestPasswordReset(request.getEmail());
        return ResponseEntity.ok(ApiResult.success("비밀번호 재설정 인증 코드가 발송되었습니다.", null));
    }

    /**
     * 비밀번호 재설정 인증 코드 검증
     * [POST] /api/v1/members/password/reset/verify
     */
    @Operation(summary = "비밀번호 재설정 인증 코드 검증", description = "발송된 비밀번호 재설정 인증 코드를 검증합니다.")
    @PostMapping("/password/reset/verify")
    public ResponseEntity<ApiResult<Void>> verifyPasswordReset(@Valid @RequestBody EmailVerifyRequest request) {
        memberApiService.verifyPasswordReset(request.getEmail(), request.getCode());
        return ResponseEntity.ok(ApiResult.success("비밀번호 재설정 인증이 완료되었습니다.", null));
    }

    /**
     * 비밀번호 최종 재설정
     * [PATCH] /api/v1/members/password/reset
     */
    @Operation(summary = "비밀번호 최종 재설정", description = """
            인증 완료 후, 새로운 비밀번호를 설정합니다.
            
            **[필수 진행 순서]**
            1. `POST /api/v1/members/password/reset/request` (인증 코드 발송)
            2. `POST /api/v1/members/password/reset/verify` (인증 코드 검증)
            3. **본 API 호출**
            """)
    @PatchMapping("/password/reset")
    public ResponseEntity<ApiResult<Void>> confirmPasswordReset(@Valid @RequestBody PasswordResetConfirmRequest request) {
        memberApiService.confirmPasswordReset(request);
        return ResponseEntity.ok(ApiResult.success("비밀번호가 성공적으로 재설정되었습니다.", null));
    }

    /**
     * 내 정보 조회 (마이페이지)
     * [GET] /api/v1/members/me
     */
    @Operation(summary = "내 프로필 정보 조회", description = "마이페이지에서 보여줄 상세 프로필 정보를 조회합니다.")
    @GetMapping("/me")
    public ResponseEntity<ApiResult<MemberResponse>> getMyProfile(@AuthenticationPrincipal AuthUser authUser) {
        MemberResponse response = memberApiService.getMember(authUser.getMemberId());
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 내 정보 수정
     * [PATCH] /api/v1/members/me
     */
    @Operation(summary = "내 프로필 정보 수정", description = "닉네임, 지역, 프로필 이미지 등을 수정합니다.")
    @PatchMapping("/me")
    public ResponseEntity<ApiResult<Void>> updateProfile(
            @AuthenticationPrincipal AuthUser authUser,
            @Valid @RequestBody MemberUpdateRequest request) {
        memberApiService.updateMember(authUser.getMemberId(), request);
        return ResponseEntity.ok(ApiResult.success("회원 정보가 수정되었습니다.", null));
    }

    /**
     * 비밀번호 변경
     * [PATCH] /api/v1/members/me/password
     */
    @Operation(summary = "비밀번호 변경 (로그인 상태)", description = "현재 비밀번호를 확인한 후 새로운 비밀번호로 변경합니다. (소셜 회원은 불가)")
    @PatchMapping("/me/password")
    public ResponseEntity<ApiResult<Void>> changePassword(
            @AuthenticationPrincipal AuthUser authUser,
            @Valid @RequestBody PasswordChangeRequest request) {
        memberApiService.changePassword(authUser.getMemberId(), request);
        return ResponseEntity.ok(ApiResult.success("비밀번호가 변경되었습니다.", null));
    }

    /**
     * 회원 탈퇴
     * [DELETE] /api/v1/members/me
     */
    @Operation(summary = "회원 탈퇴", description = "회원 탈퇴를 수행합니다. 연관된 모든 데이터(자녀 등)가 영구 삭제됩니다.")
    @DeleteMapping("/me")
    public ResponseEntity<ApiResult<Void>> deleteMember(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody(required = false) MemberDeleteRequest request) {
        MemberDeleteRequest safeRequest = request != null ? request : new MemberDeleteRequest();
        memberApiService.deleteMember(authUser.getMemberId(), safeRequest);
        return ResponseEntity.ok(ApiResult.success("회원 탈퇴가 완료되었습니다.", null));
    }

    /**
     * 내 정보 조회 (인증 테스트용 겸용)
     * [GET] /api/v1/members/{memberId}
     * - 추후 @AuthenticationPrincipal을 사용하는 /me 엔드포인트로 대체될 예정
     */
    @Operation(summary = "회원 단건 조회 (ID 기준)", description = "회원 ID를 통해 상세 정보를 조회합니다. (테스트용)")
    @GetMapping("/{memberId}")
    public ResponseEntity<ApiResult<MemberResponse>> getMember(@PathVariable Long memberId) {
        MemberResponse response = memberApiService.getMember(memberId);
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 이메일 중복 확인
     * [GET] /api/v1/members/check-email?email=...
     */
    @Operation(summary = "이메일 중복 확인", description = "가입 전 이메일이 이미 존재하는지 확인합니다.")
    @GetMapping("/check-email")
    public ResponseEntity<ApiResult<Void>> checkEmail(@RequestParam String email) {
        memberApiService.checkEmailDuplicate(email);
        return ResponseEntity.ok(ApiResult.success("사용 가능한 이메일입니다."));
    }

    /**
     * 닉네임 중복 확인
     * [GET] /api/v1/members/check-nickname?nickname=...
     */
    @Operation(summary = "닉네임 중복 확인", description = "사용 가능한 닉네임인지 확인합니다.")
    @GetMapping("/check-nickname")
    public ResponseEntity<ApiResult<Void>> checkNickname(@RequestParam String nickname) {
        memberApiService.checkNicknameDuplicate(nickname);
        return ResponseEntity.ok(ApiResult.success("사용 가능한 닉네임입니다."));
    }
}

