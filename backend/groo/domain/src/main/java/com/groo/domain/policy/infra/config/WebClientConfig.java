package com.groo.domain.policy.infra.config;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import io.netty.channel.ChannelOption;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.http.codec.json.Jackson2JsonDecoder;
import org.springframework.http.codec.xml.Jaxb2XmlDecoder;
import org.springframework.http.codec.xml.Jaxb2XmlEncoder;
import org.springframework.web.reactive.function.client.ExchangeFilterFunction;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.http.codec.json.Jackson2SmileDecoder;
import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

/**
 * [Open API 통신] WebClient 설정
 * 사회보장정보원 복지서비스정보 API 호출용 WebClient Bean 설정
 *
 * 설정 항목:
 * - Base URL: openapi.bokjiro.base-url
 * - Connect Timeout: openapi.connect-timeout
 * - Read Timeout: openapi.read-timeout
 * - Error Handling: 4xx, 5xx 응답 로깅
 * - JSON/XML Parsing: 단일 객체 리스트 처리 및 XML 지원
 */
@Slf4j
@Configuration
@RequiredArgsConstructor
public class WebClientConfig {

    private final OpenApiProperties openApiProperties;

    /**
     * 사회보장정보원 복지서비스정보 API용 WebClient
     */
    @Bean(name = "bokjiroWebClient")
    public WebClient bokjiroWebClient() {
        // [Timeout 설정] HttpClient with Reactor Netty
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, openApiProperties.getConnectTimeout())
                .responseTimeout(Duration.ofMillis(openApiProperties.getReadTimeout()));

        // [JSON 설정] 단일 객체도 List로 받을 수 있도록 설정
        ObjectMapper jsonMapper = new ObjectMapper()
                .configure(DeserializationFeature.ACCEPT_SINGLE_VALUE_AS_ARRAY, true)
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        // [XML 설정] XML 파싱을 위한 XmlMapper
        XmlMapper xmlMapper = new XmlMapper();
        xmlMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(configurer -> {
                    configurer.defaultCodecs().jackson2JsonDecoder(new Jackson2JsonDecoder(jsonMapper, MediaType.APPLICATION_JSON));
                    // Jackson2XmlDecoder가 없을 경우 Jackson2JsonDecoder에 XmlMapper를 주입하여 사용
                    configurer.defaultCodecs().jackson2JsonDecoder(new Jackson2JsonDecoder(xmlMapper, MediaType.APPLICATION_XML, MediaType.TEXT_XML, new MediaType("application", "xml", java.nio.charset.StandardCharsets.UTF_8)));
                })
                .build();

        return WebClient.builder()
                .baseUrl(openApiProperties.getBokjiro().getBaseUrl())
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .exchangeStrategies(strategies)
                .filter(logRequest()) // 요청 로깅
                .filter(logResponse()) // 응답 로깅
                .build();
    }

    /**
     * [로깅] 요청 정보 로깅 필터
     */
    private ExchangeFilterFunction logRequest() {
        return ExchangeFilterFunction.ofRequestProcessor(clientRequest -> {
            log.debug("[Open API 요청] {} {}", clientRequest.method(), clientRequest.url());
            return Mono.just(clientRequest);
        });
    }

    /**
     * [로깅] 응답 정보 로깅 필터 (에러 응답 시 WARN 레벨)
     */
    private ExchangeFilterFunction logResponse() {
        return ExchangeFilterFunction.ofResponseProcessor(clientResponse -> {
            if (clientResponse.statusCode().is4xxClientError()) {
                log.warn("[Open API 응답] 클라이언트 에러 - Status: {}", clientResponse.statusCode());
            } else if (clientResponse.statusCode().is5xxServerError()) {
                log.error("[Open API 응답] 서버 에러 - Status: {}", clientResponse.statusCode());
            } else {
                log.debug("[Open API 응답] Status: {}", clientResponse.statusCode());
            }
            return Mono.just(clientResponse);
        });
    }
}
