package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class MyPostListResponse {

    private final List<MyPostItem> items;
    private final Long nextCursor;

    @Getter
    @AllArgsConstructor
    public static class MyPostItem {
        private final Long postId;
        private final Long boardId;
        private final String boardName;
        private final String title;
        private final String content;
        private final String createdAt;
        private final Long recommendationCount;
    }
}
