package com.groo.api.domain.event.controller;

import com.groo.api.domain.event.dto.EventCreateRequest;
import com.groo.api.domain.event.dto.EventCreateResponse;
import com.groo.api.domain.event.dto.EventListResponse;
import com.groo.api.domain.event.dto.EventUpdateRequest;
import com.groo.api.domain.event.service.EventApiService;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class EventController {

    private final EventApiService eventApiService;

    /**
     * Create event
     * [POST] /api/v1/members/{memberId}/events
     */
    @PostMapping("/members/{memberId}/events")
    public ResponseEntity<ApiResult<EventCreateResponse>> createEvent(
            @PathVariable Long memberId,
            @RequestBody EventCreateRequest request) {
        EventCreateResponse response = eventApiService.createEvent(memberId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * Get event list
     * [GET] /api/v1/members/{memberId}/events
     */
    @GetMapping("/members/{memberId}/events")
    public ResponseEntity<ApiResult<EventListResponse>> getEvents(
            @PathVariable Long memberId,
            @RequestParam String month) {
        EventListResponse response = eventApiService.getEvents(memberId, month);
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * Update event
     * [PATCH] /api/v1/events/{eventId}
     */
    @PatchMapping("/events/{eventId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> updateEvent(
            @PathVariable Long eventId,
            @RequestBody EventUpdateRequest request) {
        eventApiService.updateEvent(eventId, request);
        return ResponseEntity.ok(ApiResult.success(Map.of()));
    }

    /**
     * Delete event
     * [DELETE] /api/v1/events/{eventId}
     */
    @DeleteMapping("/events/{eventId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> deleteEvent(@PathVariable Long eventId) {
        eventApiService.deleteEvent(eventId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResult.success(Map.of()));
    }
}
