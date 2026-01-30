package com.groo.domain.policy.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.groo.domain.policy.infra.config.OpenApiProperties;
import com.groo.domain.policy.infra.config.WebClientConfig;
import com.groo.domain.policy.infra.PolicyApiClient;
import com.groo.domain.policy.entity.Policy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.SpringBootTest;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * [로컬 데이터 검증용] 실제 API 호출 테스트 (Local Verify Only)
 *
 * <p>
 * 주의: 이 테스트는 실제 외부 API(사회보장정보원)를 호출하므로,
 * 다음과 같은 이유로 기본적으로 비활성화(@Disabled) 되어 있습니다.
 * </p>
 *
 * <ul>
 * <li>1. CI/CD 환경(GitHub Actions 등)에서 API 키가 없어 빌드 실패 방지</li>
 * <li>2. 외부 서버 상태에 따른 테스트 불확실성 제거</li>
 * <li>3. 기가입된 API 키의 일일 트래픽 쿼터 보존</li>
 * </ul>
 *
 * <p>
 * 사용법: 실제 데이터가 잘 들어오는지 확인이 필요할 때만,
 * 로컬 환경에서 @Disabled를 주석 처리하고 직접 실행하세요.
 * </p>
 */
@org.junit.jupiter.api.Disabled("외부 API 호출 테스트는 CI/CD에서 실패할 수 있으므로 비활성화 (로컬 검증 시에만 사용)")
@SpringBootTest(classes = { PolicyApiClient.class, WebClientConfig.class, OpenApiProperties.class })
@EnableConfigurationProperties(OpenApiProperties.class)
public class PolicyApiDataVerificationTest {

    @Autowired
    private PolicyApiClient policyApiClient;

    @Test
    @DisplayName("실제 API에서 데이터 조회 후 상위 10개 파일 저장")
    void fetchAndSaveTop10Policies() throws IOException {
        System.out.println(">>> Test Started: Fetching policies...");

        // 1. Fetch data (Page 1)
        List<Policy> policies = policyApiClient.fetchPolicies(1);

        if (policies.isEmpty()) {
            System.err.println(">>> No policies fetched! Check API Key or Network.");
        }

        // 2. Slice top 100
        List<Policy> top100 = policies.stream()
                .limit(100)
                .collect(Collectors.toList());

        System.out.println(">>> Fetched " + policies.size() + " policies. Processing top " + top100.size() + ".");

        // 3. Convert to JSON
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule()); // Handle LocalDate/LocalDateTime
        objectMapper.enable(SerializationFeature.INDENT_OUTPUT);
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        // 4. Save to file
        // Target: backend/groo/IGNORE/api_test_report.json
        // Assuming test execution root is 'backend/groo' or 'backend/groo/api'
        // We will try to locate 'IGNORE' folder relative to current execution path

        File ignoreDir = new File("IGNORE");
        if (!ignoreDir.exists()) {
            // Try going up one level if running from submodule
            ignoreDir = new File("../IGNORE");
        }

        if (!ignoreDir.exists()) {
            // Fallback: create in current dir
            ignoreDir = new File("IGNORE");
            ignoreDir.mkdirs();
        }

        File file = new File(ignoreDir, "api_test_report.json");

        objectMapper.writeValue(file, top100);

        System.out.println(">>> Saved policy data to: " + file.getAbsolutePath());
    }
}
