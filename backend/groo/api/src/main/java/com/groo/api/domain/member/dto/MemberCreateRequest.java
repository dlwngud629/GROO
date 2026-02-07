package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Schema(description = "회원가입 요청 정보")
@Getter
@NoArgsConstructor
public class MemberCreateRequest {

    @Schema(description = "이메일", example = "test@groo.com")
    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "올바른 이메일 형식이 아닙니다.")
    private String email;

    @Schema(description = "비밀번호", example = "password123!")
    @NotBlank(message = "비밀번호는 필수입니다.")
    private String password;

    @Schema(description = "닉네임", example = "그루부모")
    @NotBlank(message = "닉네임은 필수입니다.")
    private String nickname;

    @Schema(description = "생년월일", example = "1990-01-01")
    @NotNull(message = "생년월일은 필수입니다.")
    private LocalDate birthDate;

    @Schema(description = "성별 (M/F)", example = "M")
    @NotBlank(message = "성별은 필수입니다.")
    private String gender;

    @Schema(description = "지역 (시/도)", example = "서울")
    @NotBlank(message = "지역은 필수입니다.")
    private String region;

    @Schema(description = "도시 (시/군/구)", example = "강남구")
    @NotBlank(message = "도시는 필수입니다.")
    private String city;

    @Schema(description = "프로필 이미지 URL", example = "https://example.com/profile.png")
    @Size(max = 2000, message = "프로필 이미지 URL은 2000자 이내여야 합니다.")
    private String profileImageUrl; // Optional
}
