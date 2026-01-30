package com.groo.domain.board.repository;

import com.groo.domain.board.entity.PostHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PostHistoryRepository extends JpaRepository<PostHistory, Long> {

    List<PostHistory> findByPostPostIdOrderByPostHistoryIdDesc(Long postId);

    Optional<PostHistory> findFirstByPostPostIdOrderByPostHistoryIdDesc(Long postId);
}
