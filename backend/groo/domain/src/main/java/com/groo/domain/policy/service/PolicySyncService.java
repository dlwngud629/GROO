package com.groo.domain.policy.service;

import com.groo.domain.policy.infra.PolicyApiClient;
import com.groo.domain.policy.entity.Policy;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * [정책 동기화 서비스] Open API 데이터를 DB에 동기화
 *
 * 역할:
 * - PolicyApiClient로 Open API 호출
 * - PolicyService.upsertFromApi()로 DB에 Upsert
 * - 동기화 결과 집계 (신규/업데이트 건수)
 *
 * 호출 시점:
 * - 스케줄러 (매주 월요일 새벽 4시)
 * - Admin API (수동 트리거)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PolicySyncService {

    private final PolicyApiClient policyApiClient;
    private final PolicyService policyService;

    /**
     * [동기화 실행] Open API에서 정책 데이터를 수집하여 DB에 Upsert
     *
     * @return 동기화 결과 (총 건수, 신규 건수)
     */
    /**
     * [동기화 실행] Open API에서 정책 데이터를 수집하여 DB에 Upsert
     *
     * @return 동기화 결과 (총 건수, 신규 건수)
     */
    // @Transactional (제거: 개별 트랜잭션으로 처리하여 DB 적재 과정을 실시간으로 확인 가능하게 함)
    public SyncResult syncPolicies() {
        log.info("[정책 동기화] 시작");
        long startTime = System.currentTimeMillis();

        return executeSync(policyApiClient.fetchAllPolicies(), startTime);
    }

    /**
     * [샘플 동기화] 테스트용으로 소량(1페이지) 데이터만 수정
     */
    public SyncResult syncSamplePolicies() {
        log.info("[정책 샘플 동기화] 시작 (1페이지)");
        long startTime = System.currentTimeMillis();

        return executeSync(policyApiClient.fetchSamplePolicies(), startTime);
    }

    /**
     * [특정 페이지 동기화] 지정된 페이지만 수집
     */
    public SyncResult syncSpecificPagePolicies(int pageNo) {
        log.info("[정책 페이지 동기화] 시작 (페이지: {})", pageNo);
        long startTime = System.currentTimeMillis();

        return executeSync(policyApiClient.fetchPolicies(pageNo), startTime);
    }

    private SyncResult executeSync(List<Policy> policies, long startTime) {
        int totalCount = 0;
        int newCount = 0;
        int updateCount = 0;
        int errorCount = 0;

        try {
            log.info("[정책 동기화] API에서 {}건 수집 완료. DB 저장을 시작합니다...", policies.size());

            // [Step 2] 각 정책을 DB에 Upsert
            for (Policy policy : policies) {
                try {
                    // [Check] 기존 데이터 존재 여부 확인 (Upsert 판단)
                    // external_id 기준 조회 (인덱스 활용 필수)
                    boolean isNew = policyService.findByExternalId(policy.getExternalId()).isEmpty();

                    // Upsert 수행 (Domain 서비스의 upsertFromApi 사용)
                    policyService.upsertFromApi(policy);

                    if (isNew) {
                        newCount++;
                    } else {
                        updateCount++;
                    }
                    totalCount++;

                    // [진행상황 로깅] 100건마다 로그 출력
                    if (totalCount % 100 == 0) {
                        log.info("[정책 동기화] DB 저장 진행 중... ({}/{} 완료)", totalCount, policies.size());
                    }

                } catch (Exception e) {
                    errorCount++;
                    log.warn("[정책 동기화] Upsert 실패 - externalId: {}, error: {}",
                            policy.getExternalId(), e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("[정책 동기화] 치명적 오류 발생: {}", e.getMessage(), e);
        }

        long duration = System.currentTimeMillis() - startTime;
        log.info("[정책 동기화] 완료 - 총: {}건, 신규: {}건, 업데이트: {}건, 오류: {}건, 소요시간: {}ms",
                totalCount, newCount, updateCount, errorCount, duration);

        return new SyncResult(totalCount, newCount, updateCount, errorCount);
    }

    /**
     * [동기화 결과] DTO
     * Admin API 응답에서 활용
     */
    @Getter
    public static class SyncResult {
        private final int totalCount;
        private final int newCount;
        private final int updateCount;
        private final int errorCount;
        private final String status;

        public SyncResult(int totalCount, int newCount, int updateCount, int errorCount) {
            this.totalCount = totalCount;
            this.newCount = newCount;
            this.updateCount = updateCount;
            this.errorCount = errorCount;
            this.status = errorCount == 0 ? "success" : "partial_success";
        }
    }
}
