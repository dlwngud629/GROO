package com.groo.batch.scheduler.dailyreport;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;

@Slf4j
@Component
@RequiredArgsConstructor
public class DailyReportBatchScheduler {

    private final JobLauncher jobLauncher;
    private final Job dailyReportJob;

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Seoul")
    public void runDailyReportJob() {
        log.info("[DailyReport Scheduler] daily report job start");
        try {
            JobParameters jobParameters = new JobParametersBuilder()
                    .addString("requestDateTime", LocalDateTime.now(ZoneId.of("Asia/Seoul")).toString())
                    .toJobParameters();
            jobLauncher.run(dailyReportJob, jobParameters);
        } catch (Exception e) {
            log.error("[DailyReport Scheduler] job failed", e);
        }
    }
}
