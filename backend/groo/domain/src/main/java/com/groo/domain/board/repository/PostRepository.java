package com.groo.domain.board.repository;

import com.groo.domain.board.entity.Post;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    Optional<Post> findByPostIdAndDeletedYn(Long postId, String deletedYn);

    List<Post> findByBoardBoardIdAndDeletedYnOrderByPostIdDesc(Long boardId, String deletedYn, Pageable pageable);

    List<Post> findByBoardBoardIdAndDeletedYnAndPostIdLessThanOrderByPostIdDesc(Long boardId, String deletedYn, Long postId, Pageable pageable);

    List<Post> findByBoardBoardIdAndDeletedYnOrderByPostIdDesc(Long boardId, String deletedYn);
}
