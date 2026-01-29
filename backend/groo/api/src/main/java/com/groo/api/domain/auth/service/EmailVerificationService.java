package com.groo.api.domain.auth.service;

import com.groo.api.global.infra.email.EmailService;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private final EmailService emailService;
    private final StringRedisTemplate redisTemplate;

    private static final String AUTH_CODE_PREFIX = "EMAIL_AUTH:";
    private static final String VERIFIED_PREFIX = "EMAIL_VERIFIED:";
    private static final long AUTH_CODE_TTL = 3 * 60; // 3분
    private static final long VERIFIED_TTL = 30 * 60; // 30분 (회원가입 완료까지 유효시간)

    /**
     * 인증 코드 발송
     */
    public void sendVerificationCode(String email) {
        // 1. 인증 코드 생성
        String code = createVerificationCode();

        // 2. Redis 저장 (기존 코드가 있다면 덮어쓰기 & TTL 갱신)
        redisTemplate.opsForValue().set(
                AUTH_CODE_PREFIX + email,
                code,
                Duration.ofSeconds(AUTH_CODE_TTL)
        );

        // 3. 이메일 발송 (비동기)
        String subject = "[Groo] 이메일 인증 코드입니다.";
        String content = createEmailContent(code);
        emailService.sendEmail(email, subject, content);

        log.info("이메일 인증 코드 발송 요청: email={}", email);
    }

    /**
     * 인증 코드 검증
     */
    public void verifyCode(String email, String code) {
        String key = AUTH_CODE_PREFIX + email;
        String storedCode = redisTemplate.opsForValue().get(key);

        if (storedCode == null) {
            throw new BasicException(ErrorCode.EMAIL_CODE_EXPIRED);
        }

        if (!storedCode.equals(code)) {
            throw new BasicException(ErrorCode.EMAIL_CODE_INVALID);
        }

        // 인증 성공 처리
        // 1. 인증 코드 삭제 (재사용 방지)
        redisTemplate.delete(key);

        // 2. 인증 완료 상태 저장 (회원가입 시 확인용)
        redisTemplate.opsForValue().set(
                VERIFIED_PREFIX + email,
                "VERIFIED",
                Duration.ofSeconds(VERIFIED_TTL)
        );

        log.info("이메일 인증 성공: email={}", email);
    }

    private String createVerificationCode() {
        Random random = new Random();
        StringBuilder key = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            key.append(random.nextInt(10));
        }
        return key.toString();
    }

    private String createEmailContent(String code) {
        return "<div style='margin:20px;'>" +
                "<h1>Groo 이메일 인증</h1>" +
                "<br>" +
                "<p>아래 인증 코드를 입력하여 이메일 인증을 완료해주세요.</p>" +
                "<br>" +
                "<div style='font-size:130%;'>" +
                "인증 코드 : <strong>" + code + "</strong>" +
                "</div>" +
                "<br>" +
                "<p>감사합니다.</p>" +
                "</div>";
    }
}
