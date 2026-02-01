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
    
    // 용도별 접미사
    public static final String PURPOSE_SIGNUP = "SIGNUP";
    public static final String PURPOSE_PASSWORD_RESET = "PWD_RESET";

    private static final long AUTH_CODE_TTL = 3 * 60; // 3분
    private static final long VERIFIED_TTL = 30 * 60; // 30분 (회원가입 완료까지 유효시간)

    /**
     * 인증 코드 발송 (기본값: 회원가입용)
     */
    public void sendVerificationCode(String email) {
        sendCode(email, PURPOSE_SIGNUP);
    }

    /**
     * 인증 코드 발송 (용도 지정)
     */
    public void sendCode(String email, String purpose) {
        String code = createVerificationCode();
        String key = AUTH_CODE_PREFIX + purpose + ":" + email;

        redisTemplate.opsForValue().set(key, code, Duration.ofSeconds(AUTH_CODE_TTL));

        String subject = "[Groo] 이메일 인증 코드입니다.";
        String content = createEmailContent(code);
        emailService.sendEmail(email, subject, content);

        log.info("이메일 인증 코드 발송: email={}, purpose={}", email, purpose);
    }

    /**
     * 인증 코드 검증 (기본값: 회원가입용)
     */
    public void verifyCode(String email, String code) {
        verify(email, code, PURPOSE_SIGNUP);
    }

    /**
     * 인증 코드 검증 (용도 지정)
     */
    public void verify(String email, String code, String purpose) {
        String authKey = AUTH_CODE_PREFIX + purpose + ":" + email;
        String verifiedKey = VERIFIED_PREFIX + purpose + ":" + email;
        
        String storedCode = redisTemplate.opsForValue().get(authKey);

        if (storedCode == null) {
            throw new BasicException(ErrorCode.EMAIL_CODE_EXPIRED);
        }

        if (!storedCode.equals(code)) {
            throw new BasicException(ErrorCode.EMAIL_CODE_INVALID);
        }

        // 인증 성공 처리
        redisTemplate.delete(authKey);
        redisTemplate.opsForValue().set(verifiedKey, "VERIFIED", Duration.ofSeconds(VERIFIED_TTL));

        log.info("이메일 인증 성공: email={}, purpose={}", email, purpose);
    }
    
    /**
     * 인증 완료 여부 확인 및 상태 삭제 (Consume)
     */
    public void checkVerifiedAndConsume(String email, String purpose) {
        String key = VERIFIED_PREFIX + purpose + ":" + email;
        String status = redisTemplate.opsForValue().get(key);
        
        if (status == null || !status.equals("VERIFIED")) {
            throw new BasicException(ErrorCode.EMAIL_NOT_VERIFIED);
        }
        
        redisTemplate.delete(key);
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
