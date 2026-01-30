package com.groo.api.domain.policy.dto;

import com.groo.domain.policy.entity.Policy;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * [정책 목록 응답 DTO]
 * 목록 조회 시 필요한 핵심 정보만 포함
 */
public record PolicyListResponse(
    @Schema(description = "정책 ID", example = "1")
    Long policyId,

    @Schema(description = "정책 제목", example = "아동수당 지급")
    String title,

    @Schema(description = "소관부처", example = "보건복지부")
    String category,

    @Schema(description = "지역", example = "전국")
    String region,

    @Schema(description = "요약 내용", example = "만 8세 미만 아동에게 매월 10만원 지급")
    String content,

    @Schema(description = "대상 최소 연령", example = "0")
    Integer minAge,

    @Schema(description = "대상 최대 연령", example = "7")
    Integer maxAge,

    @Schema(description = "스크랩 여부 (로그인 시)", example = "false")
    boolean isScrapped
) {
    // Entity -> DTO 변환 (스크랩 여부는 별도 처리 필요)
    public static PolicyListResponse from(Policy policy, boolean isScrapped) {
        // 요약 내용은 너무 길지 않게 100자 정도로 자르거나 그대로 사용 (프론트 요청에 따름)
        // 여기서는 DB의 content를 그대로 넘김 (필요 시 로직 추가)
        return new PolicyListResponse(
            policy.getPolicyId(),
            policy.getTitle(),
            policy.getCategory(),
            policy.getRegion(),
            policy.getContent(), // 목록에서는 전체 내용보다는 요약이 좋지만, 데이터상 요약본이 없으면 전체 전송
            policy.getMinAge(),
            policy.getMaxAge(),
            isScrapped
        );
    }
}
