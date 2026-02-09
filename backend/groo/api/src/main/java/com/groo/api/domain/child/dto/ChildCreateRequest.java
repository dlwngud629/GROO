package com.groo.api.domain.child.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Schema(description = "자녀 등록 요청 정보")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChildCreateRequest {

    @Schema(description = "자녀 닉네임", example = "그루아이")
    @NotBlank(message = "아이 닉네임은 필수입니다.")
    @Size(max = 50)
    private String nickname;

    @Schema(description = "생년월일", example = "2020-05-05")
    @NotNull(message = "생년월일은 필수입니다.")
    private LocalDate birthDate;

    @Schema(description = "성별 (M/F)", example = "F")
    @NotBlank(message = "성별은 필수입니다.")
    @Size(min = 1, max = 1)
    private String gender;

    @Schema(description = "프로필 이미지 URL", example = "https://example.com/child.png")
    @Size(max = 2000, message = "프로필 이미지 URL은 2000자 이내여야 합니다.")
    private String profileImageUrl;
}
