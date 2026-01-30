package com.groo.domain.board.repository;

import com.groo.domain.board.entity.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PostCommentRepository extends JpaRepository<PostComment, Long> {

    List<PostComment> findByPostPostIdOrderByPostCommentIdAsc(Long postId);

    Optional<PostComment> findByPostPostIdAndPostCommentId(Long postId, Long postCommentId);
}
