package com.groo.domain.board.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Board;
import com.groo.domain.board.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BoardService {

    private final BoardRepository boardRepository;

    @Transactional
    public Board createBoard(String boardName, Integer sortOrder, String useYn) {
        Long maxBoardId = boardRepository.findMaxBoardId();
        Long nextBoardId = (maxBoardId != null ? maxBoardId : 0L) + 1;
        Board board = Board.builder()
                .boardId(nextBoardId)
                .boardName(boardName)
                .sortOrder(sortOrder)
                .useYn(useYn)
                .build();
        return boardRepository.save(board);
    }

    @Transactional
    public Board updateBoard(Long boardId, String boardName, Integer sortOrder, String useYn) {
        Board board = getBoard(boardId);
        board.update(boardName, sortOrder, useYn);
        return board;
    }

    @Transactional
    public void deleteBoard(Long boardId) {
        Board board = getBoard(boardId);
        boardRepository.delete(board);
    }

    @Transactional(readOnly = true)
    public Board getBoard(Long boardId) {
        return boardRepository.findById(boardId)
                .orElseThrow(() -> new BasicException(ErrorCode.BOARD_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Board> getActiveBoards() {
        return boardRepository.findAllByUseYnOrderBySortOrderAsc("Y");
    }
}
