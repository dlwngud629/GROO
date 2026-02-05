package com.groo.api.domain.child.dto;

import com.groo.domain.member.entity.Member;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.time.Period;

@Schema(description = "자녀 정보 요약 응답")
@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class ChildResponse {

    @Schema(description = "자녀 ID", example = "10")
    private Long childId;

    @Schema(description = "닉네임", example = "그루아이")
    private String nickname;

    @Schema(description = "생년월일", example = "2020-05-05")
    private LocalDate birthDate;

    @Schema(description = "프로필 이미지 URL", example = "https://example.com/child.png")
    private String profileImageUrl;

    @Schema(description = "만 나이", example = "4")
    private Integer age;

    @Schema(description = "성별 (M: 남성, F: 여성)", example = "M")
    private String gender;

    public static ChildResponse from(Member child) {
        return ChildResponse.builder()
                .childId(child.getMemberId())
                .nickname(child.getNickname())
                .birthDate(child.getBirthDate())
                .profileImageUrl(child.getProfileImageUrl())
                .age(child.getAge())
                .gender(child.getGender())
                .build();
    }
}