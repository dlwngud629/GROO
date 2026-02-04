package com.groo.api.domain.member.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "회원 탈퇴 요청")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberDeleteRequest {
    @Schema(description = "비밀번호 (일반 회원은 필수, 소셜 회원은 생략 가능)", example = "password123!")
    private String password;
}
