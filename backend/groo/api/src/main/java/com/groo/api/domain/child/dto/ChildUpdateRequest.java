package com.groo.api.domain.child.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Schema(description = "자녀 정보 수정 요청")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChildUpdateRequest {

    @Schema(description = "새로운 닉네임", example = "새아이닉네임")
    private String nickname;

    @Schema(description = "새로운 생년월일", example = "2020-01-01")
    private LocalDate birthDate;

    @Schema(description = "새로운 성별 (M/F)", example = "M")
    private String gender;

    @Schema(description = "새로운 프로필 이미지 URL", example = "https://example.com/new-child.png")
    @Size(max = 2000, message = "프로필 이미지 URL은 2000자 이내여야 합니다.")
    private String profileImageUrl;
}
