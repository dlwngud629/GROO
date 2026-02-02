package com.groo.api.domain.policy.dto;

import com.groo.domain.common.enums.Region;
import com.groo.domain.policy.entity.Policy;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

/**
 * [정책 상세 응답 DTO]
 * 단건 상세 조회 시 모든 정보 포함
 */
public record PolicyDetailResponse(
        @Schema(description = "정책 ID", example = "1") Long policyId,

        @Schema(description = "정책 제목", example = "아동수당 지급") String title,

        @Schema(description = "정책 내용 (전체)", example = "아동수당은 아동 양육에 따른 경제적 부담을 경감하기 위해...") String content,

        @Schema(description = "소관부처", example = "보건복지부") String category,

        @Schema(description = "지역 코드", example = "11") String regionCode,

        @Schema(description = "지역명", example = "서울") String regionName,

        @Schema(description = "대상 최소 연령", example = "0") Integer minAge,

        @Schema(description = "대상 최대 연령", example = "7") Integer maxAge,

        @Schema(description = "신청 시작일", example = "2024-01-01") LocalDate startDate,

        @Schema(description = "신청 마감일", example = "2024-12-31") LocalDate endDate,

        @Schema(description = "상세 페이지 URL", example = "https://www.bokjiro.go.kr/...") String detailUrl,

        @Schema(description = "스크랩 여부", example = "true") boolean isScrapped) {
    public static PolicyDetailResponse from(Policy policy, boolean isScrapped) {
        Region region = policy.getRegion();
        String regionCode = (region != null) ? region.getCode() : "00";
        String regionName = (region != null) ? region.getShortName() : "전국";

        return new PolicyDetailResponse(
                policy.getPolicyId(),
                policy.getTitle(),
                policy.getContent(),
                policy.getCategory(),
                regionCode,
                regionName,
                policy.getMinAge(),
                policy.getMaxAge(),
                policy.getStartDate(),
                policy.getEndDate(),
                policy.getDetailUrl(),
                isScrapped);
    }
}
