package com.groo.domain.event.repository;

import com.groo.domain.event.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByMemberMemberIdAndEventDateBetweenOrderByEventDateAscEventIdAsc(
            Long memberId,
            LocalDate startDate,
            LocalDate endDate
    );

    @Query("select distinct e.member.memberId from Event e where e.eventDate between :startDate and :endDate")
    List<Long> findDistinctMemberIdsByEventDateBetween(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
