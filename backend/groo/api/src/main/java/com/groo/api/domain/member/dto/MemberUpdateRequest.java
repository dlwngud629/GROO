package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "내 프로필 정보 수정 요청")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberUpdateRequest {

    @Schema(description = "새로운 닉네임", example = "새닉네임")
    @Size(max = 50, message = "닉네임은 50자 이내여야 합니다.")
    private String nickname;

    @Schema(description = "새로운 지역 (시/도)", example = "경기")
    @Size(max = 50, message = "지역명은 50자 이내여야 합니다.")
    private String region;

    @Schema(description = "새로운 도시 (시/군/구)", example = "성남시")
    @Size(max = 50, message = "도시명은 50자 이내여야 합니다.")
    private String city;

    @Schema(description = "새로운 프로필 이미지 URL", example = "https://example.com/new.png")
    @Size(max = 2000, message = "프로필 이미지 URL은 2000자 이내여야 합니다.")
    private String profileImageUrl;
}
