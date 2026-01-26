package com.groo.batch;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.groo") // 모든 모듈의 빈 스캔
@EnableJpaRepositories(basePackages = "com.groo.domain") // 도메인의 리포지토리 인식
@EntityScan(basePackages = "com.groo.domain") // 도메인의 엔티티 인식
@EnableJpaAuditing // 엔티티 감시 기능
public class BatchApplication {

    public static void main(String[] args) {
        SpringApplication.run(BatchApplication.class, args);
    }

}
