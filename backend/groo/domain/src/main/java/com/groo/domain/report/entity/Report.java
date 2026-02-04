package com.groo.domain.report.entity;

import com.groo.domain.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "report")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_id")
    private Long reportId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Lob
    @Column(name = "report_content")
    private String reportContent;

    @Column(name = "report_date", columnDefinition = "DATE")
    private LocalDate reportDate;

    @Column(name = "emotion_score")
    private Integer emotionScore;

    @Lob
    @Column(name = "top_post")
    private String topPost;

    @Lob
    @Column(name = "event")
    private String event;

    @Lob
    @Column(name = "subsidy")
    private String subsidy;

    @Column(name = "subsidy_url", length = 2000)
    private String subsidyUrl;

    @Lob
    @Column(name = "summary")
    private String summary;

    @Builder
    private Report(Member member,
                   String reportContent,
                   LocalDate reportDate,
                   Integer emotionScore,
                   String topPost,
                   String event,
                   String subsidy,
                   String subsidyUrl,
                   String summary) {
        this.member = member;
        this.reportContent = reportContent;
        this.reportDate = reportDate;
        this.emotionScore = emotionScore;
        this.topPost = topPost;
        this.event = event;
        this.subsidy = subsidy;
        this.subsidyUrl = subsidyUrl;
        this.summary = summary;
    }

    public void update(String reportContent,
                       Integer emotionScore,
                       String topPost,
                       String event,
                       String subsidy,
                       String subsidyUrl,
                       String summary) {
        this.reportContent = reportContent;
        this.emotionScore = emotionScore;
        this.topPost = topPost;
        this.event = event;
        this.subsidy = subsidy;
        this.subsidyUrl = subsidyUrl;
        this.summary = summary;
    }
}
