package com.groo.domain.event.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.event.entity.Event;
import com.groo.domain.event.repository.EventRepository;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final MemberService memberService;

    @Transactional
    public Event createEvent(Long memberId, LocalDate eventDate, String eventText) {
        Member member = memberService.findMember(memberId);
        Event event = Event.builder()
                .member(member)
                .eventDate(eventDate)
                .eventText(eventText)
                .build();
        return eventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public List<Event> getEvents(Long memberId, YearMonth month) {
        memberService.findMember(memberId);
        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.atEndOfMonth();
        return eventRepository.findByMemberMemberIdAndEventDateBetweenOrderByEventDateAscEventIdAsc(
                memberId,
                startDate,
                endDate
        );
    }

    @Transactional
    public void updateEvent(Long eventId, LocalDate eventDate, String eventText) {
        Event event = getEvent(eventId);
        event.update(eventDate, eventText);
    }

    @Transactional
    public void deleteEvent(Long eventId) {
        Event event = getEvent(eventId);
        eventRepository.delete(event);
    }

    private Event getEvent(Long eventId) {
        return eventRepository.findById(eventId)
                .orElseThrow(() -> new BasicException(ErrorCode.EVENT_NOT_FOUND));
    }
}
