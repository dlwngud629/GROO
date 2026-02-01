package com.groo.api.domain.child.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChildUpdateRequest {
    private String nickname;
    private LocalDate birthDate;
    private String gender;
    private String profileImageUrl;
}
