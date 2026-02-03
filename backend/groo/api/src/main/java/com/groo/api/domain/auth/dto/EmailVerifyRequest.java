package com.groo.api.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "이메일 인증 코드 검증 요청")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmailVerifyRequest {

    @Schema(description = "이메일", example = "test@groo.com")
    @NotBlank(message = "이메일은 필수 입력값입니다.")
    @Email(message = "올바른 이메일 형식이 아닙니다.")
    private String email;

    @Schema(description = "인증 코드 (6자리)", example = "123456")
    @NotBlank(message = "인증 코드는 필수 입력값입니다.")
    private String code;
}
