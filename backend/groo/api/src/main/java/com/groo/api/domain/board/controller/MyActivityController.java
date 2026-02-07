package com.groo.api.domain.board.controller;

import com.groo.api.domain.board.dto.MyCommentListResponse;
import com.groo.api.domain.board.dto.MyPostListResponse;
import com.groo.api.domain.board.service.MyActivityApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.common.response.ApiResult;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/members/me")
@RequiredArgsConstructor
public class MyActivityController {

    private final MyActivityApiService myActivityApiService;

    @GetMapping("/posts")
    public ResponseEntity<ApiResult<MyPostListResponse>> getMyPosts(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestParam(required = false) Long boardId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long cursor,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false, defaultValue = "latest") String sort
    ) {
        Long memberId = requireMemberId(authUser);
        MyPostListResponse response = myActivityApiService.getMyPosts(
                memberId,
                boardId,
                keyword,
                cursor,
                size,
                sort
        );
        return ResponseEntity.ok(ApiResult.success(response));
    }

    @GetMapping("/comments")
    public ResponseEntity<ApiResult<MyCommentListResponse>> getMyComments(
            @AuthenticationPrincipal AuthUser authUser,
            @RequestParam(required = false) Long boardId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long cursor,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false, defaultValue = "latest") String sort
    ) {
        Long memberId = requireMemberId(authUser);
        MyCommentListResponse response = myActivityApiService.getMyComments(
                memberId,
                boardId,
                keyword,
                cursor,
                size,
                sort
        );
        return ResponseEntity.ok(ApiResult.success(response));
    }

    private Long requireMemberId(AuthUser authUser) {
        if (authUser == null || authUser.getMemberId() == null) {
            throw new BasicException(ErrorCode.UNAUTHORIZED_ACCESS);
        }
        return authUser.getMemberId();
    }
}
