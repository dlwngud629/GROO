package com.groo.api.domain.report.service;

import com.groo.api.domain.report.dto.ReportListResponse;
import com.groo.api.domain.report.dto.ReportListResponse.ReportItem;
import com.groo.domain.report.entity.Report;
import com.groo.domain.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportApiService {

    private final ReportService reportService;

    @Transactional(readOnly = true)
    public ReportListResponse getReports(Long memberId) {
        List<Report> reports = reportService.getReportsByMember(memberId);
        List<ReportItem> items = reports.stream()
                .map(this::toReportItem)
                .toList();
        return new ReportListResponse(items);
    }

    private ReportItem toReportItem(Report report) {
        return new ReportItem(
                report.getReportId(),
                report.getMember().getMemberId(),
                report.getReportDate() != null ? report.getReportDate().toString() : null,
                report.getEmotionScore(),
                report.getTopPost(),
                report.getEvent(),
                report.getSubsidy(),
                report.getSubsidyUrl(),
                report.getSummary()
        );
    }
}
