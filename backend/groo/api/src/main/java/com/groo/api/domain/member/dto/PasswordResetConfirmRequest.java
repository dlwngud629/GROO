package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "비밀번호 재설정 확인 요청 (비로그인)")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PasswordResetConfirmRequest {

    @Schema(description = "이메일", example = "test@groo.com")
    @Email
    @NotBlank(message = "이메일은 필수입니다.")
    private String email;

    @Schema(description = "새로운 비밀번호", example = "newPassword123!")
    @NotBlank(message = "새 비밀번호를 입력해주세요.")
    private String newPassword;
}
