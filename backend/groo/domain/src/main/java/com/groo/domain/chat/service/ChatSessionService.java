package com.groo.domain.chat.service;

import com.groo.domain.chat.repository.ChatSessionRepository;
import com.groo.domain.chat.repository.ChatSessionStatProjection;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatSessionService {

    private final ChatSessionRepository chatSessionRepository;

    @Transactional(readOnly = true)
    public List<ChatSessionStat> getSessionStats(LocalDate date) {
        List<ChatSessionStatProjection> stats = chatSessionRepository.findActiveSessionStatsByDate(date);

        return stats.stream()
                .map(stat -> new ChatSessionStat(Integer.parseInt(stat.getHour()), stat.getActiveSessions()))
                .toList();
    }
}
