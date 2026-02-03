package com.groo.domain.policy.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.groo.domain.policy.infra.dto.open_api.WelfareResponse;
import com.groo.domain.policy.infra.PolicyApiClient;
import com.groo.domain.policy.infra.config.OpenApiProperties;
import com.groo.domain.policy.entity.Policy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.ExchangeFunction;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PolicyApiClientTest {

    private PolicyApiClient policyApiClient;

    @Mock
    private OpenApiProperties openApiProperties;

    @Mock
    private OpenApiProperties.Bokjiro bokjiroProperties;

    @BeforeEach
    void setUp() {
        // Mock Properties (lenient() allows unused stubs in xmlMappingTest)
        lenient().when(openApiProperties.getBokjiro()).thenReturn(bokjiroProperties);
        lenient().when(bokjiroProperties.getServiceKey()).thenReturn("test-service-key");
        lenient().when(bokjiroProperties.getBaseUrl()).thenReturn("http://mock-api.com");

        // Mock WebClient with custom ExchangeFunction
        String mockXmlResponse = """
                <wantedList>
                    <totalCount>1</totalCount>
                    <pageNo>1</pageNo>
                    <numOfRows>10</numOfRows>
                    <resultCode>0</resultCode>
                    <resultMessage>SUCCESS</resultMessage>
                    <servList>
                        <servId>WLF0000001</servId>
                        <servNm>테스트 정책</servNm>
                        <servDgst>만 5세 이하 아동을 위한 정책입니다.</servDgst>
                        <jurMnofNm>보건복지부</jurMnofNm>
                        <ctpvNm>서울</ctpvNm>
                        <servDtlLink>http://test.com</servDtlLink>
                    </servList>
                </wantedList>
                """;

        ExchangeFunction exchangeFunction = request -> Mono.just(ClientResponse.create(HttpStatus.OK)
                .header("Content-Type", "application/xml")
                .body(mockXmlResponse)
                .build());

        WebClient webClient = WebClient.builder()
                .baseUrl("http://mock-api.com")
                .exchangeFunction(exchangeFunction)
                .build();

        policyApiClient = new PolicyApiClient(webClient, openApiProperties);
    }

    @Test
    @DisplayName("Open API 응답(XML)을 정상적으로 파싱하여 Entity 리스트로 반환한다")
    void fetchPolicies_Success() {
        // when
        List<Policy> policies = policyApiClient.fetchPolicies(1);

        // then
        assertThat(policies).hasSize(1);
        Policy policy = policies.get(0);
        assertThat(policy.getExternalId()).isEqualTo("WLF0000001");
        assertThat(policy.getTitle()).isEqualTo("테스트 정책");
        assertThat(policy.getContent()).isEqualTo("만 5세 이하 아동을 위한 정책입니다.");
    }

    @Test
    @DisplayName("XML Mapper 동작 검증")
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
        assertThat(response).isNotNull();
        assertThat(response.getItems()).isNotEmpty();
        assertThat(response.getItems().get(0).getServNm()).isEqualTo("테스트 정책");
    }
}
