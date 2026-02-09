package com.groo.domain.board.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostComment;
import com.groo.domain.board.repository.PostCommentRepository;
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
public class CommentService {

    private final PostRepository postRepository;
    private final PostCommentRepository postCommentRepository;
    private final MemberService memberService;

    @Transactional(readOnly = true)
    public List<PostComment> getComments(Long postId) {
        getActivePost(postId);
        return postCommentRepository.findByPostPostIdOrderByPostCommentIdAsc(postId);
    }

    @Transactional(readOnly = true)
    public List<PostComment> getMyComments(
            Long memberId,
            Long boardId,
            Long cursor,
            int size,
            String keyword,
            boolean oldest
    ) {
        Pageable pageable = PageRequest.of(0, size);
        String normalizedKeyword = normalizeKeyword(keyword);
        if (oldest) {
            return postCommentRepository.findMyCommentsOldest(
                    memberId,
                    boardId,
                    normalizedKeyword,
                    cursor,
                    pageable
            );
        }
        return postCommentRepository.findMyCommentsLatest(
                memberId,
                boardId,
                normalizedKeyword,
                cursor,
                pageable
        );
    }

    @Transactional
    public PostComment createComment(Long postId, Long memberId, String commentContent) {
        Post post = getActivePost(postId);
        Member member = memberService.findMember(memberId);

        PostComment comment = PostComment.builder()
                .post(post)
                .member(member)
                .commentContent(commentContent)
                .build();

        return postCommentRepository.save(comment);
    }

    @Transactional
    public PostComment updateComment(Long postId, Long postCommentId, String commentContent) {
        PostComment comment = postCommentRepository.findByPostPostIdAndPostCommentId(postId, postCommentId)
                .orElseThrow(() -> new BasicException(ErrorCode.COMMENT_NOT_FOUND));
        comment.updateContent(commentContent);
        return comment;
    }

    @Transactional
    public void deleteComment(Long postId, Long postCommentId) {
        PostComment comment = postCommentRepository.findByPostPostIdAndPostCommentId(postId, postCommentId)
                .orElseThrow(() -> new BasicException(ErrorCode.COMMENT_NOT_FOUND));
        postCommentRepository.delete(comment);
    }

    private Post getActivePost(Long postId) {
        return postRepository.findByPostIdAndDeletedYn(postId, "N")
                .orElseThrow(() -> new BasicException(ErrorCode.POST_NOT_FOUND));
    }

    private String normalizeKeyword(String keyword) {
        if (keyword == null) {
            return null;
        }
        String trimmed = keyword.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
