package com.groo.batch.job.dailyreport.writer;

import com.groo.batch.job.dailyreport.dto.DailyReportResult;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import com.groo.domain.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.item.Chunk;
import org.springframework.batch.item.ItemWriter;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportWriter implements ItemWriter<DailyReportResult> {

    private final ReportService reportService;
    private final MemberService memberService;

    @Override
    public void write(Chunk<? extends DailyReportResult> items) {
        for (DailyReportResult item : items) {
            if (item == null) {
                continue;
            }
            try {
                Member member = memberService.findMember(item.getMemberId());
                reportService.saveOrUpdate(
                        member,
                        item.getReportDate(),
                        item.getReportContent(),
                        item.getEmotionScore(),
                        item.getTopPost(),
                        item.getEvent(),
                        item.getSubsidy(),
                        item.getSubsidyUrl(),
                        item.getSummary()
                );
            } catch (Exception e) {
                log.error("[ReportWriter] save failed memberId={}", item.getMemberId(), e);
            }
        }
    }
}
