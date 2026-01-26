package com.groo.domain.policy.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "policy")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class Policy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "policy_id")
    private Long policyId;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Lob
    @Column(name = "content", nullable = false)
    private String content;

    @Column(name = "category", length = 100)
    private String category;

    @Column(name = "region", length = 50)
    private String region;

    @Column(name = "min_age")
    private Integer minAge;

    @Column(name = "max_age")
    private Integer maxAge;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "crawled_url", nullable = false, length = 2000)
    private String crawledUrl;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // 비즈니스 로직 메서드 (예시)
    public void update(String title, String content, String category, String region,
            Integer minAge, Integer maxAge, LocalDate startDate, LocalDate endDate,
            String crawledUrl) {
        this.title = title;
        this.content = content;
        this.category = category;
        this.region = region;
        this.minAge = minAge;
        this.maxAge = maxAge;
        this.startDate = startDate;
        this.endDate = endDate;
        this.crawledUrl = crawledUrl;
    }
}
