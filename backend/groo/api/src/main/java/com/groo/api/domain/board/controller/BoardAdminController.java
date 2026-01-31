package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.BoardCreateRequest;
import com.groo.api.domain.board.dto.BoardCreateResponse;
import com.groo.api.domain.board.dto.BoardUpdateRequest;
import com.groo.api.domain.board.service.BoardApiService;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/boards")
@RequiredArgsConstructor
public class BoardAdminController {

    private final BoardApiService boardApiService;

    /**
     * 게시판 등록
     * [POST] /api/v1/admin/boards
     */
    @PostMapping
    public ResponseEntity<ApiResult<BoardCreateResponse>> createBoard(@RequestBody BoardCreateRequest request) {
        BoardCreateResponse response = boardApiService.createBoard(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * 게시판 수정
     * [PATCH] /api/v1/admin/boards/{boardId}
     */
    @PatchMapping("/{boardId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> updateBoard(
            @PathVariable Long boardId,
            @RequestBody BoardUpdateRequest request) {
        boardApiService.updateBoard(boardId, request);
        return ResponseEntity.ok(ApiResult.success(Map.of()));
    }

    /**
     * 게시판 삭제
     * [DELETE] /api/v1/admin/boards/{boardId}
     */
    @DeleteMapping("/{boardId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> deleteBoard(@PathVariable Long boardId) {
        boardApiService.deleteBoard(boardId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResult.success(Map.of()));
    }
}
