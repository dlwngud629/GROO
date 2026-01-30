package com.groo.api.domain.board.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class BoardCreateRequest {

    private String boardName;
    private Integer sortOrder;
    private String useYn;
}
