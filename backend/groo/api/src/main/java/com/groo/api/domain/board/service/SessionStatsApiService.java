package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.SessionStatsResponse;
import com.groo.api.domain.board.dto.SessionStatsResponse.SessionStatItem;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.chat.service.ChatSessionService;
import com.groo.domain.chat.service.ChatSessionStat;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SessionStatsApiService {

    private final ChatSessionService chatSessionService;

    @Transactional(readOnly = true)
    public SessionStatsResponse getSessionStats(String date) {
        LocalDate parsedDate = parseDate(date);
        List<ChatSessionStat> stats = chatSessionService.getSessionStats(parsedDate);

        List<SessionStatItem> items = stats.stream()
                .map(stat -> new SessionStatItem(stat.getHour(), stat.getSessionCount()))
                .toList();

        return new SessionStatsResponse(parsedDate.toString(), "hour", items);
    }

    private LocalDate parseDate(String date) {
        if (date == null || date.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        try {
            return LocalDate.parse(date);
        } catch (DateTimeParseException e) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }
}
