package com.groo.api.domain.policy.dto;

import com.groo.domain.common.enums.Region;
import com.groo.domain.policy.entity.Policy;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * [정책 목록 응답 DTO]
 * 목록 조회 시 필요한 핵심 정보만 포함
 */
public record PolicyListResponse(
        @Schema(description = "정책 ID", example = "1") Long policyId,

        @Schema(description = "정책 제목", example = "아동수당 지급") String title,

        @Schema(description = "소관부처", example = "보건복지부") String category,

        @Schema(description = "지역 코드", example = "11") String regionCode,

        @Schema(description = "지역명", example = "서울") String regionName,

        @Schema(description = "요약 내용", example = "만 8세 미만 아동에게 매월 10만원 지급") String content,

        @Schema(description = "대상 최소 연령", example = "0") Integer minAge,

        @Schema(description = "대상 최대 연령", example = "7") Integer maxAge,

        @Schema(description = "스크랩 여부 (로그인 시)", example = "false") boolean isScrapped) {
    // Entity -> DTO 변환 (스크랩 여부는 별도 처리 필요)
    public static PolicyListResponse from(Policy policy, boolean isScrapped) {
        Region region = policy.getRegion();
        String regionCode = (region != null) ? region.getCode() : "00";
        String regionName = (region != null) ? region.getShortName() : "전국";

        return new PolicyListResponse(
                policy.getPolicyId(),
                policy.getTitle(),
                policy.getCategory(),
                regionCode,
                regionName,
                policy.getContent(),
                policy.getMinAge(),
                policy.getMaxAge(),
                isScrapped);
    }
}
