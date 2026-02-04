package com.groo.batch.job.dailyreport.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class DailyReportResult {

    private Long memberId;
    private LocalDate reportDate;
    private String reportContent;
    private Integer emotionScore;
    private String topPost;
    private String event;
    private String subsidy;
    private String subsidyUrl;
    private String summary;
}
