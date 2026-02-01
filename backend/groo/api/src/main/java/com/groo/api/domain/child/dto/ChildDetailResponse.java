package com.groo.api.domain.child.dto;

import com.groo.domain.member.entity.Member;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;

@Schema(description = "자녀 상세 정보 응답")
@Getter
@SuperBuilder
public class ChildDetailResponse extends ChildResponse {

    @Schema(description = "등록 일시", example = "2024-01-01T10:00:00")
    private LocalDateTime createdAt;

    public static ChildDetailResponse from(Member child) {
        return ChildDetailResponse.builder()
                .childId(child.getMemberId())
                .nickname(child.getNickname())
                .birthDate(child.getBirthDate())
                .profileImageUrl(child.getProfileImageUrl())
                .age(child.getAge())
                .createdAt(child.getCreatedAt())
                .build();
    }
}
