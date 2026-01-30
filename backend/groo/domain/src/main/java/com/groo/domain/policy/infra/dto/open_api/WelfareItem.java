package com.groo.domain.policy.infra.dto.open_api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.groo.domain.policy.entity.Policy;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * [Open API DTO] 정책 상세 정보 (Item)
 * API의 'item' 객체 하나와 매핑됩니다.
 */
@Getter
@ToString
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class WelfareItem {

    @JsonProperty("servId")
    private String servId;      // 서비스ID (externalId)

    @JsonProperty("servNm")
    private String servNm;      // 서비스명 (title)

    @JsonProperty("servDgst")
    private String servDgst;    // 서비스요약 (content)

    @JsonProperty("jurMnofNm")
    private String jurMnofNm;   // 소관부처명 (category)

    @JsonProperty("ctpvNm")
    private String ctpvNm;      // 시도명 (region)

    @JsonProperty("servDtlLink")
    private String servDtlLink; // 상세링크 (detailUrl)

    @JsonProperty("tgtrMinAge")
    private String tgtrMinAge;  // 대상최소연령

    @JsonProperty("tgtrMaxAge")
    private String tgtrMaxAge;  // 대상최대연령

    @JsonProperty("servSeDate")
    private String servSeDate;  // 신청시작일자

    @JsonProperty("servEdDate")
    private String servEdDate;  // 신청마감일자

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

        return Policy.builder()
                .externalId(servId)
                .title(servNm)
                .content(content)
                .category(jurMnofNm)
                .region(ctpvNm)
                .minAge(parseAge(tgtrMinAge))
                .maxAge(parseAge(tgtrMaxAge))
                .startDate(parseDate(servSeDate))
                .endDate(parseDate(servEdDate))
                .detailUrl(servDtlLink)
                .build();
    }

    private Integer parseAge(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return Integer.parseInt(value.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) return null;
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
