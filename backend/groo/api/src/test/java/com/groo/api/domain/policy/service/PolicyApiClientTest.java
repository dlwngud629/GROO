package com.groo.api.domain.policy.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.groo.domain.policy.infra.dto.open_api.WelfareResponse;
import com.groo.domain.policy.infra.PolicyApiClient;
import com.groo.domain.policy.entity.Policy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class PolicyApiClientTest {

    @Autowired
    private PolicyApiClient policyApiClient;

    @Test
    @DisplayName("Open API에서 정책 목록을 조회하여 Entity로 변환한다")
    void fetchPolicies() {
        // given
        int pageNo = 1;

        // when
        List<Policy> policies = policyApiClient.fetchPolicies(pageNo);

        // then
        System.out.println(">>> 수집된 정책 개수: " + policies.size());

        if (!policies.isEmpty()) {
            Policy firstPolicy = policies.get(0);
            System.out.println(">>> 첫 번째 정책: " + firstPolicy);

            assertThat(firstPolicy.getExternalId()).isNotBlank();
        } else {
            System.out.println(">>> 주의: 정책 목록이 비어 있습니다. (API 키 확인 필요)");
        }
    }

    @Test
    @DisplayName("XML 데이터가 DTO로 올바르게 매핑되는지 확인한다")
    void xmlMappingTest() throws Exception {
        // given
        String xml = """
            <wantedList>
                <totalCount>1</totalCount>
                <pageNo>1</pageNo>
                <numOfRows>10</numOfRows>
                <resultCode>0</resultCode>
                <resultMessage>SUCCESS</resultMessage>
                <servList>
                    <servId>WLF0000001</servId>
                    <servNm>테스트 정책</servNm>
                    <servDgst>테스트 내용</servDgst>
                    <jurMnofNm>보건복지부</jurMnofNm>
                    <ctpvNm>서울</ctpvNm>
                    <servDtlLink>http://test.com</servDtlLink>
                </servList>
            </wantedList>
            """;

        XmlMapper xmlMapper = new XmlMapper();
        xmlMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        // when
        WelfareResponse response = xmlMapper.readValue(xml, WelfareResponse.class);

        // then
        System.out.println(">>> 매핑 결과: " + response);
        assertThat(response).isNotNull();
        assertThat(response.getItems()).isNotEmpty();
        assertThat(response.getItems().get(0).getServNm()).isEqualTo("테스트 정책");
    }
}
