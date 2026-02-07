package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class MyCommentListResponse {

    private final List<MyCommentItem> items;
    private final Long nextCursor;

    @Getter
    @AllArgsConstructor
    public static class MyCommentItem {
        private final Long postCommentId;
        private final Long postId;
        private final Long boardId;
        private final String boardName;
        private final String title;
        private final String commentContent;
        private final String createdAt;
    }
}
