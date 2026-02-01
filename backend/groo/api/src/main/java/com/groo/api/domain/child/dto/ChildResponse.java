package com.groo.api.domain.child.dto;

import com.groo.domain.member.entity.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.time.Period;

@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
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
