package com.groo.api.domain.policy.dto;

import com.groo.domain.policy.entity.Policy;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PolicyAdminListResponse {
    private Long policyId;
    private String title;
    private String category;
    private String regionCode;
    private String regionName;
    private boolean isVisible; // 관리자가 확인해야 할 핵심 정보

    public static PolicyAdminListResponse from(Policy policy) {
        return PolicyAdminListResponse.builder()
                .policyId(policy.getPolicyId())
                .title(policy.getTitle())
                .category(policy.getCategory())
                .regionCode(policy.getRegion() != null ? policy.getRegion().getCode() : null)
                .regionName(policy.getRegion() != null ? policy.getRegion().getShortName() : "전국")
                .isVisible("Y".equals(policy.getVisibleYn()))
                .build();
    }
}
