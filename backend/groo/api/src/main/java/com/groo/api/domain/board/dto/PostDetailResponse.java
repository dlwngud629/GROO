package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PostDetailResponse {

    private final Long postId;
    private final Long boardId;
    private final String title;
    private final Long memberId;
    private final String nickname;
    private final String createdAt;
    private final Long recommendationCount;
    private final String content;
    private final String lastEditedAt;
}
