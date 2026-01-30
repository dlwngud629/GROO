package com.groo.api.domain.board.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RecommendationStatusResponse {

    private final boolean recommended;
}
