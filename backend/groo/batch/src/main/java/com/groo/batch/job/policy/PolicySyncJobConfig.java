package com.groo.batch.job.policy;

import com.groo.domain.policy.service.PolicySyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.launch.support.RunIdIncrementer;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.repeat.RepeatStatus;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class PolicySyncJobConfig {

    private final PolicySyncService policySyncService;

    @Bean
    public Job policySyncJob(JobRepository jobRepository, Step policySyncStep) {
        return new JobBuilder("policySyncJob", jobRepository)
                .incrementer(new RunIdIncrementer())
                .start(policySyncStep)
                .build();
    }

    @Bean
    public Step policySyncStep(JobRepository jobRepository, PlatformTransactionManager transactionManager) {
        return new StepBuilder("policySyncStep", jobRepository)
                .tasklet(policySyncTasklet(), transactionManager)
                .build();
    }

    @Bean
    public Tasklet policySyncTasklet() {
        return (contribution, chunkContext) -> {
            log.info("[Batch Job] 정책 데이터 동기화 시작");
            try {
                PolicySyncService.SyncResult result = policySyncService.syncPolicies();
                log.info("[Batch Job] 동기화 완료 - 총: {}, 신규: {}, 업데이트: {}, 오류: {}",
                        result.getTotalCount(), result.getNewCount(), result.getUpdateCount(), result.getErrorCount());
            } catch (Exception e) {
                log.error("[Batch Job] 동기화 중 오류 발생", e);
                throw e; // Job 실패 처리
            }
            return RepeatStatus.FINISHED;
        };
    }
}
