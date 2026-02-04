package com.groo.domain.policy.infra;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.groo.domain.policy.infra.dto.open_api.WelfareItem;
import com.groo.domain.policy.infra.dto.open_api.WelfareResponse;
import com.groo.domain.policy.infra.config.OpenApiProperties;
import com.groo.domain.policy.entity.Policy;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * [Open API 클라이언트] 사회보장정보원 복지서비스정보 API 호출
 *
 * 타겟 API: 사회보장정보원_복지서비스정보 (JSON 요청이나 실제 응답은 XML)
 * 엔드포인트: /LcgvWelfarelist (지자체 복지서비스 목록 조회)
 *
 * 필터링 파라미터:
 * - lifeArray: 001(영유아), 002(아동), 007(임신·출산)
 */
@Slf4j
@Component
@Setter
@RequiredArgsConstructor
public class PolicyApiClient {

    @Qualifier("bokjiroWebClient")
    private final WebClient bokjiroWebClient;

    private final OpenApiProperties openApiProperties;

    // [생애주기 코드] 영유아, 아동, 임신·출산
    private static final String LIFE_ARRAY_CODES = "001,002,007";

    // 페이지당 조회 건수
    private static final int PAGE_SIZE = 100;

    /**
     * [API 호출] 복지서비스 목록 조회
     * lifeArray 파라미터로 영유아/아동/임신출산 관련 정책만 필터링
     *
     * @param pageNo 페이지 번호 (1부터 시작)
     * @return 정책 목록 (Policy 엔티티 리스트)
     */
    public List<Policy> fetchPolicies(int pageNo) {
        try {
            // [API 호출] URL 구성
            // 주의: ServiceKey 인코딩 이슈 방지를 위해 URI 객체를 직접 생성하여 WebClient에 전달
            String serviceKey = openApiProperties.getBokjiro().getServiceKey();
            boolean isEncodedKey = serviceKey.contains("%");

            // WebClient의 baseUrl과 합쳐서 전체 URI 생성 (로깅 및 제어용)
            String baseUrl = openApiProperties.getBokjiro().getBaseUrl(); // e.g., https://apis.data.go.kr/...

            java.net.URI uri;
            UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(baseUrl)
                    .path("/LcgvWelfarelist")
                    .queryParam("serviceKey", serviceKey)
                    .queryParam("pageNo", pageNo)
                    .queryParam("numOfRows", PAGE_SIZE)
                    .queryParam("lifeArray", LIFE_ARRAY_CODES)
                    .queryParam("type", "json");

            if (isEncodedKey) {
                uri = builder.build(true).toUri();
            } else {
                uri = builder.build().encode().toUri();
            }

            log.info("[정책 API 호출] URI: {}", uri);

            // [API Call]
            String xmlResponse = bokjiroWebClient.get()
                    .uri(uri) // URI 객체 전달 (WebClient가 재인코딩 하지 않음)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            if (xmlResponse == null || xmlResponse.isBlank()) {
                log.warn("[정책 API] 응답 본문이 비어있습니다.");
                return new ArrayList<>();
            }

            // 디버깅용: 응답 앞부분 출력
            log.debug("[정책 API 응답] {}", xmlResponse.substring(0, Math.min(xmlResponse.length(), 200)));

            // [수동 파싱] String -> WelfareResponse
            XmlMapper xmlMapper = new XmlMapper();
            xmlMapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

            WelfareResponse response = xmlMapper.readValue(xmlResponse, WelfareResponse.class);

            if (response == null) {
                log.warn("[정책 API] 응답 파싱 실패 (Response is null)");
                return new ArrayList<>();
            }

            // [변환] DTO -> Entity
            List<WelfareItem> items = response.getItems();
            if (items == null) {
                log.warn("[정책 API] 응답에 items가 없습니다. (전체 응답 파싱 객체 확인 필요)");
                return new ArrayList<>();
            }
            log.info("[정책 API] 파싱된 아이템 개수: {}", items.size());

            List<Policy> results = items.stream()
                    .map(item -> {
                        Policy entity = item.toEntity();
                        if (entity == null) {
                            log.debug("[정책 API 필터] 필수값 누락으로 스킵: {}", item.getServNm());
                        }
                        return entity;
                    })
                    .filter(policy -> policy != null)
                    .collect(Collectors.toList());

            log.info("[정책 API 완료] 페이지: {}, 수집된 건수(변환 성공): {}", pageNo, results.size());
            return results;

        } catch (Exception e) {
            log.error("[정책 API 오류] 페이지 {} 조회 실패: {}", pageNo, e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    /**
     * [전체 조회] 모든 페이지의 정책 데이터 수집
     * 더 이상 데이터가 없을 때까지 반복 호출
     */
    public List<Policy> fetchAllPolicies() {
        List<Policy> allPolicies = new ArrayList<>();
        int pageNo = 1;
        int maxPages = 50; // 안전장치: 최대 50페이지 (5000건)

        while (pageNo <= maxPages) {
            List<Policy> policies = fetchPolicies(pageNo);

            if (policies.isEmpty()) {
                log.info("[정책 API 완료] 총 {}건 수집 ({}페이지까지)", allPolicies.size(), pageNo - 1);
                break;
            }

            allPolicies.addAll(policies);
            log.debug("[정책 API 진행] 페이지 {}: {}건 추가", pageNo, policies.size());

            if (policies.size() < PAGE_SIZE) {
                log.info("[정책 API 완료] 총 {}건 수집 (마지막 페이지: {})", allPolicies.size(), pageNo);
                break;
            }

            pageNo++;
        }

        return allPolicies;
    }

    /**
     * [샘플 조회] 테스트용으로 1페이지만 수집 (DB 과부하 방지)
     */
    public List<Policy> fetchSamplePolicies() {
        return fetchPolicies(1);
    }
}
