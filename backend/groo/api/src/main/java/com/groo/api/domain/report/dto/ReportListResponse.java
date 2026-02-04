package com.groo.api.domain.report.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class ReportListResponse {

    private final List<ReportItem> items;

    @Getter
    @AllArgsConstructor
    public static class ReportItem {

        private final Long reportId;
        private final Long memberId;
        private final String reportDate;
        private final Integer emotionScore;
        private final String topPost;
        private final String event;
        private final String subsidy;
        private final String subsidyUrl;
        private final String summary;
    }
}
