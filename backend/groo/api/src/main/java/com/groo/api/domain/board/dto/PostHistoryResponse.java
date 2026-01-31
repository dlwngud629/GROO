package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class PostHistoryResponse {

    private final Long postId;
    private final List<PostHistoryItem> items;

    @Getter
    @AllArgsConstructor
    public static class PostHistoryItem {

        private final Long postHistoryId;
        private final String title;
        private final String content;
        private final String createdAt;
    }
}
