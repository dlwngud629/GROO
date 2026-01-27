package com.groo.batch.policy;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

/**
 * 정책 크롤링 서비스
 * Admin API에서 호출하여 비동기로 크롤링 작업을 실행합니다.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PolicyCrawlService {

    private final PolicyCrawler policyCrawler;

    /**
     * 비동기 크롤링 실행
     * Admin API에서 호출됩니다.
     * 
     * @return 크롤링 결과를 담은 CompletableFuture
     */
    @Async("crawlExecutor")
    public CompletableFuture<CrawlResult> executeCrawlAsync() {
        log.info("비동기 크롤링 작업 시작");

        long startTime = System.currentTimeMillis();

        try {
            int savedCount = policyCrawler.crawlPolicies();
            long duration = System.currentTimeMillis() - startTime;

            CrawlResult result = new CrawlResult(true, savedCount,
                    String.format("크롤링 완료: %d건 저장, 소요시간: %.2f초", savedCount, duration / 1000.0));

            log.info("비동기 크롤링 작업 완료: {}", result);
            return CompletableFuture.completedFuture(result);

        } catch (Exception e) {
            log.error("비동기 크롤링 작업 실패", e);
            return CompletableFuture.completedFuture(
                    new CrawlResult(false, 0, "크롤링 실패: " + e.getMessage()));
        }
    }

    /**
     * 동기 크롤링 실행 (테스트용)
     * 
     * @return 저장된 정책 수
     */
    public int executeCrawlSync() {
        log.info("동기 크롤링 작업 시작");
        return policyCrawler.crawlPolicies();
    }

    /**
     * 크롤링 결과 DTO
     */
    public record CrawlResult(
            boolean success,
            int savedCount,
            String message) {
    }
}
