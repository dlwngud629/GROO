package com.groo.api.global.kakao;

import com.groo.api.global.kakao.dto.KakaoUserResponse;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Slf4j
@Component
public class KakaoClient {

    private final WebClient webClient;

    @org.springframework.beans.factory.annotation.Value("${kakao.user-info-url}")
    private String kakaoUserInfoUrl;

    public KakaoClient(@Qualifier("kakaoWebClient") WebClient webClient) {
        this.webClient = webClient;
    }

    /**
     * 카카오 액세스 토큰으로 사용자 정보 조회
     *
     * @param accessToken 카카오에서 발급받은 액세스 토큰
     * @return 카카오 사용자 정보 (id, email, profile 등)
     */
    public KakaoUserResponse getUserInfo(String accessToken) {
        return webClient
                .get()
                .uri(kakaoUserInfoUrl)
                .header("Authorization", "Bearer " + accessToken)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, clientResponse -> 
                    clientResponse.bodyToMono(String.class)
                        .flatMap(errorBody -> {
                            log.error("Kakao API Client Error: Status={}, Body={}", clientResponse.statusCode(), errorBody);
                            return Mono.error(new BasicException(ErrorCode.KAKAO_TOKEN_INVALID));
                        })
                )
                .onStatus(HttpStatusCode::is5xxServerError, clientResponse -> {
                    log.error("Kakao API Server Error: {}", clientResponse.statusCode());
                    return Mono.error(new BasicException(ErrorCode.KAKAO_API_ERROR));
                })
                .bodyToMono(KakaoUserResponse.class)
                .block(); // 동기식 처리 (필요 시 비동기로 전환 가능하나, 로그인 로직 흐름상 동기가 직관적)
    }
}
