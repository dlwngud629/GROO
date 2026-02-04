package com.groo.api.global.email;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * 이메일 발송 서비스
 * - JavaMailSender를 사용하여 SMTP 메일 발송을 처리합니다.
 * - 비동기(@Async)로 동작하여 클라이언트 응답 지연을 방지합니다.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    /**
     * 이메일 발송 (비동기)
     *
     * @param to 수신자 이메일
     * @param subject 메일 제목
     * @param content 메일 내용 (HTML)
     */
    @Async
    public void sendEmail(String to, String subject, String content) {
        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, "UTF-8");
            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, true); // HTML true
            javaMailSender.send(mimeMessage);
            log.info("Email sent to: {}", to);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}", to, e);
            // 비동기 실행이므로 예외를 던져도 Controller로 전파되지 않음. 로그만 남김.
        }
    }
}