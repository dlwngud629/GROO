package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class SessionStatsResponse {

    private final String date;
    private final String interval;
    private final List<SessionStatItem> items;

    @Getter
    @AllArgsConstructor
    public static class SessionStatItem {

        private final int hour;
        private final long sessionCount;
    }
}
