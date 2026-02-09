package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.PostCreateRequest;
import com.groo.api.domain.board.dto.PostCreateResponse;
import com.groo.api.domain.board.dto.PostDetailResponse;
import com.groo.api.domain.board.dto.PostHistoryResponse;
import com.groo.api.domain.board.dto.PostListResponse;
import com.groo.api.domain.board.dto.PostUpdateRequest;
import com.groo.api.domain.board.dto.PostUpdateResponse;
import com.groo.api.domain.board.service.PostApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class PostController {

    private final PostApiService postApiService;

    /**
     * 게시글 목록 조회
     * [GET] /api/v1/boards/{boardId}/posts
     */
    @GetMapping("/boards/{boardId}/posts")
    public ResponseEntity<ApiResult<PostListResponse>> getPosts(
            @PathVariable Long boardId,
            @RequestParam(required = false) Long cursor,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String scope,
            @AuthenticationPrincipal AuthUser authUser) {
        Long currentMemberId = authUser != null ? authUser.getMemberId() : null;
        PostListResponse response = postApiService.getPosts(
                boardId,
                cursor,
                size,
                keyword,
                scope,
                currentMemberId
        );
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 게시글 작성
     * [POST] /api/v1/boards/{boardId}/posts
     */
    @PostMapping("/boards/{boardId}/posts")
    public ResponseEntity<ApiResult<PostCreateResponse>> createPost(
            @PathVariable Long boardId,
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody PostCreateRequest request) {
        PostCreateResponse response = postApiService.createPost(boardId, authUser.getMemberId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * 게시글 상세 조회
     * [GET] /api/v1/posts/{postId}
     */
    @GetMapping("/posts/{postId}")
    public ResponseEntity<ApiResult<PostDetailResponse>> getPostDetail(@PathVariable Long postId) {
        PostDetailResponse response = postApiService.getPostDetail(postId);
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 게시글 이력 조회
     * [GET] /api/v1/posts/{postId}/histories
     */
    @GetMapping("/posts/{postId}/histories")
    public ResponseEntity<ApiResult<PostHistoryResponse>> getPostHistories(@PathVariable Long postId) {
        PostHistoryResponse response = postApiService.getPostHistories(postId);
        return ResponseEntity.ok(ApiResult.success(response));
    }

    /**
     * 게시글 수정
     * [POST] /api/v1/posts/{postId}/histories
     */
    @PostMapping("/posts/{postId}/histories")
    public ResponseEntity<ApiResult<PostUpdateResponse>> updatePost(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser,
            @RequestBody PostUpdateRequest request) {
        PostUpdateResponse response = postApiService.updatePost(postId, authUser.getMemberId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResult.success(response));
    }

    /**
     * 게시글 삭제
     * [DELETE] /api/v1/posts/{postId}
     */
    @DeleteMapping("/posts/{postId}")
    public ResponseEntity<ApiResult<Map<String, Object>>> deletePost(
            @PathVariable Long postId,
            @AuthenticationPrincipal AuthUser authUser) {
        postApiService.deletePost(postId, authUser.getMemberId());
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResult.success(Map.of()));
    }
}
