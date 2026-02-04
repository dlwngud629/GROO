package com.groo.domain.policy.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.groo.domain.common.enums.Region;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 정책(Policy) 엔티티
 * Open API를 통해 수집된 정책 정보를 저장합니다.
 */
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

    // [Open API Key] 사회보장정보원 서비스ID (예: WLF0000...)
    // - 데이터 동기화 시 중복 확인을 위한 고유 키로 사용됨
    // - 불변(Immutable) 값이어야 함
    @Column(name = "external_id", nullable = false, unique = true, length = 50)
    private String externalId;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Lob
    @Column(name = "content", nullable = false)
    private String content;

    @Column(name = "category", length = 100)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(name = "region", length = 20)
    private Region region;

    // 나이 필터링용: n세까지면 maxAge=n, 제약 없으면 0, 미기재시 확인 요망 표시
    @Column(name = "min_age")
    private Integer minAge;

    @Column(name = "max_age")
    private Integer maxAge;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    // [Open API] 정책 상세 URL
    @Column(name = "detail_url", nullable = false, length = 2000)
    private String detailUrl;

    // 정책 공개 여부 (Y: 공개, N: 숨김) - Soft Delete
    @Column(name = "visible_yn", nullable = false, length = 1)
    private String visibleYn;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Builder
    private Policy(String externalId, String title, String content, String category,
            Region region, Integer minAge, Integer maxAge,
            LocalDate startDate, LocalDate endDate, String detailUrl, String visibleYn) {
        this.externalId = externalId;
        this.title = title;
        this.content = content;
        this.category = category;
        this.region = region;
        this.minAge = minAge;
        this.maxAge = maxAge;
        this.startDate = startDate;
        this.endDate = endDate;
        this.detailUrl = detailUrl;
        this.visibleYn = visibleYn != null ? visibleYn : "Y";
    }

    public void updateVisibility(boolean isVisible) {
        this.visibleYn = isVisible ? "Y" : "N";
    }

    /**
     * Open API 동기화 시 기존 정책 데이터 업데이트
     * external_id는 불변이므로 업데이트하지 않음
     */
    public void updateFromApi(String title, String content, String category,
            Region region, Integer minAge, Integer maxAge,
            LocalDate startDate, LocalDate endDate, String detailUrl) {
        this.title = title;
        this.content = content;
        this.category = category;
        this.region = region;
        this.minAge = minAge;
        this.maxAge = maxAge;
        this.startDate = startDate;
        this.endDate = endDate;
        this.detailUrl = detailUrl;
    }
}
