package com.groo.batch.job.dailyreport.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Builder
public class DailyReportInput {

    private Long memberId;
    private String memberNickname;
    private Integer memberAge;
    private String memberRegion;
    private boolean parent;
    private LocalDate reportDate;

    @Builder.Default
    private List<ChatRecord> memberChats = new ArrayList<>();

    @Builder.Default
    private List<String> memberEvents = new ArrayList<>();

    @Builder.Default
    private List<ChildChatBundle> childChats = new ArrayList<>();

    @Builder.Default
    private List<PopularPostBundle> popularPosts = new ArrayList<>();

    private PolicyBundle policy;

    @Getter
    @Builder
    public static class ChatRecord {
        private String aiQuestionText;
        private String userAnswerText;
    }

    @Getter
    @Builder
    public static class ChildChatBundle {
        private Long childId;
        private String childNickname;
        @Builder.Default
        private List<ChatRecord> chats = new ArrayList<>();
    }

    @Getter
    @Builder
    public static class PopularPostBundle {
        private Long postId;
        private String title;
        private String content;
        @Builder.Default
        private List<String> comments = new ArrayList<>();
    }

    @Getter
    @Builder
    public static class PolicyBundle {
        private String title;
        private String content;
        private String region;
        private Integer minAge;
        private Integer maxAge;
        private LocalDate startDate;
        private LocalDate endDate;
        private String detailUrl;
    }
}
