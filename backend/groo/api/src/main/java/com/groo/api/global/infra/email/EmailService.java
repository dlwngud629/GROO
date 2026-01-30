package com.groo.api.global.infra.email;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    /**
     * 이메일 발송 (비동기)
     */
    @Async
    public void sendEmail(String toEmail, String subject, String content) {
        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, "UTF-8");
            helper.setFrom(senderEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(content, true); // true: HTML 허용

            javaMailSender.send(mimeMessage);
            log.info("이메일 발송 성공: to={}", toEmail);

        } catch (MessagingException e) {
            log.error("이메일 발송 실패: to={}, error={}", toEmail, e.getMessage(), e);
            // 비동기 메서드라 예외를 던져도 Controller까지 전파되지 않음.
            // 필요 시 별도의 에러 처리 로직(재시도 큐 등)을 추가해야 함.
        }
    }
}
