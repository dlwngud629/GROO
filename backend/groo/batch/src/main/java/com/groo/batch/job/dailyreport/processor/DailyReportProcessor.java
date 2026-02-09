package com.groo.batch.job.dailyreport.processor;

import com.groo.batch.ai.client.AiChatClient;
import com.groo.batch.ai.parser.ReportJsonParser;
import com.groo.batch.ai.prompt.DailyReportPrompt;
import com.groo.batch.ai.prompt.DailyReportPromptBuilder;
import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import com.groo.batch.job.dailyreport.dto.DailyReportResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DailyReportProcessor implements ItemProcessor<DailyReportInput, DailyReportResult> {

    private final AiChatClient aiChatClient;
    private final DailyReportPromptBuilder promptBuilder;
    private final ReportJsonParser reportJsonParser;

    @Override
    public DailyReportResult process(DailyReportInput item) {
        try {
            DailyReportPrompt prompt = promptBuilder.build(item);
            String responseText = aiChatClient.generate(prompt);
            ReportJsonParser.ReportPayload payload = reportJsonParser.parse(responseText);
            String normalizedJson = reportJsonParser.toJson(payload);

            return DailyReportResult.builder()
                    .memberId(item.getMemberId())
                    .reportDate(item.getReportDate())
                    .reportContent(normalizedJson)
                    .emotionScore(payload.getEmotionScore())
                    .topPost(payload.getTopPost())
                    .event(payload.getEvent())
                    .subsidy(payload.getSubsidy())
                    .subsidyUrl(payload.getSubsidyUrl())
                    .summary(payload.getSummary())
                    .build();
        } catch (Exception e) {
            log.error("[DailyReportProcessor] failed for memberId={}", item.getMemberId(), e);
            return null;
        }
    }
}
