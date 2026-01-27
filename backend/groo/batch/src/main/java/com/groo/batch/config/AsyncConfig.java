package com.groo.batch.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/**
 * 비동기 처리 설정
 * 크롤링 작업을 비동기로 실행하기 위한 설정입니다.
 */
@Configuration
@EnableAsync
public class AsyncConfig {

    /**
     * 크롤링 작업용 비동기 Executor
     * 단일 스레드로 실행하여 서버 부하 방지
     */
    @Bean(name = "crawlExecutor")
    public Executor crawlExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(1);
        executor.setMaxPoolSize(1);
        executor.setQueueCapacity(5);
        executor.setThreadNamePrefix("Crawl-");
        executor.initialize();
        return executor;
    }
}
