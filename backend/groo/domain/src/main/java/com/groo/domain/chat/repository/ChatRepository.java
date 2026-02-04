package com.groo.domain.chat.repository;

import com.groo.domain.chat.entity.Chat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ChatRepository extends JpaRepository<Chat, Long> {

    List<Chat> findByMemberMemberIdAndStartedAtBetweenOrderByChatOrderAscChatIdAsc(
            Long memberId,
            LocalDateTime start,
            LocalDateTime end
    );

    @Query("select distinct c.member.memberId from Chat c where c.startedAt >= :start and c.startedAt < :end")
    List<Long> findDistinctMemberIdsByStartedAtBetween(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );
}
