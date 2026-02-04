package com.groo.domain.report.service;

import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import com.groo.domain.report.entity.Report;
import com.groo.domain.report.repository.ReportRepository;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final MemberService memberService;

    @Transactional(readOnly = true)
    public Report getReport(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new BasicException(ErrorCode.REPORT_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Report> getReportsByMember(Long memberId) {
        memberService.findMember(memberId);
        return reportRepository.findByMemberMemberIdOrderByReportDateDescReportIdDesc(memberId);
    }

    @Transactional
    public Report saveOrUpdate(Member member,
                               LocalDate reportDate,
                               String reportContent,
                               Integer emotionScore,
                               String topPost,
                               String event,
                               String subsidy,
                               String subsidyUrl,
                               String summary) {
        return reportRepository.findByMemberMemberIdAndReportDate(member.getMemberId(), reportDate)
                .map(existing -> {
                    existing.update(reportContent, emotionScore, topPost, event, subsidy, subsidyUrl, summary);
                    return existing;
                })
                .orElseGet(() -> reportRepository.save(Report.builder()
                        .member(member)
                        .reportContent(reportContent)
                        .reportDate(reportDate)
                        .emotionScore(emotionScore)
                        .topPost(topPost)
                        .event(event)
                        .subsidy(subsidy)
                        .subsidyUrl(subsidyUrl)
                        .summary(summary)
                        .build()));
    }
}
