package com.groo.api.domain.member.service;

import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.service.MemberService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.lang.reflect.Field;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MemberApiServiceTest {

    @InjectMocks
    private MemberApiService memberApiService;

    @Mock
    private MemberService memberService;

    @Mock
    private PasswordEncoder passwordEncoder;
    
    @Mock
    private StringRedisTemplate redisTemplate;
    
    @Mock
    private ValueOperations<String, String> valueOperations;

    @Test
    @DisplayName("회원가입 성공 - 비밀번호 암호화 및 도메인 서비스 호출 확인")
    void register_Success() throws Exception {
        // given
        MemberCreateRequest request = new MemberCreateRequest();
        String email = "test@groo.com";
        setFieldValue(request, "email", email);
        setFieldValue(request, "password", "password123!");
        setFieldValue(request, "nickname", "테스트유저");
        setFieldValue(request, "birthDate", LocalDate.of(1990, 1, 1));
        setFieldValue(request, "gender", "M");
        setFieldValue(request, "region", "서울");
        setFieldValue(request, "city", "강남구");

        // Redis Mocking (이메일 인증 확인 통과)
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
        when(valueOperations.get("EMAIL_VERIFIED:" + email)).thenReturn("VERIFIED");

        when(passwordEncoder.encode("password123!")).thenReturn("encodedPassword");
        when(memberService.join(any(Member.class), any(MemberIdentity.class))).thenReturn(1L);

        // when
        Long memberId = memberApiService.register(request);

        // then
        assertThat(memberId).isEqualTo(1L);
        verify(passwordEncoder, times(1)).encode("password123!");
        verify(memberService, times(1)).join(any(Member.class), any(MemberIdentity.class));
        // 가입 완료 후 Redis 삭제 검증
        verify(redisTemplate, times(1)).delete("EMAIL_VERIFIED:" + email);
    }

    // Reflection을 사용하여 DTO의 private 필드에 값 주입
    private void setFieldValue(Object object, String fieldName, Object value) throws Exception {
        Field field = object.getClass().getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(object, value);
    }
}
