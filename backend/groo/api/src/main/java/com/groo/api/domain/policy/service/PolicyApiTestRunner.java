package com.groo.api.domain.policy.service;

import com.groo.domain.policy.infra.PolicyApiClient;
import com.groo.domain.policy.entity.Policy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * [테스트용] Open API 호출 테스트 러너
 *
 * 앱 시작 시 Open API를 호출하여 1페이지 데이터를 콘솔에 출력합니다.
 *
 * 활성화: application.properties에 spring.profiles.active=apitest 추가
 * 비활성화: 프로파일 제거 또는 이 파일 삭제
 */
@Slf4j
@Component
@Profile("apitest") // apitest 프로파일에서만 실행
@RequiredArgsConstructor
public class PolicyApiTestRunner implements CommandLineRunner {

    private final PolicyApiClient policyApiClient;

    @Override
    public void run(String... args) {
        log.info("========================================");
        log.info("[API 테스트] Open API 호출 테스트 시작");
        log.info("========================================");

        try {
            // 1페이지만 테스트 호출
            List<Policy> policies = policyApiClient.fetchPolicies(1);

            log.info("[API 테스트] 조회 결과: {}건", policies.size());
            log.info("----------------------------------------");

            // 각 정책 데이터 출력 (최대 10건)
            int displayCount = Math.min(policies.size(), 10);
            for (int i = 0; i < displayCount; i++) {
                Policy p = policies.get(i);
                log.info("[{}] externalId: {}", i + 1, p.getExternalId());
                log.info("    제목: {}", p.getTitle());
                log.info("    카테고리: {}", p.getCategory());
                log.info("    지역: {}", p.getRegion());
                log.info("    나이: {}세 ~ {}세",
                        p.getMinAge() != null ? p.getMinAge() : "제한없음",
                        p.getMaxAge() != null ? p.getMaxAge() : "제한없음");
                log.info("    기간: {} ~ {}", p.getStartDate(), p.getEndDate());
                log.info("    URL: {}", p.getDetailUrl());
                log.info("    내용: {}...",
                        p.getContent().length() > 100 ? p.getContent().substring(0, 100) : p.getContent());
                log.info("----------------------------------------");
            }

            if (policies.size() > 10) {
                log.info("... 외 {}건 더 있음", policies.size() - 10);
            }

            log.info("========================================");
            log.info("[API 테스트] 완료! 총 {}건 조회됨", policies.size());
            log.info("========================================");

        } catch (Exception e) {
            log.error("[API 테스트] 오류 발생: {}", e.getMessage(), e);
        }
    }
}
