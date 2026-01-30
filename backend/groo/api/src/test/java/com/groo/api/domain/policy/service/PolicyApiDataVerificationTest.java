package com.groo.api.domain.policy.service;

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

@SpringBootTest(classes = {PolicyApiClient.class, WebClientConfig.class, OpenApiProperties.class})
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
