package com.groo.batch.config;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Scope;

import java.time.Duration;

/**
 * Selenium WebDriver 설정 클래스
 * Chrome 브라우저를 headless 모드로 실행합니다.
 */
@Configuration
public class SeleniumConfig {

    @Value("${crawler.page-load-timeout-seconds:30}")
    private int pageLoadTimeoutSeconds;

    /**
     * WebDriver Bean 생성
     * prototype scope로 설정하여 매번 새 인스턴스 생성
     */
    @Bean
    @Scope("prototype")
    public WebDriver webDriver() {
        ChromeOptions options = new ChromeOptions();

        // Headless 모드 설정 (브라우저 창 없이 실행)
        options.addArguments("--headless=new");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--disable-gpu");
        options.addArguments("--window-size=1920,1080");

        // User-Agent 설정 (봇 탐지 우회)
        options.addArguments("--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");

        // 불필요한 로그 비활성화
        options.addArguments("--log-level=3");
        options.addArguments("--silent");

        ChromeDriver driver = new ChromeDriver(options);

        // 페이지 로드 타임아웃 설정
        driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(pageLoadTimeoutSeconds));
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));

        return driver;
    }
}
