package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class KakaoSignupRequest {

    @NotBlank(message = "이메일은 필수 입력값입니다.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    @Schema(description = "이메일 (카카오 로그인 시 전달받은 이메일)", example = "user@kakao.com")
    private String email;

    @NotBlank(message = "닉네임은 필수 입력값입니다.")
    @Pattern(regexp = "^[가-힣a-zA-Z0-9]{2,10}$", message = "닉네임은 특수문자를 제외한 2~10자리여야 합니다.")
    @Schema(description = "닉네임", example = "그루맘")
    private String nickname;

    @NotNull(message = "생년월일은 필수 입력값입니다.")
    @Schema(description = "생년월일", example = "1990-05-05")
    private LocalDate birthDate;

    @NotBlank(message = "성별은 필수 입력값입니다.")
    @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F여야 합니다.")
    @Schema(description = "성별 (M: 남성, F: 여성)", example = "F")
    private String gender;

    @NotBlank(message = "거주 지역(시/도)은 필수 입력값입니다.")
    @Schema(description = "거주 지역 (시/도)", example = "경기")
    private String region;

    @NotBlank(message = "거주 지역(시/군/구)은 필수 입력값입니다.")
    @Schema(description = "거주 지역 (시/군/구)", example = "분당구")
    private String city;

    @Schema(description = "프로필 이미지 URL", example = "https://groo-bucket.s3.../uuid.png")
    @Size(max = 2000, message = "프로필 이미지 URL은 2000자 이내여야 합니다.")
    private String profileImageUrl;

    @NotBlank(message = "Provider ID는 필수입니다.")
    @Schema(description = "카카오 고유 회원번호", example = "1234567890")
    private String providerId;
}
