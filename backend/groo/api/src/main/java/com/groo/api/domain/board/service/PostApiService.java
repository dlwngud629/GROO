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
import com.groo.domain.board.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PostApiService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final PostService postService;
    private final RecommendationService recommendationService;

    @Transactional(readOnly = true)
    public PostListResponse getPosts(
            Long boardId,
            Long cursor,
            Integer size,
            String keyword,
            String scope,
            Long currentMemberId
    ) {
        int requestSize = validatePageSize(size);
        validateCursor(cursor);

        Long scopeMemberId = resolveScopeMemberId(scope, currentMemberId);

        // size + 1 로 조회해 hasNext를 판별하고, 불필요한 추가 요청을 줄인다.
        List<Post> fetchedPosts = postService.getPosts(
                boardId,
                cursor,
                requestSize + 1,
                keyword,
                scopeMemberId
        );
        boolean hasNext = fetchedPosts.size() > requestSize;

        List<Post> posts = hasNext
                ? fetchedPosts.subList(0, requestSize)
                : fetchedPosts;

        Set<Long> recommendedPostIds = recommendationService.getRecommendedPostIds(
                currentMemberId,
                posts.stream()
                        .map(Post::getPostId)
                        .toList()
        );

        List<PostListItem> items = posts.stream()
                .map(post -> toPostListItem(post, recommendedPostIds.contains(post.getPostId())))
                .toList();

        Long nextCursor = hasNext && !posts.isEmpty()
                ? posts.get(posts.size() - 1).getPostId()
                : null;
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
                post.getMember().getNickname(),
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

    private PostListItem toPostListItem(Post post, boolean recommended) {
        return new PostListItem(
                post.getPostId(),
                post.getBoard().getBoardId(),
                post.getTitle(),
                post.getMember().getMemberId(),
                post.getMember().getNickname(),
                formatDateTime(post.getCreatedAt()),
                post.getRecommendationCount(),
                recommended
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

    private Long resolveScopeMemberId(String scope, Long currentMemberId) {
        if (scope == null || scope.isBlank() || "all".equalsIgnoreCase(scope)) {
            return null;
        }
        if ("mine".equalsIgnoreCase(scope)) {
            if (currentMemberId == null) {
                throw new BasicException(ErrorCode.UNAUTHORIZED_ACCESS);
            }
            return currentMemberId;
        }
        throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
    }
}
