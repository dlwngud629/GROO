package com.groo.domain.chat.service;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ChatSessionStat {

    private final int hour;
    private final long sessionCount;
}
