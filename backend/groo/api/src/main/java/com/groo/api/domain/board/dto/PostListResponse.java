package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class PostListResponse {

    private final List<PostListItem> items;
    private final Long nextCursor;

    @Getter
    @AllArgsConstructor
    public static class PostListItem {

        private final Long postId;
        private final Long boardId;
        private final String title;
        private final Long memberId;
        private final String nickname;
        private final String createdAt;
        private final Long recommendationCount;
        private final boolean recommended;
    }
}
