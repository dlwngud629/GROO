package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.PostCreateRequest;
import com.groo.api.domain.board.dto.PostCreateResponse;
import com.groo.api.domain.board.dto.PostDetailResponse;
import com.groo.api.domain.board.dto.PostHistoryResponse;
import com.groo.api.domain.board.dto.PostHistoryResponse.PostHistoryItem;
import com.groo.api.domain.board.dto.PostListResponse;
import com.groo.api.domain.board.dto.PostListResponse.PostListItem;
import com.groo.api.domain.board.dto.PostUpdateRequest;
import com.groo.api.domain.board.dto.PostUpdateResponse;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostHistory;
import com.groo.domain.board.service.PostDetail;
import com.groo.domain.board.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PostApiService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final PostService postService;

    @Transactional(readOnly = true)
    public PostListResponse getPosts(Long boardId, Long cursor, Integer size) {
        int requestSize = size == null ? 20 : size;
        if (requestSize <= 0) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        if (cursor != null && cursor <= 0) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }

        List<Post> posts = postService.getPosts(boardId, cursor, requestSize);
        List<PostListItem> items = posts.stream()
                .map(this::toPostListItem)
                .toList();

        Long nextCursor = posts.isEmpty() ? null : posts.get(posts.size() - 1).getPostId();
        return new PostListResponse(items, nextCursor);
    }

    @Transactional(readOnly = true)
    public PostDetailResponse getPostDetail(Long postId) {
        PostDetail detail = postService.getPostDetail(postId);
        Post post = detail.getPost();
        PostHistory history = detail.getLatestHistory();

        String content = history != null ? history.getContent() : null;
        String lastEditedAt = history != null
                ? formatDateTime(history.getCreatedAt())
                : formatDateTime(post.getCreatedAt());

        return new PostDetailResponse(
                post.getPostId(),
                post.getBoard().getBoardId(),
                post.getTitle(),
                post.getMember().getMemberId(),
                formatDateTime(post.getCreatedAt()),
                post.getRecommendationCount(),
                content,
                lastEditedAt
        );
    }

    @Transactional(readOnly = true)
    public PostHistoryResponse getPostHistories(Long postId) {
        List<PostHistory> histories = postService.getPostHistories(postId);
        List<PostHistoryItem> items = histories.stream()
                .map(history -> new PostHistoryItem(
                        history.getPostHistoryId(),
                        history.getTitle(),
                        history.getContent(),
                        formatDateTime(history.getCreatedAt())
                ))
                .toList();

        return new PostHistoryResponse(postId, items);
    }

    @Transactional
    public PostCreateResponse createPost(Long boardId, Long memberId, PostCreateRequest request) {
        validateRequiredString(request.getTitle());
        validateRequiredString(request.getContent());

        Post post = postService.createPost(boardId, memberId, request.getTitle(), request.getContent());
        return new PostCreateResponse(post.getPostId());
    }

    @Transactional
    public PostUpdateResponse updatePost(Long postId, Long memberId, PostUpdateRequest request) {
        validateRequiredString(request.getTitle());
        validateRequiredString(request.getContent());

        Long historyId = postService.updatePost(postId, memberId, request.getTitle(), request.getContent());
        return new PostUpdateResponse(historyId);
    }

    @Transactional
    public void deletePost(Long postId, Long memberId) {
        postService.deletePost(postId, memberId);
    }

    private PostListItem toPostListItem(Post post) {
        return new PostListItem(
                post.getPostId(),
                post.getBoard().getBoardId(),
                post.getTitle(),
                post.getMember().getMemberId(),
                formatDateTime(post.getCreatedAt()),
                post.getRecommendationCount()
        );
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
