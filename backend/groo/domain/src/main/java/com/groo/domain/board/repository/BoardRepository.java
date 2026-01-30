package com.groo.domain.board.repository;

import com.groo.domain.board.entity.Board;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BoardRepository extends JpaRepository<Board, Long> {

    List<Board> findAllByUseYnOrderBySortOrderAsc(String useYn);

    @Query(value = "select nvl(max(board_id), 0) from board", nativeQuery = true)
    Long findMaxBoardId();
}
