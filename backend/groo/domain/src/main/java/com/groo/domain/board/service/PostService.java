package com.groo.domain.board.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.common.exception.ForbiddenException;
import com.groo.domain.board.entity.Board;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostHistory;
import com.groo.domain.board.repository.BoardRepository;
import com.groo.domain.board.repository.PostHistoryRepository;
import com.groo.domain.board.repository.PostRepository;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final BoardRepository boardRepository;
    private final PostHistoryRepository postHistoryRepository;
    private final MemberService memberService;

    @Transactional
    public Post createPost(Long boardId, Long memberId, String title, String content) {
        Board board = getBoard(boardId);
        Member member = memberService.findMember(memberId);

        Post post = Post.builder()
                .board(board)
                .member(member)
                .title(title)
                .build();

        Post savedPost = postRepository.save(post);

        PostHistory history = PostHistory.builder()
                .post(savedPost)
                .title(title)
                .content(content)
                .build();

        postHistoryRepository.save(history);

        return savedPost;
    }

    @Transactional(readOnly = true)
    public List<Post> getPosts(Long boardId, Long cursor, int size, String keyword, Long memberId) {
        getBoard(boardId);
        Pageable pageable = PageRequest.of(0, size);
        return postRepository.findBoardPosts(
                boardId,
                memberId,
                normalizeKeyword(keyword),
                cursor,
                pageable
        );
    }

    @Transactional(readOnly = true)
    public List<Post> getMyPosts(
            Long memberId,
            Long boardId,
            Long cursor,
            int size,
            String keyword,
            boolean oldest
    ) {
        if (boardId != null) {
            getBoard(boardId);
        }
        Pageable pageable = PageRequest.of(0, size);
        String normalizedKeyword = normalizeKeyword(keyword);
        if (oldest) {
            return postRepository.findMyPostsOldest(
                    memberId,
                    boardId,
                    normalizedKeyword,
                    cursor,
                    pageable
            );
        }
        return postRepository.findMyPostsLatest(
                memberId,
                boardId,
                normalizedKeyword,
                cursor,
                pageable
        );
    }

    @Transactional(readOnly = true)
    public PostDetail getPostDetail(Long postId) {
        Post post = getActivePost(postId);
        PostHistory latestHistory = postHistoryRepository.findFirstByPostPostIdOrderByPostHistoryIdDesc(postId)
                .orElse(null);
        return new PostDetail(post, latestHistory);
    }

    @Transactional(readOnly = true)
    public List<PostHistory> getPostHistories(Long postId) {
        getActivePost(postId);
        return postHistoryRepository.findByPostPostIdOrderByPostHistoryIdDesc(postId);
    }

    @Transactional
    public Long updatePost(Long postId, Long memberId, String title, String content) {
        Post post = getActivePost(postId);
        validatePostOwner(post, memberId);

        post.updateTitle(title);

        PostHistory history = PostHistory.builder()
                .post(post)
                .title(title)
                .content(content)
                .build();

        PostHistory savedHistory = postHistoryRepository.save(history);
        return savedHistory.getPostHistoryId();
    }

    @Transactional
    public void deletePost(Long postId, Long memberId) {
        Post post = getActivePost(postId);
        validatePostOwner(post, memberId);
        post.markDeleted();
    }

    private Board getBoard(Long boardId) {
        return boardRepository.findById(boardId)
                .orElseThrow(() -> new BasicException(ErrorCode.BOARD_NOT_FOUND));
    }

    private Post getActivePost(Long postId) {
        return postRepository.findByPostIdAndDeletedYn(postId, "N")
                .orElseThrow(() -> new BasicException(ErrorCode.POST_NOT_FOUND));
    }

    private void validatePostOwner(Post post, Long memberId) {
        if (!post.getMember().getMemberId().equals(memberId)) {
            throw new ForbiddenException(ErrorCode.UNAUTHORIZED_POST_ACCESS);
        }
    }

    private String normalizeKeyword(String keyword) {
        if (keyword == null) {
            return null;
        }
        String trimmed = keyword.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
