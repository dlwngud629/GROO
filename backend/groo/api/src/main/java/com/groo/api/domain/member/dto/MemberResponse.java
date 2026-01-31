package com.groo.api.domain.member.dto;

import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class MemberResponse {

    private Long memberId;
    private String email;
    private String nickname;
    private LocalDate birthDate;
    private String gender;
    private String region;
    private String city;
    private String profileImageUrl;
    private Long mileage;
    private Boolean socialLoginYn;

    public static MemberResponse from(Member member) {
        MemberIdentity identity = member.getMemberIdentity();
        
        return MemberResponse.builder()
                .memberId(member.getMemberId())
                // identity가 null일 경우를 대비 (방어 코드)
                .email(identity != null ? identity.getEmail() : null)
                .nickname(member.getNickname())
                .birthDate(member.getBirthDate())
                .gender(member.getGender())
                .region(member.getRegion())
                .city(member.getCity())
                .profileImageUrl(member.getProfileImageUrl())
                .mileage(member.getMileage())
                .socialLoginYn(identity != null && "Y".equals(identity.getSocialLoginYn()))
                .build();
    }
}