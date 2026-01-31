package com.groo.api.domain.member.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberUpdateRequest {
    @Size(max = 50, message = "닉네임은 50자 이내여야 합니다.")
    private String nickname;

    @Size(max = 50, message = "지역명은 50자 이내여야 합니다.")
    private String region;

    @Size(max = 50, message = "도시명은 50자 이내여야 합니다.")
    private String city;

    private String profileImageUrl;
}
