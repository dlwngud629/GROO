package com.groo.api.domain.auth.dto;

import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthMeResponse {

    private Long memberId;
    private String email;
    private String nickname;
    private Boolean socialLoginYn;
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
