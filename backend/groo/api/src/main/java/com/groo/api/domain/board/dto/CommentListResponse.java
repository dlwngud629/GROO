package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class CommentListResponse {

    private final Long postId;
    private final List<CommentItem> items;

    @Getter
    @AllArgsConstructor
    public static class CommentItem {

        private final Long postCommentId;
        private final Long memberId;
        private final String nickname;
        private final String commentContent;
        private final String createdAt;
    }
}
