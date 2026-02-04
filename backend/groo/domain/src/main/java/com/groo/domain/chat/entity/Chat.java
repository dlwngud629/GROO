package com.groo.domain.chat.entity;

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

import java.time.LocalDateTime;

@Entity
@Table(name = "chat")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Chat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "chat_id")
    private Long chatId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_session_id", nullable = false)
    private ChatSession chatSession;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(name = "ai_question_text", length = 500)
    private String aiQuestionText;

    @Lob
    @Column(name = "user_answer_text")
    private String userAnswerText;

    @Column(name = "user_answer_voice_url", length = 2000)
    private String userAnswerVoiceUrl;

    @Column(name = "chat_order", nullable = false)
    private Integer chatOrder;

    @Column(name = "started_at", nullable = false, columnDefinition = "DATE")
    private LocalDateTime startedAt;

    @Builder
    private Chat(ChatSession chatSession,
                 Member member,
                 String aiQuestionText,
                 String userAnswerText,
                 String userAnswerVoiceUrl,
                 Integer chatOrder,
                 LocalDateTime startedAt) {
        this.chatSession = chatSession;
        this.member = member;
        this.aiQuestionText = aiQuestionText;
        this.userAnswerText = userAnswerText;
        this.userAnswerVoiceUrl = userAnswerVoiceUrl;
        this.chatOrder = chatOrder;
        this.startedAt = startedAt;
    }
}
