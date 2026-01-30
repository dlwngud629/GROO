package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class BoardListResponse {

    private final List<BoardItem> items;

    @Getter
    @AllArgsConstructor
    public static class BoardItem {

        private final Long boardId;
        private final String boardName;
    }
}
