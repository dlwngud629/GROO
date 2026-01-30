package com.groo.api.domain.mileage.controller;

import com.groo.api.domain.mileage.dto.MileageResponse;
import com.groo.api.domain.mileage.service.MileageApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;

import static org.mockito.BDDMockito.given;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MileageController.class)
@AutoConfigureMockMvc(addFilters = false)
class MileageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MileageApiService mileageApiService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("마일리지 추가 성공")
    void addMileage_Success() throws Exception {
        // given
        Long memberId = 1L;
        setAuthUser(memberId);
        given(mileageApiService.addMileage(memberId, 100L))
                .willReturn(new MileageResponse(1200L));

        // when & then
        mockMvc.perform(post("/api/v1/mileage/add")
                        .contentType(APPLICATION_JSON)
                        .content("{\"amount\":100}"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.mileage").value(1200));
    }

    @Test
    @DisplayName("마일리지 차감 실패 - 잘못된 입력값")
    void deductMileage_InvalidInput_Fail() throws Exception {
        // given
        Long memberId = 1L;
        setAuthUser(memberId);
        given(mileageApiService.deductMileage(memberId, -50L))
                .willThrow(new BasicException(ErrorCode.INVALID_INPUT_VALUE));

        // when & then
        mockMvc.perform(post("/api/v1/mileage/deduct")
                        .contentType(APPLICATION_JSON)
                        .content("{\"amount\":-50}"))
                .andDo(print())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_INPUT_VALUE"))
                .andExpect(jsonPath("$.message").value("잘못된 입력값입니다."));
    }

    private void setAuthUser(Long memberId) {
        AuthUser authUser = AuthUser.of(memberId, false, false);
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}
