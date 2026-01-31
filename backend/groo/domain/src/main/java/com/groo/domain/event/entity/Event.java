package com.groo.domain.event.entity;

import com.groo.domain.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "event")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long eventId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(name = "event_date", nullable = false, columnDefinition = "DATE")
    private LocalDate eventDate;

    @Column(name = "event_text", nullable = false, length = 500)
    private String eventText;

    @Builder
    private Event(Member member, LocalDate eventDate, String eventText) {
        this.member = member;
        this.eventDate = eventDate;
        this.eventText = eventText;
    }

    public void update(LocalDate eventDate, String eventText) {
        if (eventDate != null) {
            this.eventDate = eventDate;
        }
        if (eventText != null) {
            this.eventText = eventText;
        }
    }
}
