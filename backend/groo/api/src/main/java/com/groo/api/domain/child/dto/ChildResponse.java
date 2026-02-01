package com.groo.api.domain.child.dto;

import com.groo.domain.member.entity.Member;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.Period;

@Getter
@Builder
public class ChildResponse {
    private Long childId;
    private String nickname;
    private LocalDate birthDate;
    private String profileImageUrl;
    private Integer age;

    public static ChildResponse from(Member child) {
        return ChildResponse.builder()
                .childId(child.getMemberId())
                .nickname(child.getNickname())
                .birthDate(child.getBirthDate())
                .profileImageUrl(child.getProfileImageUrl())
                .age(child.getAge())
                .build();
    }
}
