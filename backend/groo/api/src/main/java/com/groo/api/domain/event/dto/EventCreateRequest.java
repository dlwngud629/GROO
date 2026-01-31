package com.groo.api.domain.event.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class EventCreateRequest {

    private String eventDate;
    private String eventText;
}
