package com.groo.api.domain.event.controller;

import com.groo.api.domain.event.dto.EventCreateRequest;
import com.groo.api.domain.event.dto.EventCreateResponse;
import com.groo.api.domain.event.dto.EventListResponse;
import com.groo.api.domain.event.dto.EventListResponse.EventItem;
import com.groo.api.domain.event.dto.EventUpdateRequest;
import com.groo.api.domain.event.service.EventApiService;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willDoNothing;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EventController.class)
@AutoConfigureMockMvc(addFilters = false)
class EventControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EventApiService eventApiService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("Create event success")
    void createEvent_Success() throws Exception {
        given(eventApiService.createEvent(eq(1L), any(EventCreateRequest.class)))
                .willReturn(new EventCreateResponse(101L));

        mockMvc.perform(post("/api/v1/members/1/events")
                        .contentType(APPLICATION_JSON)
                        .content("{\"eventDate\":\"2026-12-25\",\"eventText\":\"Vaccination\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.eventId").value(101));
    }

    @Test
    @DisplayName("Get event list success")
    void getEvents_Success() throws Exception {
        List<EventItem> items = List.of(new EventItem(101L, 1L, "2026-12-25", "Vaccination"));
        given(eventApiService.getEvents(1L, "2026-12"))
                .willReturn(new EventListResponse(items));

        mockMvc.perform(get("/api/v1/members/1/events")
                        .param("month", "2026-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.items[0].eventId").value(101))
                .andExpect(jsonPath("$.data.items[0].memberId").value(1));
    }

    @Test
    @DisplayName("Update event success")
    void updateEvent_Success() throws Exception {
        willDoNothing().given(eventApiService).updateEvent(eq(101L), any(EventUpdateRequest.class));

        mockMvc.perform(patch("/api/v1/events/101")
                        .contentType(APPLICATION_JSON)
                        .content("{\"eventText\":\"Updated\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));
    }

    @Test
    @DisplayName("Delete event success")
    void deleteEvent_Success() throws Exception {
        willDoNothing().given(eventApiService).deleteEvent(101L);

        mockMvc.perform(delete("/api/v1/events/101"))
                .andExpect(status().isNoContent());
    }
}
