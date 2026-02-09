package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.MyCommentListResponse;
import com.groo.api.domain.board.dto.MyCommentListResponse.MyCommentItem;
import com.groo.api.domain.board.dto.MyPostListResponse;
import com.groo.api.domain.board.dto.MyPostListResponse.MyPostItem;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostComment;
import com.groo.domain.board.service.CommentService;
import com.groo.domain.board.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class MyActivityApiService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final PostService postService;
    private final CommentService commentService;

    @Transactional(readOnly = true)
    public MyPostListResponse getMyPosts(
            Long memberId,
            Long boardId,
            String keyword,
            Long cursor,
            Integer size,
            String sort
    ) {
        int requestSize = validatePageSize(size);
        validateCursor(cursor);
        boolean oldest = parseSort(sort) == ActivitySortOrder.OLDEST;

        List<Post> fetchedPosts = postService.getMyPosts(
                memberId,
                boardId,
                cursor,
                requestSize + 1,
                keyword,
                oldest
        );
        boolean hasNext = fetchedPosts.size() > requestSize;

        List<Post> posts = hasNext
                ? fetchedPosts.subList(0, requestSize)
                : fetchedPosts;

        List<MyPostItem> items = posts.stream()
                .map(post -> new MyPostItem(
                        post.getPostId(),
                        post.getBoard().getBoardId(),
                        post.getBoard().getBoardName(),
                        post.getTitle(),
                        null, // 본문은 상세 조회에서 가져오도록 목록에서는 제외
                        formatDateTime(post.getCreatedAt()),
                        post.getRecommendationCount()
                ))
                .toList();

        Long nextCursor = hasNext && !posts.isEmpty()
                ? posts.get(posts.size() - 1).getPostId()
                : null;

        return new MyPostListResponse(items, nextCursor);
    }

    @Transactional(readOnly = true)
    public MyCommentListResponse getMyComments(
            Long memberId,
            Long boardId,
            String keyword,
            Long cursor,
            Integer size,
            String sort
    ) {
        int requestSize = validatePageSize(size);
        validateCursor(cursor);
        boolean oldest = parseSort(sort) == ActivitySortOrder.OLDEST;

        List<PostComment> fetchedComments = commentService.getMyComments(
                memberId,
                boardId,
                cursor,
                requestSize + 1,
                keyword,
                oldest
        );
        boolean hasNext = fetchedComments.size() > requestSize;

        List<PostComment> comments = hasNext
                ? fetchedComments.subList(0, requestSize)
                : fetchedComments;

        List<MyCommentItem> items = comments.stream()
                .map(comment -> new MyCommentItem(
                        comment.getPostCommentId(),
                        comment.getPost().getPostId(),
                        comment.getPost().getBoard().getBoardId(),
                        comment.getPost().getBoard().getBoardName(),
                        comment.getPost().getTitle(),
                        comment.getCommentContent(),
                        formatDateTime(comment.getCreatedAt())
                ))
                .toList();

        Long nextCursor = hasNext && !comments.isEmpty()
                ? comments.get(comments.size() - 1).getPostCommentId()
                : null;

        return new MyCommentListResponse(items, nextCursor);
    }

    private int validatePageSize(Integer size) {
        int requestSize = size == null ? 20 : size;
        if (requestSize <= 0 || requestSize > 50) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        return requestSize;
    }

    private void validateCursor(Long cursor) {
        if (cursor != null && cursor <= 0) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private String formatDateTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.format(DATE_TIME_FORMATTER);
    }

    private ActivitySortOrder parseSort(String sort) {
        if (sort == null) {
            return ActivitySortOrder.LATEST;
        }
        String normalized = sort.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "", "latest" -> ActivitySortOrder.LATEST;
            case "oldest" -> ActivitySortOrder.OLDEST;
            default -> throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        };
    }

    private enum ActivitySortOrder {
        LATEST,
        OLDEST
    }
}
