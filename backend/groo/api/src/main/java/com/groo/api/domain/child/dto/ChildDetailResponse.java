package com.groo.api.domain.child.dto;

import com.groo.domain.member.entity.Member;
import lombok.Getter;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;

@Getter
@SuperBuilder
public class ChildDetailResponse extends ChildResponse {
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
