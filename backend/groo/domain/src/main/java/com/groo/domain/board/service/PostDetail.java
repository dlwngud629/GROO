package com.groo.domain.board.service;

import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostHistory;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PostDetail {

    private final Post post;
    private final PostHistory latestHistory;
}
