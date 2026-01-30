package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.BoardListResponse;
import com.groo.api.domain.board.service.BoardApiService;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/boards")
@RequiredArgsConstructor
public class BoardController {

    private final BoardApiService boardApiService;

    /**
     * 게시판 목록 조회
     * [GET] /api/v1/boards
     */
    @GetMapping
    public ResponseEntity<ApiResult<BoardListResponse>> getBoards() {
        BoardListResponse response = boardApiService.getBoards();
        return ResponseEntity.ok(ApiResult.success(response));
    }
}
