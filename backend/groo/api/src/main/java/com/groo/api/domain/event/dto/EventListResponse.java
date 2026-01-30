package com.groo.api.domain.event.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class EventListResponse {

    private final List<EventItem> items;

    @Getter
    @AllArgsConstructor
    public static class EventItem {

        private final Long eventId;
        private final Long memberId;
        private final String eventDate;
        private final String eventText;
    }
}
