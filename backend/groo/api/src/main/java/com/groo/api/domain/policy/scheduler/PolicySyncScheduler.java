package com.groo.api.domain.policy.scheduler;

import com.groo.api.domain.policy.service.PolicySyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * [정책 동기화 스케줄러]
 * 매주 월요일 새벽 4시에 Open API 동기화 실행
 *
 * Cron 표현식: 초 분 시 일 월 요일
 * "0 0 4 * * MON" = 매주 월요일 04:00:00
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PolicySyncScheduler {

    private final PolicySyncService policySyncService;

    /**
     * [스케줄 작업] 정책 데이터 동기화
     * 매주 월요일 새벽 4시 실행
     */
    @Scheduled(cron = "0 0 4 * * MON")
    public void syncPoliciesWeekly() {
        log.info("[스케줄러] 주간 정책 동기화 시작 (매주 월요일 04:00)");

        try {
            PolicySyncService.SyncResult result = policySyncService.syncPolicies();

            log.info("[스케줄러] 주간 정책 동기화 완료 - 상태: {}, 총: {}건, 신규: {}건",
                    result.getStatus(), result.getTotalCount(), result.getNewCount());

        } catch (Exception e) {
            log.error("[스케줄러] 주간 정책 동기화 실패: {}", e.getMessage(), e);
        }
    }
}
