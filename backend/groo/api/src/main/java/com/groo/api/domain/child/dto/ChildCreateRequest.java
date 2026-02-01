package com.groo.api.domain.child.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChildCreateRequest {

    @NotBlank(message = "아이 닉네임은 필수입니다.")
    @Size(max = 50)
    private String nickname;

    @NotNull(message = "생년월일은 필수입니다.")
    private LocalDate birthDate;

    @NotBlank(message = "성별은 필수입니다.")
    @Size(min = 1, max = 1)
    private String gender;

    private String profileImageUrl;
}
