package com.groo.api.domain.member.dto;

import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Schema(description = "회원 상세 정보 응답")
@Getter
@Builder
public class MemberResponse {

    @Schema(description = "회원 ID", example = "1")
    private Long memberId;

    @Schema(description = "이메일", example = "test@groo.com")
    private String email;

    @Schema(description = "닉네임", example = "그루부모")
    private String nickname;

    @Schema(description = "생년월일", example = "1990-01-01")
    private LocalDate birthDate;

    @Schema(description = "성별 (M/F)", example = "M")
    private String gender;

    @Schema(description = "지역 (시/도)", example = "서울")
    private String region;

    @Schema(description = "도시 (시/군/구)", example = "강남구")
    private String city;

    @Schema(description = "프로필 이미지 URL", example = "https://example.com/profile.png")
    private String profileImageUrl;

    @Schema(description = "마일리지", example = "1000")
    private Long mileage;

    @Schema(description = "소셜 로그인 여부", example = "false")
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