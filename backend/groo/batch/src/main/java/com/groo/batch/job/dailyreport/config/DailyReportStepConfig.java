package com.groo.batch.job.dailyreport.config;

import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import com.groo.batch.job.dailyreport.dto.DailyReportResult;
import com.groo.batch.job.dailyreport.processor.DailyReportProcessor;
import com.groo.batch.job.dailyreport.reader.DailyReportReader;
import com.groo.batch.job.dailyreport.writer.ReportWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
@RequiredArgsConstructor
public class DailyReportStepConfig {

    @Bean
    public Step dailyReportStep(JobRepository jobRepository,
                                PlatformTransactionManager transactionManager,
                                DailyReportReader dailyReportReader,
                                DailyReportProcessor dailyReportProcessor,
                                ReportWriter reportWriter) {
        return new StepBuilder("dailyReportStep", jobRepository)
                .<DailyReportInput, DailyReportResult>chunk(10, transactionManager)
                .reader(dailyReportReader)
                .processor(dailyReportProcessor)
                .writer(reportWriter)
                .build();
    }
}
