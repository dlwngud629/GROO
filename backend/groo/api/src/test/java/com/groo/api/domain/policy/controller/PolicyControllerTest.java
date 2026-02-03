package com.groo.api.domain.policy.controller;

import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.service.PolicyApiService;
import com.groo.api.domain.policy.service.PolicyScrapService;
import com.groo.api.global.security.handler.JwtAccessDeniedHandler;
import com.groo.api.global.security.handler.JwtAuthenticationEntryPoint;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Collections;
import java.time.LocalDate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PolicyController.class)
@AutoConfigureMockMvc(addFilters = false) // Security Filter 비활성화
public class PolicyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PolicyApiService policyApiService;

    @MockitoBean
    private PolicyScrapService policyScrapService;

    @MockitoBean
    private com.groo.api.domain.policy.service.PolicyRecommendationService policyRecommendationService;

    // SecurityConfig 의존성 해결을 위한 MockitoBean
    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

    @MockitoBean
    private JwtAccessDeniedHandler jwtAccessDeniedHandler;

    @Test
    @DisplayName("정책 목록 조회 API가 정상적으로 응답한다")
    @WithMockUser // 가짜 유저 인증
    void getPoliciesTest() throws Exception {
        // Mocking: 서비스가 빈 페이지를 반환하도록 설정
        Page<PolicyListResponse> emptyPage = new PageImpl<>(Collections.emptyList());
        given(policyApiService.getPolicies(any(), any(), any())).willReturn(emptyPage);

        mockMvc.perform(get("/api/v1/policies")
                .param("page", "0")
                .param("size", "10")
                .contentType(MediaType.APPLICATION_JSON)
                .with(csrf())) // CSRF 토큰 추가
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andDo(print());
    }

    @Test
    @DisplayName("정책 상세 조회 API가 정상적으로 응답한다")
    @WithMockUser
    void getPolicyDetailTest() throws Exception {
        // Mocking
        PolicyDetailResponse mockResponse = new PolicyDetailResponse(
                1L,
                "테스트 정책",
                "<p>내용</p>",
                "보건복지부",
                "서울", // region 추가
                "2023-01-01",
                19,
                34,
                LocalDate.now(),
                LocalDate.now().plusDays(30),
                "http://example.com",
                false);
        given(policyApiService.getPolicyDetail(anyLong(), any())).willReturn(mockResponse);

        mockMvc.perform(get("/api/v1/policies/1")
                .contentType(MediaType.APPLICATION_JSON)
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andDo(print());
    }
}
