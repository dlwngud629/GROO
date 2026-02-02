package com.groo.domain.policy.infra.dto.open_api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.groo.domain.common.enums.Region;
import com.groo.domain.policy.entity.Policy;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * [Open API DTO] 정책 상세 정보 (Item)
 * API의 'item' 객체 하나와 매핑됩니다.
 */
@Getter
@Setter
@ToString
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class WelfareItem {

    @JsonProperty("servId")
    private String servId; // 서비스ID (externalId)

    @JsonProperty("servNm")
    private String servNm; // 서비스명 (title)

    @JsonProperty("servDgst")
    private String servDgst; // 서비스요약 (content)

    @JsonProperty("jurMnofNm")
    private String jurMnofNm; // 소관부처명 (category)

    @JsonProperty("ctpvNm")
    private String ctpvNm; // 시도명 (region)

    @JsonProperty("servDtlLink")
    private String servDtlLink; // 상세링크 (detailUrl)

    @JsonProperty("tgtrMinAge")
    private String tgtrMinAge; // 대상최소연령

    @JsonProperty("tgtrMaxAge")
    private String tgtrMaxAge; // 대상최대연령

    @JsonProperty("servSeDate")
    private String servSeDate; // 신청시작일자

    @JsonProperty("servEdDate")
    private String servEdDate; // 신청마감일자

    @JsonProperty("lifeNmArray")
    private String lifeNmArray; // 생애주기 (예: "영유아", "아동,청소년", "임신 · 출산")

    /**
     * DTO -> Entity 변환
     */
    public Policy toEntity() {
        if (servId == null || servNm == null || servDtlLink == null) {
            return null; // 필수값 누락 시 스킵
        }

        String content = (servDgst == null || servDgst.isBlank())
                ? "상세 내용은 링크를 확인해주세요."
                : servDgst;

        // [Region Logic] 지역명을 Region Enum으로 변환 (없거나 null이면 ALL)
        Region region = Region.fromNameOrDefault(ctpvNm);

        // [Category Logic] lifeNmArray 파싱 (쉼표, 점, 공백 등으로 분리 후 정규화)
        // User Request: 다시 Parsing 로직 적용 (2_parsed_dto != 3_entities)
        String category = parseCategory(lifeNmArray);
        if (category.isEmpty()) {
            category = "기타"; // Default Category
        }

        // [Age Logic] 1. API 명시 값 파싱
        Integer min = parseAge(tgtrMinAge);
        Integer max = parseAge(tgtrMaxAge);

        // [Age Logic] 2. 값이 없으면(Null) 텍스트 분석
        if (min == null && max == null) {
            // [Text Analysis] 제목 + 내용 기반 추출
            // 제목(servNm)이 더 중요하므로 우선 순위
            com.groo.domain.policy.util.PolicyAgeParser.AgeRange range = com.groo.domain.policy.util.PolicyAgeParser
                    .parse(servNm + " " + servDgst);

            if (range != null) {
                min = range.minAge();
                max = range.maxAge();
            } else {
                // [Age Logic] 3. 분석 실패 시 전연령(0~150)
                min = 0;
                max = 150;
            }
        }

        // [Date Logic] 날짜 정규화 (2025 -> 2026 Random)
        LocalDate startDate = com.groo.domain.policy.util.DateNormalizer.normalize(parseDate(servSeDate));
        LocalDate endDate = com.groo.domain.policy.util.DateNormalizer.normalize(parseDate(servEdDate));

        return Policy.builder()
                .externalId(servId)
                .title(servNm)
                .content(content)
                .category(category) // Use parsed category
                .region(region)
                .minAge(min)
                .maxAge(max)
                .startDate(startDate)
                .endDate(endDate)
                .detailUrl(servDtlLink)
                .build();
    }

    private String parseCategory(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        // "아동,청소년" -> "아동,청소년"
        // "임신 · 출산" -> "임신,출산"
        // 구분자: 쉼표(,), 가운뎃점(·), 공백(\s) 등을 모두 쉼표로 통일
        // 로직: 1. 특수문자/공백으로 split 2. 빈 문자열 제거 3. 쉼표로 join
        String[] parts = raw.split("[,·\\s]+");
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            if (!part.isBlank()) {
                if (sb.length() > 0) {
                    sb.append(",");
                }
                sb.append(part);
            }
        }
        return sb.toString();
    }

    private Integer parseAge(String value) {
        if (value == null || value.isBlank())
            return null;
        try {
            return Integer.parseInt(value.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.isBlank())
            return null;
        try {
            if (value.contains("-")) {
                return LocalDate.parse(value, DateTimeFormatter.ISO_LOCAL_DATE);
            } else {
                return LocalDate.parse(value, DateTimeFormatter.ofPattern("yyyyMMdd"));
            }
        } catch (Exception e) {
            return null;
        }
    }
}
