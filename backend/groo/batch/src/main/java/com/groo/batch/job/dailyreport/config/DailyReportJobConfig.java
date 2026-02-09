package com.groo.batch.job.dailyreport.config;

import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import com.groo.batch.job.dailyreport.dto.DailyReportResult;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class DailyReportJobConfig {

    @Bean
    public Job dailyReportJob(JobRepository jobRepository, Step dailyReportStep) {
        return new JobBuilder("dailyReportJob", jobRepository)
                .start(dailyReportStep)
                .build();
    }
}
