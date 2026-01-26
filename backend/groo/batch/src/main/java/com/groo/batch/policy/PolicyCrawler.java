package com.groo.batch.policy;

import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.lang.reflect.Constructor;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * 복지로(Bokjiro) 정책 크롤러
 * 
 * 동작 흐름:
 * 1. Selenium으로 리스트 페이지 접근 및 페이지네이션 처리
 * 2. 각 정책의 상세 페이지 URL 수집
 * 3. Jsoup으로 상세 페이지 파싱
 * 4. 중복 체크 후 DB 저장
 */
@Slf4j
@Component
public class PolicyCrawler {

    private final ObjectProvider<WebDriver> webDriverProvider;
    private final PolicyRepository policyRepository;
    private final Random random = new Random();

    // 크롤링 대상 URL (복지로 아동 지원 정책 목록)
    @Value("${crawler.bokjiro.list-url:https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do}")
    private String listUrl;

    // 딜레이 설정 (ms)
    @Value("${crawler.delay.min-ms:2000}")
    private int minDelayMs;

    @Value("${crawler.delay.max-ms:5000}")
    private int maxDelayMs;

    // 최대 크롤링 페이지 수
    @Value("${crawler.max-pages:5}")
    private int maxPages;

    public PolicyCrawler(ObjectProvider<WebDriver> webDriverProvider,
            PolicyRepository policyRepository) {
        this.webDriverProvider = webDriverProvider;
        this.policyRepository = policyRepository;
    }

