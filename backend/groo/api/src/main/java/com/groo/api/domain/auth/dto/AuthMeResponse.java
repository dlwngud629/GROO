package com.groo.api.domain.auth.dto;

import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Schema(description = "로그인 사용자 요약 정보 응답")
@Getter
@Builder
public class AuthMeResponse {

    @Schema(description = "회원 ID", example = "1")
    private Long memberId;

    @Schema(description = "이메일", example = "test@groo.com")
    private String email;

    @Schema(description = "닉네임", example = "그루부모")
    private String nickname;

    @Schema(description = "소셜 로그인 여부", example = "false")
    private Boolean socialLoginYn;

    @Schema(description = "관리자 여부", example = "false")
    private Boolean adminYn;

    public static AuthMeResponse from(Member member) {
        MemberIdentity identity = member.getMemberIdentity();
        
        return AuthMeResponse.builder()
                .memberId(member.getMemberId())
                .email(identity != null ? identity.getEmail() : null)
                .nickname(member.getNickname())
                .socialLoginYn(identity != null && "Y".equals(identity.getSocialLoginYn()))
                .adminYn("Y".equals(member.getAdminYn()))
                .build();
    }
}
