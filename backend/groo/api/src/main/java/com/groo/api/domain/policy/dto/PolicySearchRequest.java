package com.groo.api.domain.policy.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * [정책 검색 요청 DTO]
 * 목록 조회 시 필터링 조건을 담는 객체
 */
@Getter
@Setter
@ToString
@NoArgsConstructor
public class PolicySearchRequest {

    @Schema(description = "지역 필터 (예: 서울, 경기). 없으면 전체 조회.", example = "서울")
    private String region;

    @Schema(description = "카테고리(소관부처) 필터 (예: 보건복지부).", example = "보건복지부")
    private String category;

    @Schema(description = "검색 키워드 (제목/내용 검색).", example = "청년")
    private String keyword;

    @Schema(description = "자녀 나이 (만 나이). 해당 나이가 지원 대상에 포함되는 정책 필터링.", example = "10")
    private Integer age;

    @Schema(description = "공개 여부 필터 (true: 공개, false: 숨김, null: 전체). 관리자 전용.", example = "false")
    private Boolean isVisible;

    @Schema(description = "정렬 기준 (deadline: 마감 임박순, null: 최신순)", example = "deadline")
    private String sortBy;
}
