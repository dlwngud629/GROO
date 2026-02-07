package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.CommentCreateRequest;
import com.groo.api.domain.board.dto.CommentCreateResponse;
import com.groo.api.domain.board.dto.CommentListResponse;
import com.groo.api.domain.board.dto.CommentListResponse.CommentItem;
import com.groo.api.domain.board.dto.CommentUpdateRequest;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.PostComment;
import com.groo.domain.board.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentApiService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final CommentService commentService;

    @Transactional(readOnly = true)
    public CommentListResponse getComments(Long postId) {
        List<PostComment> comments = commentService.getComments(postId);
        List<CommentItem> items = comments.stream()
                .map(comment -> new CommentItem(
                        comment.getPostCommentId(),
                        comment.getMember().getMemberId(),
                        comment.getMember().getNickname(),
                        comment.getCommentContent(),
                        formatDateTime(comment.getCreatedAt())
                ))
                .toList();

        return new CommentListResponse(postId, items);
    }

    @Transactional
    public CommentCreateResponse createComment(Long postId, Long memberId, CommentCreateRequest request) {
        validateRequiredString(request.getCommentContent());

        PostComment comment = commentService.createComment(postId, memberId, request.getCommentContent());
        return new CommentCreateResponse(comment.getPostCommentId());
    }

    @Transactional
    public void updateComment(Long postId, Long postCommentId, CommentUpdateRequest request) {
        validateRequiredString(request.getCommentContent());
        commentService.updateComment(postId, postCommentId, request.getCommentContent());
    }

    @Transactional
    public void deleteComment(Long postId, Long postCommentId) {
        commentService.deleteComment(postId, postCommentId);
    }

    private String formatDateTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.format(DATE_TIME_FORMATTER);
    }

    private void validateRequiredString(String value) {
        if (value == null || value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }
}
