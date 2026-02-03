package com.groo.api.domain.child.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.api.domain.child.dto.ChildUpdateRequest;
import com.groo.api.domain.child.dto.ChildResponse;
import com.groo.api.domain.child.dto.ChildDetailResponse;
import com.groo.api.domain.child.service.ChildApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ChildController.class)
@AutoConfigureMockMvc(addFilters = false)
class ChildControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ChildApiService childApiService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("아이 등록 성공")
    void createChild_Success() throws Exception {
        // given
        Long parentId = 1L;
        AuthUser authUser = AuthUser.of(parentId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        ChildCreateRequest request = ChildCreateRequest.builder()
                .nickname("그루아이")
                .birthDate(LocalDate.of(2020, 1, 1))
                .gender("F")
                .profileImageUrl("http://example.com/avatar.jpg")
                .build();

        given(childApiService.createChild(eq(parentId), any(ChildCreateRequest.class))).willReturn(10L);

        // when & then
        mockMvc.perform(post("/api/v1/children")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.childId").value(10L));
    }

    @Test
    @DisplayName("아이 목록 조회 성공")
    void getChildren_Success() throws Exception {
        // given
        Long parentId = 1L;
        AuthUser authUser = AuthUser.of(parentId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        List<ChildResponse> response = List.of(
                ChildResponse.builder().childId(10L).nickname("아이1").age(5).build(),
                ChildResponse.builder().childId(11L).nickname("아이2").age(3).build()
        );

        given(childApiService.getChildren(parentId)).willReturn(response);

        // when & then
        mockMvc.perform(get("/api/v1/children"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].nickname").value("아이1"));
    }

    @Test
    @DisplayName("아이 상세 조회 성공")
    void getChildDetail_Success() throws Exception {
        // given
        Long parentId = 1L;
        Long childId = 10L;
        AuthUser authUser = AuthUser.of(parentId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        ChildDetailResponse response = ChildDetailResponse.builder()
                .childId(childId)
                .nickname("그루아이")
                .age(5)
                .build();

        given(childApiService.getChildDetail(parentId, childId)).willReturn(response);

        // when & then
        mockMvc.perform(get("/api/v1/children/{childId}", childId))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.nickname").value("그루아이"));
    }

    @Test
    @DisplayName("아이 정보 수정 성공")
    void updateChild_Success() throws Exception {
        // given
        Long parentId = 1L;
        Long childId = 10L;
        AuthUser authUser = AuthUser.of(parentId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        ChildUpdateRequest request = ChildUpdateRequest.builder()
                .nickname("수정된닉네임")
                .build();

        // when & then
        mockMvc.perform(patch("/api/v1/children/{childId}", childId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));
    }

    @Test
    @DisplayName("아이 삭제 성공")
    void deleteChild_Success() throws Exception {
        // given
        Long parentId = 1L;
        Long childId = 10L;
        AuthUser authUser = AuthUser.of(parentId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // when & then
        mockMvc.perform(delete("/api/v1/children/{childId}", childId))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));
    }
}