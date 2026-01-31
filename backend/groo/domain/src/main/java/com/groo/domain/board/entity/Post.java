package com.groo.domain.board.entity;

import com.groo.domain.member.entity.Member;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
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
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "post")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "post_id")
    private Long postId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    private Board board;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "DATE")
    private LocalDateTime createdAt;

    @Column(name = "recommendation_count", nullable = false)
    private Long recommendationCount;

    @Column(name = "deleted_yn", nullable = false, columnDefinition = "CHAR(1)")
    private String deletedYn;

    @Builder
    private Post(Board board, Member member, String title) {
        this.board = board;
        this.member = member;
        this.title = title;
        this.recommendationCount = 0L;
        this.deletedYn = "N";
    }

    public void updateTitle(String title) {
        this.title = title;
    }

    public void markDeleted() {
        this.deletedYn = "Y";
    }

    public void incrementRecommendationCount() {
        this.recommendationCount = (this.recommendationCount == null ? 0L : this.recommendationCount) + 1;
    }

    public void decrementRecommendationCount() {
        if (this.recommendationCount != null && this.recommendationCount > 0) {
            this.recommendationCount = this.recommendationCount - 1;
        }
    }
}
