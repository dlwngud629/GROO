package com.groo.domain.chat.repository;

import com.groo.domain.chat.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.time.LocalDate;

public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {

    List<ChatSession> findByStartedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query(value = """
            WITH hours AS (
              SELECT trunc(:date) + (level-1)/24 AS h_start,
                     trunc(:date) + level/24     AS h_end
              FROM dual
              CONNECT BY level <= 24
            )
            SELECT to_char(h.h_start, 'HH24') AS hour,
                   count(s.chat_session_id) AS active_sessions
            FROM hours h
            LEFT JOIN chat_session s
              ON s.started_at < h.h_end
             AND s.ended_at   > h.h_start
            GROUP BY to_char(h.h_start, 'HH24')
            ORDER BY hour
            """, nativeQuery = true)
    List<ChatSessionStatProjection> findActiveSessionStatsByDate(@Param("date") LocalDate date);
}
