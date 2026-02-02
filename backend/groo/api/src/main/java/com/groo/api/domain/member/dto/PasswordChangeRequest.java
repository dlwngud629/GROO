package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "비밀번호 변경 요청 (로그인 상태)")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PasswordChangeRequest {

    @Schema(description = "현재 비밀번호", example = "password123!")
    @NotBlank(message = "현재 비밀번호를 입력해주세요.")
    private String currentPassword;

    @Schema(description = "새로운 비밀번호", example = "newPassword123!")
    @NotBlank(message = "새 비밀번호를 입력해주세요.")
    private String newPassword;
}
