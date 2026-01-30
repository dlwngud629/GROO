package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.CommentCreateRequest;
import com.groo.api.domain.board.dto.CommentCreateResponse;
import com.groo.api.domain.board.dto.CommentListResponse;
import com.groo.api.domain.board.dto.CommentUpdateRequest;
import com.groo.api.domain.board.service.CommentApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/posts/{postId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentApiService commentApiService;

    /**
     * 댓글 목록 조회
     * [GET] /api/v1/posts/{postId}/comments
     */
    @GetMapping
    public ResponseEntity<ApiResult<CommentListResponse>> getComments(@PathVariable Long postId) {
        CommentListResponse response = commentApiService.getComments(postId);
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 댓글 작성
     * [POST] /api/v1/posts/{postId}/comments
     */
    @PostMapping
    public ResponseEntity<ApiResult<CommentCreateResponse>> createComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody CommentCreateRequest request) {
        CommentCreateResponse response = commentApiService.createComment(postId, authUser.getMemberId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * 댓글 수정
     * [PATCH] /api/v1/posts/{postId}/comments/{postCommentId}
     */
    @PatchMapping("/{postCommentId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> updateComment(
            @PathVariable Long postId,
            @PathVariable Long postCommentId,
            @RequestBody CommentUpdateRequest request) {
        commentApiService.updateComment(postId, postCommentId, request);
        return ResponseEntity.ok(ApiResult.success(Map.of()));
    }

    /**
     * 댓글 삭제
     * [DELETE] /api/v1/posts/{postId}/comments/{postCommentId}
     */
    @DeleteMapping("/{postCommentId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> deleteComment(
            @PathVariable Long postId,
            @PathVariable Long postCommentId) {
        commentApiService.deleteComment(postId, postCommentId);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResult.success(Map.of()));
    }
}
