package com.groo.domain.event.repository;

import com.groo.domain.event.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByMemberMemberIdAndEventDateBetweenOrderByEventDateAscEventIdAsc(
            Long memberId,
            LocalDate startDate,
            LocalDate endDate
    );
}
