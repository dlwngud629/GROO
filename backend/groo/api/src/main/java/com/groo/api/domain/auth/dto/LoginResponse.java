package com.groo.api.domain.auth.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

/**
 * 로그인 응답 DTO
 * - 클라이언트에게 AccessToken과 인증 타입(Bearer)을 반환.
 * - RefreshToken은 보안을 위해 Body가 아닌 HttpOnly Cookie로 전달되므로 여기에 포함하지 않음.
 */
@Schema(description = "로그인 성공 응답")
@Getter
@Builder
public class LoginResponse {

    @Schema(description = "Access Token", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
    private final String accessToken;

    // 이 필드는 Service -> Controller 전달 용도로 사용하며, JSON Body에는 포함되지 않음.
    @JsonIgnore
    @Schema(hidden = true)
    private final String refreshToken;

    @Schema(description = "인증 타입", example = "Bearer")
    private final String grantType;

    public static LoginResponse of(String accessToken, String refreshToken) {
        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .grantType("Bearer")
                .build();
    }
}
