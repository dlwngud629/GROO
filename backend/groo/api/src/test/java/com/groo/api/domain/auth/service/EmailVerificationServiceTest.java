package com.groo.api.domain.auth.service;

import com.groo.api.global.infra.email.EmailService;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class EmailVerificationServiceTest {

    @InjectMocks
    private EmailVerificationService emailVerificationService;

    @Mock
    private EmailService emailService;

    @Mock
    private StringRedisTemplate redisTemplate;

    @Mock
    private ValueOperations<String, String> valueOperations;

    @Test
    @DisplayName("인증 코드 발송 성공: 코드를 생성하여 Redis에 저장하고 이메일을 전송한다.")
    void sendVerificationCode_Success() {
        // given
        String email = "test@groo.com";
        given(redisTemplate.opsForValue()).willReturn(valueOperations);

        // when
        emailVerificationService.sendVerificationCode(email);

        // then
        // 1. Redis 저장 확인 (Key, Value, TTL) - SIGNUP prefix 확인
        verify(valueOperations).set(
                eq("EMAIL_AUTH:SIGNUP:" + email),
                anyString(), // 랜덤 코드는 정확히 예측 불가하므로 anyString()
                any(Duration.class)
        );

        // 2. 이메일 전송 확인
        verify(emailService).sendEmail(eq(email), anyString(), anyString());
    }

    @Test
    @DisplayName("인증 코드 검증 성공: 코드가 일치하면 Redis에서 삭제하고 인증 완료 상태를 저장한다.")
    void verifyCode_Success() {
        // given
        String email = "test@groo.com";
        String code = "123456";
        String authKey = "EMAIL_AUTH:SIGNUP:" + email;

        given(redisTemplate.opsForValue()).willReturn(valueOperations);
        given(valueOperations.get(authKey)).willReturn(code);

        // when
        emailVerificationService.verifyCode(email, code);

        // then
        // 1. 인증 코드 삭제 확인
        verify(redisTemplate).delete(authKey);

        // 2. 인증 완료 상태 저장 확인 - SIGNUP prefix 확인
        verify(valueOperations).set(
                eq("EMAIL_VERIFIED:SIGNUP:" + email),
                eq("VERIFIED"),
                any(Duration.class)
        );
    }

    @Test
    @DisplayName("인증 코드 검증 실패: 코드가 존재하지 않거나 만료된 경우 예외 발생.")
    void verifyCode_Fail_Expired() {
        // given
        String email = "test@groo.com";
        String code = "123456";
        String authKey = "EMAIL_AUTH:SIGNUP:" + email;

        given(redisTemplate.opsForValue()).willReturn(valueOperations);
        given(valueOperations.get(authKey)).willReturn(null);

        // when & then
        assertThatThrownBy(() -> emailVerificationService.verifyCode(email, code))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.EMAIL_CODE_EXPIRED);
    }

    @Test
    @DisplayName("인증 코드 검증 실패: 코드가 일치하지 않는 경우 예외 발생.")
    void verifyCode_Fail_Mismatch() {
        // given
        String email = "test@groo.com";
        String code = "123456";
        String wrongCode = "654321";
        String authKey = "EMAIL_AUTH:SIGNUP:" + email;

        given(redisTemplate.opsForValue()).willReturn(valueOperations);
        given(valueOperations.get(authKey)).willReturn(wrongCode);

        // when & then
        assertThatThrownBy(() -> emailVerificationService.verifyCode(email, code))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.EMAIL_CODE_INVALID);
    }
}
