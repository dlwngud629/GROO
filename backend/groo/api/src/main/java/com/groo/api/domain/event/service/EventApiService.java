package com.groo.api.domain.event.service;

import com.groo.api.domain.event.dto.EventCreateRequest;
import com.groo.api.domain.event.dto.EventCreateResponse;
import com.groo.api.domain.event.dto.EventListResponse;
import com.groo.api.domain.event.dto.EventListResponse.EventItem;
import com.groo.api.domain.event.dto.EventUpdateRequest;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.event.entity.Event;
import com.groo.domain.event.service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventApiService {

    private final EventService eventService;

    @Transactional
    public EventCreateResponse createEvent(Long memberId, EventCreateRequest request) {
        LocalDate eventDate = parseRequiredDate(request.getEventDate());
        String eventText = validateRequiredString(request.getEventText());

        Event event = eventService.createEvent(memberId, eventDate, eventText);
        return new EventCreateResponse(event.getEventId());
    }

    @Transactional(readOnly = true)
    public EventListResponse getEvents(Long memberId, String month) {
        YearMonth yearMonth = parseRequiredMonth(month);
        List<Event> events = eventService.getEvents(memberId, yearMonth);

        List<EventItem> items = events.stream()
                .map(event -> new EventItem(
                        event.getEventId(),
                        event.getMember().getMemberId(),
                        event.getEventDate().toString(),
                        event.getEventText()
                ))
                .toList();

        return new EventListResponse(items);
    }

    @Transactional
    public void updateEvent(Long eventId, EventUpdateRequest request) {
        LocalDate eventDate = parseOptionalDate(request.getEventDate());
        String eventText = validateOptionalString(request.getEventText());

        if (eventDate == null && eventText == null) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }

        eventService.updateEvent(eventId, eventDate, eventText);
    }

    @Transactional
    public void deleteEvent(Long eventId) {
        eventService.deleteEvent(eventId);
    }

    private LocalDate parseRequiredDate(String value) {
        if (value == null || value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        return parseDate(value);
    }

    private LocalDate parseOptionalDate(String value) {
        if (value == null) {
            return null;
        }
        if (value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        return parseDate(value);
    }

    private LocalDate parseDate(String value) {
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private YearMonth parseRequiredMonth(String value) {
        if (value == null || value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        try {
            return YearMonth.parse(value);
        } catch (DateTimeParseException e) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private String validateRequiredString(String value) {
        if (value == null || value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        return value;
    }

    private String validateOptionalString(String value) {
        if (value != null && value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        return value;
    }
}
