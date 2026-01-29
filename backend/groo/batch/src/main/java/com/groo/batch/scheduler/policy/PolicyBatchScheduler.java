package com.groo.batch.scheduler.policy;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Slf4j
@Component
@EnableScheduling
@RequiredArgsConstructor
public class PolicyBatchScheduler {

    private final JobLauncher jobLauncher;
    private final Job policySyncJob;

    /**
     * [스케줄러] 매주 월요일 새벽 4시 정책 동기화 Job 실행
     */
    @Scheduled(cron = "0 0 4 * * MON")
    public void runPolicySyncJob() {
        log.info("[Policy Batch Scheduler] 정책 동기화 Job 실행 시작");
        try {
            JobParameters jobParameters = new JobParametersBuilder()
                    .addString("requestDate", LocalDateTime.now().toString())
                    .toJobParameters();

            jobLauncher.run(policySyncJob, jobParameters);
        } catch (Exception e) {
            log.error("[Policy Batch Scheduler] Job 실행 실패", e);
        }
    }
}