    /**
     * 크롤링 메인 메서드
     * 
     * @return 저장된 정책 수
     */
    @Transactional
    public int crawlPolicies() {
        log.info("=== 정책 크롤링 시작 ===");

        WebDriver driver = null;
        int savedCount = 0;
        int skippedCount = 0;

        try {
            driver = webDriverProvider.getObject();

            // Step 1: 상세 페이지 URL 수집
            List<String> detailUrls = collectDetailUrls(driver);
            log.info("수집된 상세 페이지 URL 수: {}", detailUrls.size());

            // Step 2: 각 상세 페이지 파싱 및 저장
            for (String detailUrl : detailUrls) {
                try {
                    // 이미 크롤링된 URL인지 확인
                    if (policyRepository.existsByCrawledUrl(detailUrl)) {
                        log.debug("이미 존재하는 URL 스킵: {}", detailUrl);
                        skippedCount++;
                        continue;
                    }

                    // 상세 페이지 파싱
                    Policy policy = parseDetailPage(detailUrl);
                    if (policy != null) {
                        policyRepository.save(policy);
                        savedCount++;
                        log.info("정책 저장 완료: {}", policy.getTitle());
                    }

                    // 랜덤 딜레이 (서버 부하 방지)
                    randomDelay();

                } catch (Exception e) {
                    log.error("상세 페이지 처리 실패 - URL: {}, 오류: {}", detailUrl, e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("크롤링 중 오류 발생: {}", e.getMessage(), e);
        } finally {
            if (driver != null) {
                driver.quit();
                log.info("WebDriver 종료");
            }
        }

        log.info("=== 크롤링 완료 - 저장: {}, 스킵(중복): {} ===", savedCount, skippedCount);
        return savedCount;
    }

    /**
     * 리스트 페이지에서 상세 페이지 URL 수집
     * Selenium을 사용하여 동적 페이지 처리
     */
    private List<String> collectDetailUrls(WebDriver driver) {
        List<String> urls = new ArrayList<>();

        try {
            driver.get(listUrl);
            log.info("리스트 페이지 접속: {}", listUrl);

            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

            // 페이지 로드 대기
            randomDelay();

            for (int page = 1; page <= maxPages; page++) {
                log.info("페이지 {} 처리 중...", page);

                try {
                    // 정책 목록의 링크 요소들 찾기
                    // 주의: 실제 복지로 사이트의 셀렉터에 맞게 수정 필요
                    List<WebElement> policyLinks = driver.findElements(
                            By.cssSelector(".policy-list-item a, .board-list tbody tr td a"));

                    for (WebElement link : policyLinks) {
                        String href = link.getAttribute("href");
                        if (href != null && !href.isEmpty() && !urls.contains(href)) {
                            // 상대 URL인 경우 절대 URL로 변환
                            if (href.startsWith("/")) {
                                href = "https://www.bokjiro.go.kr" + href;
                            }
                            urls.add(href);
                        }
                    }

                    // 다음 페이지로 이동 시도
                    if (page < maxPages) {
                        WebElement nextButton = findNextPageButton(driver, page + 1);
                        if (nextButton != null) {
                            nextButton.click();
                            randomDelay();

                            // 페이지 로드 대기
                            wait.until(ExpectedConditions.stalenessOf(policyLinks.get(0)));
                        } else {
                            log.info("다음 페이지 없음, 크롤링 종료");
                            break;
                        }
                    }

                } catch (Exception e) {
                    log.warn("페이지 {} 처리 중 오류: {}", page, e.getMessage());
                    break;
                }
            }

        } catch (Exception e) {
            log.error("URL 수집 중 오류: {}", e.getMessage());
        }

        return urls;
    }

    /**
     * 다음 페이지 버튼 찾기
     */
    private WebElement findNextPageButton(WebDriver driver, int targetPage) {
        try {
            // 페이지 번호 버튼 또는 다음 버튼 찾기
            // 주의: 실제 복지로 사이트의 셀렉터에 맞게 수정 필요
            List<WebElement> pageButtons = driver.findElements(
                    By.cssSelector(".pagination a, .paging a"));

            for (WebElement button : pageButtons) {
                String text = button.getText().trim();
                if (text.equals(String.valueOf(targetPage)) || text.equals("다음") || text.contains(">")) {
                    return button;
                }
            }
        } catch (Exception e) {
            log.debug("다음 페이지 버튼 찾기 실패: {}", e.getMessage());
        }
        return null;
    }

    /**
     * 상세 페이지 파싱 (Jsoup 사용)
     */
    private Policy parseDetailPage(String url) throws IOException {
        log.debug("상세 페이지 파싱: {}", url);

        Document doc = Jsoup.connect(url)
                .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                .timeout(10000)
                .get();

        // 제목 파싱
        // 주의: 실제 복지로 사이트의 셀렉터에 맞게 수정 필요
        String title = extractText(doc, ".view-title, .detail-title, h1.title, h2.title");
        if (title == null || title.isEmpty()) {
            log.warn("제목을 찾을 수 없음: {}", url);
            return null;
        }

        // 내용 파싱
        String content = extractText(doc, ".view-content, .detail-content, .content-area");
        if (content == null || content.isEmpty()) {
            content = "내용 없음";
        }

        // 카테고리 파싱
        String category = extractText(doc, ".category, .tag-area .tag");

        // 지역 파싱
        String region = extractText(doc, ".region, .area-info");

        // 날짜 파싱
        LocalDate startDate = parseDate(extractText(doc, ".start-date, .apply-start"));
        LocalDate endDate = parseDate(extractText(doc, ".end-date, .apply-end"));

        // 나이 제한 파싱
        Integer minAge = parseAge(extractText(doc, ".min-age, .age-min"));
        Integer maxAge = parseAge(extractText(doc, ".max-age, .age-max"));

        // Policy 엔티티 생성 (리플렉션 사용 - protected 생성자 우회)
        return createPolicy(title, content, category, region, minAge, maxAge, startDate, endDate, url);
    }

    /**
     * Policy 엔티티 생성
     * protected 생성자를 우회하기 위해 리플렉션 사용
     */
    private Policy createPolicy(String title, String content, String category, String region,
            Integer minAge, Integer maxAge, LocalDate startDate, LocalDate endDate,
            String crawledUrl) {
        try {
            Constructor<Policy> constructor = Policy.class.getDeclaredConstructor();
            constructor.setAccessible(true);
            Policy policy = constructor.newInstance();

            // update 메서드를 통해 값 설정
            policy.update(title, content, category, region, minAge, maxAge, startDate, endDate, crawledUrl);

            return policy;
        } catch (Exception e) {
            log.error("Policy 엔티티 생성 실패: {}", e.getMessage());
            return null;
        }
    }

    /**
     * CSS 셀렉터로 텍스트 추출
     */
    private String extractText(Document doc, String cssSelector) {
        Element element = doc.selectFirst(cssSelector);
        return element != null ? element.text().trim() : null;
    }

    /**
     * 날짜 문자열 파싱
     */
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) {
            return null;
        }

        // 다양한 날짜 형식 시도
        String[] patterns = { "yyyy-MM-dd", "yyyy.MM.dd", "yyyy/MM/dd", "yyyyMMdd" };

        // 숫자만 추출
        String numbersOnly = dateStr.replaceAll("[^0-9]", "");
        if (numbersOnly.length() >= 8) {
            numbersOnly = numbersOnly.substring(0, 8);
        }

        for (String pattern : patterns) {
            try {
                return LocalDate.parse(dateStr.trim(), DateTimeFormatter.ofPattern(pattern));
            } catch (DateTimeParseException ignored) {
            }
        }

        // 숫자만으로 시도
        if (numbersOnly.length() == 8) {
            try {
                return LocalDate.parse(numbersOnly, DateTimeFormatter.ofPattern("yyyyMMdd"));
            } catch (DateTimeParseException ignored) {
            }
        }

        return null;
    }

    /**
     * 나이 문자열 파싱
     */
    private Integer parseAge(String ageStr) {
        if (ageStr == null || ageStr.isEmpty()) {
            return null;
        }

        try {
            // 숫자만 추출
            String numbersOnly = ageStr.replaceAll("[^0-9]", "");
            if (!numbersOnly.isEmpty()) {
                return Integer.parseInt(numbersOnly);
            }
        } catch (NumberFormatException ignored) {
        }

        return null;
    }

    /**
     * 랜덤 딜레이 적용 (서버 부하 방지 및 봇 탐지 우회)
     */
    private void randomDelay() {
        try {
            int delay = minDelayMs + random.nextInt(maxDelayMs - minDelayMs);
            Thread.sleep(delay);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
